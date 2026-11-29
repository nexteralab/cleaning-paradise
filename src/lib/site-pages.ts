import { checklistPages } from "@/features/checklists/checklists-data";
import { locations, locationSlugs } from "@/features/locations/locations-data";
import { services, serviceSlugs } from "@/features/services/services-data";

// Todas las URLs públicas que se pueden ajustar en CMS › Pages & SEO, con su título y
// descripción por defecto (los del código). Las rutas leen de aquí su head() y el
// admin lo usa para mostrar qué sale si un campo queda vacío. Los posts del blog
// tienen su propio SEO en el editor del blog.

export interface SitePage {
	path: string;
	name: string;
	group: "Main" | "Services" | "Checklists" | "Cities" | "Legal";
	title: string;
	description: string;
}

/** Páginas fijas. Su título/descripción viven aquí (antes estaban en cada ruta). */
export const STATIC_PAGES = {
	"/": {
		name: "Home",
		group: "Main",
		title: "House Cleaning & Maid Service in Greater Seattle | Cleaning Paradise",
		description:
			"Spotless homes, reliable maids, and a housekeeping experience that makes coming home the best part of your day. Serving Seattle, Lynnwood, Bellevue, Kirkland, and surrounding communities.",
	},
	"/about-us": {
		name: "About us",
		group: "Main",
		title: "About Us — Cleaning Paradise",
		description:
			"We clean so you can live freely. Cleaning Paradise was born from a simple belief: every family deserves a spotless home without the stress of doing it themselves. Based in Lynnwood, WA — serving Greater Seattle since 2014.",
	},
	"/contact": {
		name: "Contact",
		group: "Main",
		title: "Contact | Cleaning Paradise — Get Your Free Cleaning Quote",
		description:
			"Fill out the form and we'll reach out within one business day with a quote and available appointment times. Serving Seattle, Lynnwood, Bellevue, Kirkland and the greater Seattle area.",
	},
	"/blog": {
		name: "Blog",
		group: "Main",
		title: "Cleaning Tips & Local Stories | Cleaning Paradise",
		description:
			"Expert advice on maintaining your home, seasonal cleaning guides, and stories from the neighborhoods we serve across Greater Seattle.",
	},
	"/cleaning-services-in-wa": {
		name: "All services",
		group: "Services",
		title: "Cleaning Services in WA | Cleaning Paradise — The clean you deserve, every single time",
		description:
			"From weekly home maintenance to move-out deep cleans and commercial spaces — Cleaning Paradise has the right service for you, with 100% satisfaction guaranteed.",
	},
	"/cleaning-services-in-wa/checklists": {
		name: "All checklists",
		group: "Checklists",
		title: "Cleaning Checklists: What's Included in Every Service | Cleaning Paradise",
		description:
			"Compare the standard, deep, move-in and move-out cleaning checklists from Cleaning Paradise side by side — plus add-on pricing and limits — before you request a quote in Seattle, WA.",
	},
	"/locations": {
		name: "All cities",
		group: "Cities",
		title: "Service Areas in King & Snohomish County | Cleaning Paradise",
		description:
			"Find your local Cleaning Paradise team across nine cities, from Seattle and Bellevue to Edmonds and Mukilteo. Compare services and book a free quote.",
	},
	"/privacy": {
		name: "Privacy policy",
		group: "Legal",
		title: "Privacy Policy | Cleaning Paradise",
		description: "How Cleaning Paradise LLC collects, uses and protects the personal information you submit through our website.",
	},
	"/terms": {
		name: "Terms of service",
		group: "Legal",
		title: "Terms of Service | Cleaning Paradise",
		description: "The terms that govern quotes, bookings and use of the Cleaning Paradise LLC website.",
	},
} as const satisfies Record<string, Omit<SitePage, "path">>;

export type StaticPath = keyof typeof STATIC_PAGES;

export function sitePages(): SitePage[] {
	return [
		...Object.entries(STATIC_PAGES).map(([path, p]) => ({ path, ...p })),
		...serviceSlugs.map((slug) => ({
			path: `/cleaning-services-in-wa/${slug}`,
			name: services[slug].heroTitle.map((t) => t.text).join(" ").replace(/\s+/g, " ").trim(),
			group: "Services" as const,
			title: services[slug].metaTitle,
			description: services[slug].metaDescription,
		})),
		...checklistPages.map((c) => ({
			path: `/cleaning-services-in-wa/${c.service}/${c.checklist}`,
			name: c.metaTitle.split(":")[0],
			group: "Checklists" as const,
			title: c.metaTitle,
			description: c.description,
		})),
		...locationSlugs.map((slug) => ({
			path: `/locations/${slug}`,
			name: locations[slug].name,
			group: "Cities" as const,
			title: locations[slug].metaTitle,
			description: locations[slug].metaDescription,
		})),
	];
}

export const isSitePage = (path: string) => sitePages().some((p) => p.path === path);
