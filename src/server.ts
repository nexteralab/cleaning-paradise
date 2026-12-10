// Entry del Worker: /api/* → Hono (src/server/api.ts); todo lo demás → TanStack Start (SSR).
//
// TanStack se importa por nombre desde los paquetes que lo exportan, no desde
// '@tanstack/react-start/server': ese entry llega a createStartHandler por dos
// `export *` encadenados, y con HMR el ciclo
//   start-server-core → server-functions-handler → resolver virtual → *.ts de la app → TanStack
// deja start-server-core a medio inicializar cuando corre el `exportAll`, y la clave se pierde:
//   TypeError: createStartHandler is not a function
// Los named exports existen aunque el ciclo esté a medio resolver. El handler se arma
// en el primer request, cuando el ciclo ya cerró.
import { defaultStreamHandler } from "@tanstack/react-start-server";
import { createStartHandler } from "@tanstack/start-server-core";
import api from "./server/api";
import { findRedirect, htmlCacheVersion } from "./server/content";
import { PREVIEW_PARAM } from "./features/site/preview";

// Parámetros de campañas: no cambian la página, así que no parten el caché.
const TRACKING = /^(utm_.*|gclid|gbraid|wbraid|fbclid|msclkid|_gl)$/;

// Caché del HTML público en el edge (Cache API). La clave lleva la versión del CMS
// (htmlCacheVersion): guardar algo en el CMS la cambia y todo se re-renderiza.
// Sin /admin, sin el preview del CMS y solo respuestas 200 HTML sin cookies.
async function cachedPage(request: Request, ctx: ExecutionContext, render: () => Promise<Response>) {
	const url = new URL(request.url);
	if (url.pathname.startsWith("/admin") || url.searchParams.has(PREVIEW_PARAM)) return render();
	for (const k of [...url.searchParams.keys()]) if (TRACKING.test(k)) url.searchParams.delete(k);
	const version = await htmlCacheVersion().catch(() => null);
	if (version === null) return render(); // D1 caído: sin caché, mejor que servir algo viejo
	url.searchParams.set("__v", version);
	const key = new Request(url.toString());
	const cache = (caches as unknown as { default: Cache }).default;

	const hit = await cache.match(key);
	if (hit) return forBrowser(hit, "HIT");
	const res = await render();
	if (res.status !== 200 || !res.headers.get("content-type")?.includes("text/html") || res.headers.has("set-cookie")) return res;
	const stored = new Response(res.clone().body, res);
	stored.headers.set("Cache-Control", "public, max-age=86400"); // tope por si nadie edita en un día
	ctx.waitUntil(cache.put(key, stored));
	return forBrowser(res, "MISS");
}

// El navegador siempre revalida: el caché largo es solo del edge.
function forBrowser(res: Response, status: string) {
	const out = new Response(res.body, res);
	out.headers.set("Cache-Control", "public, max-age=0, must-revalidate");
	out.headers.set("x-html-cache", status);
	return out;
}

let handler: ReturnType<typeof createStartHandler> | undefined;

export default {
	async fetch(request: Request, env: unknown, ctx: ExecutionContext) {
		const url = new URL(request.url);
		const path = url.pathname;
		if (path.startsWith("/api/")) return api.fetch(request, env, ctx);
		// Redirects del CMS. Los del WordPress viejo (public/_redirects) los resuelve
		// Cloudflare antes de llegar aquí. Sin /admin ni archivos (tienen extensión).
		if (request.method === "GET" && !path.startsWith("/admin") && !/\.[a-z0-9]+$/i.test(path)) {
			const r = await findRedirect(path).catch(() => null); // si D1 falla, se sirve la página
			if (r) return Response.redirect(new URL(r.to, url).toString() + (r.to.includes("?") ? "" : url.search), r.status);
		}
		handler ??= createStartHandler(defaultStreamHandler);
		const render = async () => (handler as (...args: Array<unknown>) => Response | Promise<Response>)(request, env, ctx);
		if (request.method !== "GET" || /\.[a-z0-9]+$/i.test(path)) return render();
		return cachedPage(request, ctx, render);
	},
};
