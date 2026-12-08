import { createFileRoute, notFound } from "@tanstack/react-router";
import { seo, siteCms } from "@/lib/seo";
import { loadPageContent } from "@/features/site/site-cms";
import { getCityPosts } from "@/features/locations/city-posts";
import JsonLd from "@/components/JsonLd";
import { locations } from "@/features/locations/locations-data";
import { cityWithOverrides } from "@/features/locations/city";
import { cityJsonLd } from "@/features/locations/city-schema";
import { PageBlocks } from "@/features/site/blocks/page-blocks";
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

// Textos de la ciudad: CMS › Cities › <ciudad>.
function LocationPage() {
	const { slug } = Route.useParams();
	const { blogPosts, city, blocks: saved } = Route.useLoaderData();
	// locations-data.ts + lo editado en "City text". El loader ya descartó slugs inválidos.
	const loc = cityWithOverrides(slug, city)!;
	const blocks = saved ?? defaultBlocks(`/locations/${slug}` as BuilderPath);
	const showFaq = blocks.some((b) => b.type === "cityFaq" && !b.hidden);

	return (
		<div className="relative w-full overflow-x-clip">
			<JsonLd
				data={cityJsonLd(slug, loc, showFaq)}
			/>
			<PageBlocks blocks={blocks} data={{ faqs: [], city: loc, posts: blogPosts }} />
		</div>
	);
}
