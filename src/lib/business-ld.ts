import type { Business } from "@/lib/content";
import { BUSINESS_ID, FOUNDER_ID, SITE, WEBSITE_ID } from "@/lib/schema";

// @graph sitewide (WebSite + HouseCleaningService + Person) a partir de los datos del
// negocio que se editan en CMS › Business info. Sin aggregateRating: Google ignora
// los ratings propios en LocalBusiness. Con DEFAULT_BUSINESS sale igual que antes.
export function businessJsonLd(b: Business, cities: string[]) {
	return {
		"@context": "https://schema.org",
		"@graph": [
			{ "@type": "WebSite", "@id": WEBSITE_ID, url: SITE, name: "Cleaning Paradise", publisher: { "@id": BUSINESS_ID }, inLanguage: "en-US" },
			{
				"@type": "HouseCleaningService",
				"@id": BUSINESS_ID,
				name: b.name,
				alternateName: "Cleaning Paradise",
				...(b.legalName && b.legalName !== b.name ? { legalName: b.legalName } : {}),
				url: SITE,
				logo: { "@type": "ImageObject", url: `${SITE}/img/logo.png`, width: 512, height: 512 },
				image: `${SITE}/img/group.webp`,
				...(b.description && { description: b.description }),
				...(b.telephone && { telephone: b.telephone }),
				...(b.email && { email: b.email }),
				...(b.priceRange && { priceRange: b.priceRange }),
				// Negocio de área de servicio: sin streetAddress, igual que el perfil de Google.
				address: { "@type": "PostalAddress", addressLocality: b.addressLocality, addressRegion: b.addressRegion, postalCode: b.postalCode, addressCountry: "US" },
				...(b.latitude != null && b.longitude != null && { geo: { "@type": "GeoCoordinates", latitude: b.latitude, longitude: b.longitude } }),
				areaServed: cities.map((name) => ({ "@type": "City", name: `${name}, WA` })),
				...(b.openingDays.length &&
					b.opens &&
					b.closes && {
						openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: b.openingDays, opens: b.opens, closes: b.closes }],
					}),
				...(b.foundingDate && { foundingDate: b.foundingDate }),
				...(b.founderName && { founder: { "@id": FOUNDER_ID } }),
				...(b.languages.length && { knowsLanguage: b.languages }),
				...(b.paymentAccepted && { paymentAccepted: b.paymentAccepted }),
				...(b.mapUrl && { hasMap: b.mapUrl }),
				...(b.sameAs.length && { sameAs: b.sameAs }),
			},
			...(b.founderName ? [{ "@type": "Person", "@id": FOUNDER_ID, name: b.founderName, jobTitle: "Founder", worksFor: { "@id": BUSINESS_ID } }] : []),
		],
	};
}
