import { Outlet, createFileRoute, useRouter } from "@tanstack/react-router";
import { useEffect } from "react";
import { DEFAULT_BUSINESS } from "@/lib/content";
import type { SiteCms } from "@/server/content";
import { SiteShell, siteScripts } from "@/features/site/SiteShell";
import { getSiteCmsFn } from "@/features/site/site-cms";
import { PREVIEW_PARAM, isPreview, onDraftChange } from "@/features/site/preview";
import { useSiteTracker } from "@/features/site/tracker";

// ponytail: en el navegador se reusa 5 min para no pedirlo en cada click.
let browserCache: { at: number; data: SiteCms } | undefined;

// Layout sin path del sitio público: las URLs no cambian (/contact, /blog…).
// Carga lo editable del CMS (SEO por página + datos del negocio) en el CONTEXTO de ruta:
// head() de cada página lo lee con siteCms(match). No va en loaderData porque el
// `matches` que recibe head() es una copia sin los datos del padre (router-core).
export const Route = createFileRoute("/_site")({
	beforeLoad: async () => {
		if (typeof window === "undefined") return { cms: await getSiteCmsFn() };
		if (!browserCache || Date.now() - browserCache.at > 5 * 60_000) browserCache = { at: Date.now(), data: await getSiteCmsFn() };
		return { cms: browserCache.data };
	},
	head: ({ match }) =>
		// El preview del CMS no cuenta como visita (sin analytics) ni se indexa.
		PREVIEW_PARAM in (match.search as Record<string, unknown>)
			? { meta: [{ name: "robots", content: "noindex, nofollow" }] }
			: { scripts: siteScripts(match.context.cms?.business ?? DEFAULT_BUSINESS) },
	component: SiteLayout,
});

function SiteLayout() {
	const router = useRouter();
	useSiteTracker(); // CMS › Analytics (el preview no cuenta)
	// En el preview: aplicar el borrador al hidratar y cada vez que el editor cambie algo.
	useEffect(() => {
		if (!isPreview()) return;
		router.invalidate();
		return onDraftChange(() => router.invalidate());
	}, [router]);
	return (
		<SiteShell>
			<Outlet />
		</SiteShell>
	);
}
