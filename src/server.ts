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
import { findRedirect } from "./server/content";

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
		return (handler as (...args: Array<unknown>) => Response | Promise<Response>)(request, env, ctx);
	},
};
