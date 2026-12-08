import { SITE, BUSINESS_ID, abs, graph, webPageNode, breadcrumbNode } from "@/lib/schema";

/** Lo que el schema necesita de un post. Lo usan la página del post y el editor del CMS (vista previa). */
export type PostSchemaInput = {
	slug: string;
	title: string;
	seoTitle?: string | null;
	seoDescription?: string | null;
	lead: string;
	coverUrl?: string | null;
	coverAlt?: string;
	ogImage?: string;
	author: string;
	category: string;
	tags: string[];
	readTimeMinutes?: number | null;
	publishedAt?: string | null;
	updatedAt?: string;
	/** JSON-LD extra del CMS (solo rol admin). */
	jsonLd?: Record<string, unknown>[];
};

/** "Cleaning Paradise Team" (el default) = la empresa; otro nombre = una persona. */
export const authorIsBusiness = (author: string) => !author || author.startsWith("Cleaning Paradise");

// WebPage + BlogPosting + Breadcrumb, enlazados al negocio del root por @id (como servicios y ciudades).
export function postJsonLd(p: PostSchemaInput) {
	const url = `${SITE}/blog/${p.slug}`;
	const description = p.seoDescription || p.lead;
	const image = p.ogImage || p.coverUrl;
	return graph([
		webPageNode(url, { title: p.seoTitle || p.title, description, image: image || undefined, mainEntity: `${url}#article` }),
		breadcrumbNode(url, [
			{ name: "Blog", path: "/blog" },
			{ name: p.title, path: `/blog/${p.slug}` },
		]),
		{
			"@type": "BlogPosting",
			"@id": `${url}#article`,
			headline: p.title,
			description,
			url,
			mainEntityOfPage: { "@id": `${url}#webpage` },
			...(image && { image: { "@type": "ImageObject", url: abs(image), caption: p.coverAlt || p.title } }),
			...(p.publishedAt && { datePublished: p.publishedAt }),
			...(p.updatedAt && { dateModified: p.updatedAt }),
			author: authorIsBusiness(p.author)
				? { "@id": BUSINESS_ID }
				: { "@type": "Person", name: p.author, worksFor: { "@id": BUSINESS_ID } },
			publisher: { "@id": BUSINESS_ID },
			articleSection: p.category,
			...(p.tags.length && { keywords: p.tags.join(", ") }),
			...(p.readTimeMinutes && { timeRequired: `PT${p.readTimeMinutes}M` }),
			inLanguage: "en-US",
			isPartOf: { "@id": `${SITE}/blog#blog` },
		},
		...(p.jsonLd ?? []),
	]);
}
