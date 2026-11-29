import { createFileRoute } from "@tanstack/react-router";
import { serviceSlugs } from "@/features/services/services-data";
import { checklistPages } from "@/features/checklists/checklists-data";
import { locationSlugs } from "@/features/locations/locations-data";
import { getPublishedPosts } from "@/lib/blog";
import { SITE } from "@/lib/schema";
import { env } from "@/lib/env";
import { getSiteCms } from "@/server/content";

// Se genera por request: lee los posts de D1, así que sale fresco al publicar un post.
export const Route = createFileRoute("/sitemap.xml")({
	server: {
		handlers: {
			GET: async () => {
				const { pages } = await getSiteCms();
				// noindex (CMS) fuera del sitemap: pedirle a Google que no indexe y a la vez listarla se contradice.
				const xml = (await entries())
					.filter((e) => !pages[e.url.slice(SITE.length) || "/"]?.noindex)
					.map(
						(e) =>
							`<url>\n<loc>${e.url}</loc>\n<lastmod>${e.lastModified.toISOString()}</lastmod>\n<changefreq>${e.changeFrequency}</changefreq>\n<priority>${e.priority}</priority>\n</url>`,
					)
					.join("\n");
				return new Response(
					`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xml}\n</urlset>\n`,
					{ headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=0, must-revalidate" } },
				);
			},
		},
	},
});

async function entries() {
	const now = new Date();
	const posts = await getPublishedPosts(env);

	const staticPaths = [
		"",
		"/about-us",
		"/blog",
		"/cleaning-services-in-wa",
		"/cleaning-services-in-wa/checklists",
		"/contact",
		"/locations",
		"/privacy",
		"/terms",
	];

	return [
		...staticPaths.map((p) => ({
			url: `${SITE}${p}`,
			lastModified: now,
			changeFrequency: "weekly" as const,
			priority: p === "" ? 1 : 0.8,
		})),
		// Only checklists with real content — placeholders are noindex.
		...checklistPages
			.filter((c) => c.rooms)
			.map((c) => ({
				url: `${SITE}/cleaning-services-in-wa/${c.service}/${c.checklist}`,
				lastModified: now,
				changeFrequency: "monthly" as const,
				priority: 0.6,
			})),
		...serviceSlugs.map((s) => ({
			url: `${SITE}/cleaning-services-in-wa/${s}`,
			lastModified: now,
			changeFrequency: "monthly" as const,
			priority: 0.7,
		})),
		...locationSlugs.map((s) => ({
			url: `${SITE}/locations/${s}`,
			lastModified: now,
			changeFrequency: "monthly" as const,
			priority: 0.7,
		})),
		...posts.filter((p) => !p.noindex).map((p) => ({
			url: `${SITE}/blog/${p.slug}`,
			lastModified: p.updated_at ? new Date(p.updated_at) : now,
			changeFrequency: "monthly" as const,
			priority: 0.6,
		})),
	];
}
