import { SITE, BUSINESS_ID, graph, webPageNode, breadcrumbNode, faqNode } from "@/lib/schema";
import { CITY_SERVICES } from "@/features/site/blocks/city";
import type { Location } from "./locations-data";

/**
 * JSON-LD de /locations/<slug>, armado con los datos de la ciudad. Lo usan la página y
 * CMS › Cities (para mostrar qué se envía). El negocio (LocalBusiness) va aparte, en todo el sitio.
 */
export function cityJsonLd(slug: string, loc: Location, showFaq: boolean) {
	const url = `${SITE}/locations/${slug}`;
	const hoods = loc.hoods.split("·").map((h) => h.trim());
	return graph([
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
	]);
}
