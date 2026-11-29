import { SITE } from "@/lib/schema";
import type { SiteCms } from "@/server/content";

type OgImage = { url: string; alt?: string; width?: number; height?: number };

const abs = (u: string) => (u.startsWith("http") ? u : SITE + u);

/** Lo del CMS que carga el layout _site (SEO por página + negocio), para el head() de cada ruta. */
export function siteCms(match: { context: unknown }): SiteCms | undefined {
	return (match.context as { cms?: SiteCms }).cms;
}

// Reemplaza `export const metadata` de Next. Los meta del root (og:image, twitter:card,
// site_name…) se heredan; TanStack deduplica por name/property, así que lo de la
// página gana. og:title/description van por página.
//
// `cms`: lo editado en CMS › Pages & SEO para `path`. Un campo vacío = el valor del código.
export function seo({
	title,
	description,
	path,
	robots,
	og = {},
	cms,
}: {
	title: string;
	description?: string;
	path?: string; // canonical relativo, ej. "/contact"
	robots?: string; // ej. "noindex, follow"
	og?: { title?: string; description?: string; type?: "website" | "article"; image?: OgImage };
	cms?: SiteCms;
}) {
	const o = path ? cms?.pages[path] : undefined;
	if (o?.seoTitle) title = o.seoTitle;
	if (o?.seoDescription) description = o.seoDescription;
	const url = path === undefined ? undefined : SITE + (path === "/" ? "" : path);
	const ogTitle = o?.seoTitle || (og.title ?? title);
	const ogDescription = o?.seoDescription || (og.description ?? description);
	const img = o?.ogImage ? { url: o.ogImage } : og.image;
	if (o?.noindex) robots = "noindex, follow";
	return {
		meta: [
			{ title },
			...(description ? [{ name: "description", content: description }] : []),
			{ property: "og:title", content: ogTitle },
			{ name: "twitter:title", content: ogTitle },
			...(ogDescription
				? [
						{ property: "og:description", content: ogDescription },
						{ name: "twitter:description", content: ogDescription },
					]
				: []),
			...(url ? [{ property: "og:url", content: url }] : []),
			...(og.type ? [{ property: "og:type", content: og.type }] : []),
			...(img
				? [
						{ property: "og:image", content: abs(img.url) },
						{ name: "twitter:image", content: abs(img.url) },
						// Siempre se emiten para pisar las dimensiones/alt de la imagen del root.
						{ property: "og:image:width", content: img.width ? String(img.width) : "" },
						{ property: "og:image:height", content: img.height ? String(img.height) : "" },
						{ property: "og:image:alt", content: img.alt ?? "" },
					]
				: []),
			...(robots ? [{ name: "robots", content: robots }] : []),
		],
		links: url ? [{ rel: "canonical", href: url }] : [],
		// JSON-LD extra de la página (CMS, solo rol admin).
		scripts: (o?.jsonLd ?? []).map((node) => ({
			type: "application/ld+json",
			children: JSON.stringify({ "@context": "https://schema.org", ...node }).replace(/</g, "\\u003c"),
		})),
	};
}

export const notFoundHead = () => seo({ title: "Page Not Found | Cleaning Paradise", robots: "noindex" });
