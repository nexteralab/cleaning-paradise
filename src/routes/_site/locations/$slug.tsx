import { createFileRoute, notFound } from "@tanstack/react-router";
import { seo, siteCms } from "@/lib/seo";
import { loadPageContent } from "@/features/site/site-cms";
import { getCityPosts } from "@/features/locations/city-posts";
import JsonLd from "@/components/JsonLd";
import { SITE, BUSINESS_ID, graph, webPageNode, breadcrumbNode, faqNode } from "@/lib/schema";
import { locations } from "@/features/locations/locations-data";
import { cityWithOverrides } from "@/features/locations/city";
import { PageBlocks } from "@/features/site/blocks/page-blocks";
import { CITY_SERVICES } from "@/features/site/blocks/city";
import { defaultBlocks, type BuilderPath } from "@/lib/page-blocks";

export const Route = createFileRoute("/_site/locations/$slug")({
	loader: async ({ params }) => {
		if (!locations[params.slug]) throw notFound();
		const [blogPosts, content] = await Promise.all([getCityPosts({ data: params.slug }), loadPageContent(`/locations/${params.slug}`)]);
		return { blogPosts, city: content.city, blocks: content.blocks };
	},
	head: ({ params, match, loaderData }) => {
		const loc = cityWithOverrides(params.slug, loaderData?.city);
		if (!loc) return {}; // no corre: el 404 lo resuelve el head del root
		return seo({
			cms: siteCms(match),
			title: loc.metaTitle,
			description: loc.metaDescription,
			path: `/locations/${params.slug}`,
			og: {
				title: loc.ogTitle,
				description: loc.ogDescription,
				type: "website",
				image: { url: loc.img, alt: `House cleaning in ${loc.name}, WA` },
			},
		});
	},
	component: LocationPage,
});

// CMS › Pages › <ciudad> › Edit page: secciones (Sections) + textos de la ciudad (City text).
function LocationPage() {
	const { slug } = Route.useParams();
	const { blogPosts, city, blocks: saved } = Route.useLoaderData();
	// locations-data.ts + lo editado en "City text". El loader ya descartó slugs inválidos.
	const loc = cityWithOverrides(slug, city)!;
	const blocks = saved ?? defaultBlocks(`/locations/${slug}` as BuilderPath);
	const showFaq = blocks.some((b) => b.type === "cityFaq" && !b.hidden);

	const url = `${SITE}/locations/${slug}`;
	const hoods = loc.hoods.split("·").map((h) => h.trim());

	return (
		<div className="relative w-full overflow-x-clip">
			<JsonLd
				data={graph([
					webPageNode(url, {
						title: loc.metaTitle,
						description: loc.metaDescription,
						image: loc.after,
						mainEntity: `${url}#service`,
					}),
					breadcrumbNode(url, [
						{ name: "Locations", path: "/locations" },
						{ name: loc.name, path: `/locations/${slug}` },
					]),
					{
						"@type": "Service",
						"@id": `${url}#service`,
						name: `House Cleaning in ${loc.name}, WA`,
						serviceType: "House cleaning",
						description: loc.blurb,
						url,
						provider: { "@id": BUSINESS_ID },
						areaServed: [
							{ "@type": "City", name: `${loc.name}, WA` },
							...hoods.map((n) => ({
								"@type": "Place",
								name: `${n}, ${loc.name}, WA`,
								containedInPlace: { "@type": "City", name: `${loc.name}, WA` },
							})),
						],
						hasOfferCatalog: {
							"@type": "OfferCatalog",
							name: "Cleaning services",
							itemListElement: CITY_SERVICES.map((s) => ({
								"@type": "Offer",
								itemOffered: { "@type": "Service", "@id": `${SITE}${s.href}#service`, name: s.title },
							})),
						},
					},
					...[
						[loc.before, loc.beforeAlt],
						[loc.after, loc.afterAlt],
					].map(([src, caption]) => ({
						"@type": "ImageObject",
						contentUrl: `${SITE}${src}`,
						caption,
						contentLocation: { "@type": "City", name: `${loc.name}, WA` },
					})),
					// FAQ en el schema solo si la sección de preguntas se ve.
					...(showFaq ? [faqNode(url, loc.faqs)] : []),
				])}
			/>
			<PageBlocks blocks={blocks} data={{ faqs: [], city: loc, posts: blogPosts }} />
		</div>
	);
}
