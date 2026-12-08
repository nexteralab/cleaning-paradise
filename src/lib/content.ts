import { z } from "zod";

// Esquemas de entrada del CMS (src/server/admin-content.ts). Los comparten la API y
// los formularios del admin: una sola validación.

export const slug = z
	.string()
	.trim()
	.min(2, "Slug is too short")
	.max(80)
	.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes");

export const toSlug = (s: string) =>
	s
		.normalize("NFKD")
		.replace(/[̀-ͯ]/g, "")
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "")
		.slice(0, 80);

/** Una ruta del sitio: empieza con "/", sin dominio ni espacios. */
export const sitePath = z
	.string()
	.trim()
	.regex(/^\/[^\s?#]*$/, "Use a path like /old-page (no domain)")
	.max(300);

/** JSON-LD extra → array de nodos schema.org. Error legible si no es JSON o falta "@type". */
export function parseJsonLd(text: string): { ok: true; value: Record<string, unknown>[] } | { ok: false; error: string } {
	if (!text.trim()) return { ok: true, value: [] };
	try {
		const v = JSON.parse(text);
		const arr = Array.isArray(v) ? v : [v];
		if (!arr.every((n) => n && typeof n === "object" && !Array.isArray(n) && "@type" in n))
			return { ok: false, error: 'Each item needs an "@type" (e.g. "Service", "FAQPage")' };
		return { ok: true, value: arr };
	} catch {
		return { ok: false, error: "Not valid JSON" };
	}
}

/** El JSON-LD viaja como texto (lo que se escribe en el textarea); el servidor lo convierte con parseJsonLd. */
export const jsonLdText = z
	.string()
	.max(20_000)
	.default("")
	.superRefine((s, ctx) => {
		const r = parseJsonLd(s);
		if (!r.ok) ctx.addIssue({ code: "custom", message: r.error });
	});

/** SEO que pisa los valores del código. Vacío = usar el del código. */
export const seoFields = z.object({
	seoTitle: z.string().trim().max(70, "Keep the title under 70 characters").default(""),
	seoDescription: z.string().trim().max(170, "Keep the description under 170 characters").default(""),
	ogImage: z.string().trim().max(500).default(""),
	noindex: z.boolean().default(false),
});
export type SeoFields = z.infer<typeof seoFields>;

export const pageSeo = seoFields.extend({ jsonLd: jsonLdText });
export type PageSeoInput = z.input<typeof pageSeo>;

export const redirectInput = z.object({
	fromPath: sitePath,
	toPath: z.string().trim().min(1, "Where should it go?").max(500),
	status: z.union([z.literal(301), z.literal(302)]).default(301),
	note: z.string().trim().max(200).default(""),
});
export type RedirectInput = z.input<typeof redirectInput>;

// ---------- blog ----------
export const POST_CATEGORIES = ["Cleaning Tips", "Eco-Friendly", "Local Stories", "Moving Tips", "Health & Home", "Commercial"] as const;
export const POST_STATUSES = ["draft", "published"] as const;

export const postInput = z.object({
	title: z.string().trim().min(3, "Add a title").max(140),
	slug,
	kicker: z.string().trim().max(80).default(""),
	category: z.string().trim().max(60).default("Cleaning Tips"),
	accent: z.enum(["pink", "blue"]).default("pink"),
	excerpt: z.string().trim().max(300).default(""),
	lead: z.string().trim().max(600).default(""),
	content: z.string().max(100_000).default(""), // Markdown
	coverUrl: z.string().trim().max(500).default(""),
	coverAlt: z.string().trim().max(200).default(""),
	author: z.string().trim().max(80).default("Cleaning Paradise Team"),
	tags: z.array(z.string().trim().min(1).max(40)).max(12).default([]),
	readTimeMinutes: z.number().int().min(1).max(120).nullable().default(null),
	status: z.enum(POST_STATUSES).default("draft"),
	/** ISO. Publicado + fecha futura = programado. */
	publishedAt: z.string().nullable().default(null),
	seoTitle: seoFields.shape.seoTitle,
	seoDescription: seoFields.shape.seoDescription,
	ogImage: seoFields.shape.ogImage,
	noindex: seoFields.shape.noindex,
	jsonLd: jsonLdText,
});
export type PostInput = z.infer<typeof postInput>;

// ---------- datos del negocio (schema LocalBusiness + Person) ----------
export const businessInput = z.object({
	name: z.string().trim().min(2).max(80),
	legalName: z.string().trim().max(120).default(""),
	description: z.string().trim().max(300).default(""),
	telephone: z.string().trim().max(30).default(""),
	email: z.union([z.email(), z.literal("")]).default(""),
	addressLocality: z.string().trim().max(80).default(""),
	addressRegion: z.string().trim().max(40).default(""),
	postalCode: z.string().trim().max(20).default(""),
	latitude: z.number().min(-90).max(90).nullable().default(null),
	longitude: z.number().min(-180).max(180).nullable().default(null),
	priceRange: z.string().trim().max(10).default(""),
	openingDays: z.array(z.enum(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"])).default([]),
	opens: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:MM").or(z.literal("")).default(""),
	closes: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:MM").or(z.literal("")).default(""),
	foundingDate: z.string().trim().max(20).default(""),
	founderName: z.string().trim().max(80).default(""),
	paymentAccepted: z.string().trim().max(120).default(""),
	languages: z.array(z.string().trim().min(2).max(10)).default([]),
	mapUrl: z.string().trim().max(300).default(""),
	/** Perfiles con el mismo nombre/dirección/teléfono que el sitio (Google, Facebook, BBB…). */
	sameAs: z.array(z.url()).max(20).default([]),
});
export type Business = z.infer<typeof businessInput>;

/** Lo que hoy está en el código: valor inicial hasta que alguien guarde los datos en el CMS. */
export const DEFAULT_BUSINESS: Business = {
	name: "Cleaning Paradise LLC",
	legalName: "Cleaning Paradise LLC",
	description: "Residential and commercial cleaning based in Lynnwood, WA, serving Seattle and King and Snohomish County.",
	telephone: "+1-425-610-0241",
	email: "hello@cleaningparadisellc.com",
	addressLocality: "Lynnwood",
	addressRegion: "WA",
	postalCode: "98087",
	latitude: 47.8209,
	longitude: -122.3151,
	priceRange: "$$",
	openingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
	opens: "07:00",
	closes: "19:00",
	foundingDate: "2019-04-15",
	founderName: "Allizon Arana",
	paymentAccepted: "Credit card, debit card",
	languages: ["en", "es"],
	mapUrl: "https://maps.google.com/?cid=15181633080895030262",
	sameAs: [
		"https://maps.google.com/?cid=15181633080895030262",
		"https://www.facebook.com/cleaningparadisellc",
		"https://www.instagram.com/cleaningparadisellc",
		"https://www.youtube.com/@cleaningparadisellc",
		"https://www.tiktok.com/@cleaningparadisellc",
		"https://www.bbb.org/us/wa/seattle-washington/profile/cleaning-services/cleaning-paradise-llc-1296-1000178895",
	],
};

// ---------- reviews + FAQs ----------
export const reviewInput = z.object({
	name: z.string().trim().min(1, "Add the customer's name").max(80),
	initials: z.string().trim().max(4).default(""),
	location: z.string().trim().max(80).default(""),
	text: z.string().trim().min(10, "Paste the review text").max(2000),
	published: z.boolean().default(true),
});
export type ReviewInput = z.input<typeof reviewInput>;

export const faqInput = z.object({
	page: sitePath,
	question: z.string().trim().min(5, "Write the question").max(200),
	answer: z.string().trim().min(5, "Write the answer").max(2000),
	published: z.boolean().default(true),
});
export type FaqInput = z.input<typeof faqInput>;

export const reorderInput = z.object({ ids: z.array(z.number().int()).min(1).max(200) });

// ---------- páginas de ciudad ----------
// Lo que el dueño puede cambiar de /locations/<slug>. El SEO (title/description) se
// edita en Pages & SEO; mapa, slug y video siguen en el código.
const text = (max: number) => z.string().trim().min(1, "Required").max(max);
export const CITY_SERVICES = ["standard-cleaning", "deep-cleaning", "commercial-cleaning", "move-in-out", "packing-unpacking", "carpet-cleaning"] as const;
export const cityInput = z.object({
	heroLead: text(120),
	intro: text(800),
	blurb: text(300),
	hoods: text(200),
	img: text(500),
	before: text(500),
	after: text(500),
	beforeAlt: text(200),
	afterAlt: text(200),
	rating: text(10),
	resp: text(40),
	homes: z.number().int().min(0).max(100_000),
	servicesIntro: text(600),
	serviceNotes: z.object(Object.fromEntries(CITY_SERVICES.map((s) => [s, text(400)])) as Record<(typeof CITY_SERVICES)[number], ReturnType<typeof text>>),
	whyIntro: text(600),
	whyNotes: z.array(text(300)).length(6, "There are 6 cards"),
	localHeading: text(160),
	local: z.array(text(1500)).min(1).max(6),
	faqs: z.array(z.object({ q: text(200), a: text(2000) })).max(12),
	reviewsTitle: text(120),
	reviews: z.array(z.object({ text: text(1200), name: text(80), location: z.string().trim().max(80) })).max(8),
});
export type CityInput = z.infer<typeof cityInput>;
export const CITY_FIELDS = Object.keys(cityInput.shape) as (keyof CityInput)[];

// CMS › Notifications: a quién le llega el aviso de cada lead nuevo (settings.key = "notifications").
export const notificationsInput = z.object({
	leadTo: z.array(z.email("Use a full email address").trim().toLowerCase().max(254)).min(1, "Add at least one email").max(5, "Up to 5 emails"),
});
export type Notifications = z.infer<typeof notificationsInput>;
