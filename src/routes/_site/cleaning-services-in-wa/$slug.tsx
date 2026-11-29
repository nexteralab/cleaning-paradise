import { createFileRoute, notFound } from "@tanstack/react-router";
import { seo, siteCms } from "@/lib/seo";
import { PageBlocks } from "@/features/site/blocks/page-blocks";
import { defaultBlocks, type BuilderPath } from "@/lib/page-blocks";
import { loadPageContent } from "@/features/site/site-cms";
import { plainText } from "@/components/RichText";
import { services, type ServiceContent } from "@/features/services/services-data";
import JsonLd from "@/components/JsonLd";
import { SITE, BUSINESS_ID, graph, webPageNode, breadcrumbNode, faqNode } from "@/lib/schema";
import { locations } from "@/features/locations/locations-data";

export const Route = createFileRoute("/_site/cleaning-services-in-wa/$slug")({
	loader: ({ params }) => {
		if (!services[params.slug]) throw notFound();
		return loadPageContent(`/cleaning-services-in-wa/${params.slug}`);
	},
	head: ({ params, match }) => {
		const service = services[params.slug];
		if (!service) return {}; // no corre: el 404 lo resuelve el head del root
		return seo({
			cms: siteCms(match),
			title: service.metaTitle,
			description: service.metaDescription,
			path: `/cleaning-services-in-wa/${params.slug}`,
			og: { type: "website", image: { url: service.heroImage, alt: service.heroImageAlt } },
		});
	},
	component: ServicePage,
});



function ServicePage() {
	const { slug } = Route.useParams();
	const service: ServiceContent = services[slug]; // el loader ya descartó slugs inválidos
	// FAQs: CMS › Pages › esta página › Questions (las carga el loader).
	const { faqs, blocks } = Route.useLoaderData();

	const serviceName = service.heroTitle.map((p) => p.text).join(" ").replace(/\s+/g, " ").trim();
	const url = `${SITE}/cleaning-services-in-wa/${slug}`;

	return (
		<div className="relative w-full overflow-x-clip">
			<JsonLd
				data={graph([
					webPageNode(url, {
						title: service.metaTitle,
						description: service.metaDescription,
						image: service.heroImage,
						mainEntity: `${url}#service`,
					}),
					breadcrumbNode(url, [
						{ name: "Cleaning Services", path: "/cleaning-services-in-wa" },
						{ name: serviceName, path: `/cleaning-services-in-wa/${slug}` },
					]),
					{
						"@type": "Service",
						"@id": `${url}#service`,
						name: serviceName,
						serviceType: serviceName,
						description: service.metaDescription,
						url,
						image: `${SITE}${service.heroImage}`,
						provider: { "@id": BUSINESS_ID },
						areaServed: Object.values(locations).map(({ name }) => ({ "@type": "City", name: `${name}, WA` })),
					},
					...(faqs.length ? [faqNode(url, faqs.map((f) => ({ q: f.q, a: plainText(f.a) })))] : []),
				])}
			/>
			{/* CMS › Pages › este servicio › Edit page. Sin ediciones = la plantilla de siempre. */}
			<PageBlocks blocks={blocks ?? defaultBlocks(`/cleaning-services-in-wa/${slug}` as BuilderPath)} data={{ faqs }} />
		</div>
	);
}
