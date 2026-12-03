import { z } from "zod";
import { services, type IconName, type ServiceContent, type TitlePart } from "@/features/services/services-data";
import { defineBlock } from "./define";
import { F } from "./fields";

// Secciones de las páginas de servicio (/cleaning-services-in-wa/<slug>) como bloques.
// Los defaults salen de services-data.ts: cada servicio arranca con sus textos de siempre.

export const SERVICE_ICONS = ["house", "sparkles", "building-2", "truck", "brush", "calendar-check", "heart", "file-x", "clock", "circle-check", "box", "tag", "info", "shield-check"] as const satisfies readonly IconName[];
const SERVICE_ICON_LABELS: Record<(typeof SERVICE_ICONS)[number], string> = {
	house: "House",
	sparkles: "Sparkles",
	"building-2": "Office",
	truck: "Moving",
	brush: "Brush",
	"calendar-check": "Calendar",
	heart: "Heart",
	"file-x": "No contract",
	clock: "Clock",
	"circle-check": "Check",
	box: "Box",
	tag: "Price tag",
	info: "Info",
	"shield-check": "Shield",
};
const icon = () => F.select("Icon", SERVICE_ICONS, SERVICE_ICON_LABELS);
const FORM_SERVICES = ["standard", "deep", "commercial", "movein", "packing", "carpet"] as const;

/** heroTitle del código ([{ text, italic, brBefore }]) → texto con *cursiva* y saltos de línea. */
export const titleText = (parts: TitlePart[]) => parts.map((p) => `${p.brBefore ? "\n" : ""}${p.italic ? `*${p.text}*` : p.text}`).join("");
const paras = (list: string[]) => list.join("\n\n");

const GALLERY = [
	{ src: "/img/shower-glass-deep-cleaning-seattle-wa.jpg", alt: "Maid polishing a glass shower door during a deep cleaning in Seattle, WA", wide: true },
	{ src: "/img/person-mopping-floor.webp", alt: "Person mopping floor", wide: true },
	{ src: "/img/bathroom-mirror-cleaning-bellevue-wa.jpg", alt: "Cleaning Paradise housekeeper wiping a bathroom mirror in Bellevue, WA", wide: false },
	{ src: "/img/saturdays-are-for-spring-cleaning-together-shot.webp", alt: "Spring cleaning together", wide: false },
	{ src: "/img/house-cleaning-team-playroom-lynnwood-wa.jpg", alt: "House cleaning team tidying a kids' playroom in Lynnwood, WA", wide: true },
	{ src: "/img/office-cleaning-two-women-cleaning-a-modern.webp", alt: "Two women cleaning a modern office space", wide: false },
];

// ---------- defaults por servicio ----------
const heroOf = (s: ServiceContent) => ({
	backLabel: "All Services",
	backHref: "/cleaning-services-in-wa#services",
	title: titleText(s.heroTitle),
	subtitle: s.heroSubtitle,
	button: { label: "Get a free quote", href: "#quote" },
	phone: "(425) 610-0241",
	image: { src: s.heroImage, alt: s.heroImageAlt },
	stats: [
		{ value: "100+", label: "Homes Cleaned" },
		{ value: "4+", label: "Years Experience" },
	],
	rating: "4.9",
	reviewsLabel: "60 Google reviews",
	reviewsUrl: "https://g.page/r/CfZDEfHZ_q_SEBM/review",
});
const introOf = (s: ServiceContent) => ({
	image: { src: s.introImage, alt: s.introImageAlt },
	eyebrow: s.introEyebrow,
	title: s.introTitle ?? "",
	lead: s.introLead,
	text: paras(s.introParas),
	button: { label: "Get a free quote", href: "/contact" },
});
const notesOf = (s: ServiceContent) => ({
	title: s.notesTitle ?? "",
	tabs: (s.serviceNotes ?? []).map((t) => ({
		label: t.label,
		lead: t.lead ?? "",
		ctaLabel: t.cta?.label ?? "",
		ctaHref: t.cta?.href ?? "",
		groups: t.groups.map((g) => ({ icon: g.icon, title: g.title, items: g.items.join("\n") })),
	})),
});
const calloutOf = (s: ServiceContent) => ({
	title: s.callout.title,
	text: `${s.callout.before}[${s.callout.link.label}](${s.callout.link.href})${s.callout.after}`,
});
const quoteOf = (s: ServiceContent) => ({
	eyebrow: s.customEyebrow,
	title: s.customTitle,
	text: paras(s.customParas),
	features: s.features.map((f) => ({ icon: f.icon, title: f.title, text: f.text })),
	formService: s.formDefaultService as (typeof FORM_SERVICES)[number],
});

const base = services["standard-cleaning"]!;

// ---------- bloques ----------
export const serviceHero = defineBlock({
	label: "Service hero",
	description: "Title, subtitle, quote and phone buttons, and a photo with stats.",
	schema: z.object({
		backLabel: F.text("Back link text", "Empty = no back link."),
		backHref: F.text("Back link"),
		title: F.title("Title", "Wrap words in *stars* for italics. Press Enter for a new line."),
		subtitle: F.textarea("Subtitle"),
		button: F.link("Main button"),
		phone: F.text("Phone shown", "Empty = no phone button."),
		image: F.image("Photo"),
		stats: F.list("Stats on the photo", z.object({ value: F.text("Number"), label: F.text("Label") }), { itemLabel: "Stat", max: 2 }),
		rating: F.text("Google rating"),
		reviewsLabel: F.text("Reviews text"),
		reviewsUrl: F.text("Google reviews URL"),
	}),
	defaults: heroOf(base),
});

export const serviceIntro = defineBlock({
	label: "Photo + intro text",
	description: "A large photo next to a label, title, lead and paragraphs.",
	schema: z.object({
		image: F.image("Photo"),
		eyebrow: F.text("Label above the title"),
		title: F.text("Title", "Empty = no title."),
		lead: F.textarea("Lead paragraph (bigger)"),
		text: F.textarea("Paragraphs", "Blank line = new paragraph."),
		button: F.link("Button"),
	}),
	defaults: introOf(base),
});

export const photoStrip = defineBlock({
	label: "Scrolling photo strip",
	description: "A full-width row of photos that scrolls by itself.",
	schema: z.object({ photos: F.list("Photos", z.object({ src: F.text("Image URL"), alt: F.text("Description"), wide: F.toggle("Wide") }), { itemLabel: "Photo", min: 2, max: 12 }) }),
	defaults: { photos: GALLERY },
});

export const serviceNotes = defineBlock({
	label: "Good to know (tabs)",
	description: "What's included and not included, in tabs with icon groups.",
	schema: z.object({
		// ponytail: default "" so pages saved before this field still validate
		title: z.string().trim().max(300).default("").meta({ kind: "text", label: "Title", help: "Empty = Good to Know Before Your Visit." }),
		tabs: F.list(
			"Tabs",
			z.object({
				label: F.text("Tab name"),
				lead: F.textarea("Intro"),
				ctaLabel: F.text("Link text", "e.g. See the full checklist. Empty = no link."),
				ctaHref: F.text("Link"),
				groups: F.list("Groups", z.object({ icon: icon(), title: F.text("Title"), items: F.textarea("Items", "One per line.") }), { itemLabel: "Group", min: 1, max: 8 }),
			}),
			{ itemLabel: "Tab", min: 1, max: 4 },
		),
	}),
	defaults: notesOf(base),
});

export const callout = defineBlock({
	label: "Tip box",
	description: "A highlighted note with a title and a short text with a link.",
	schema: z.object({ title: F.text("Title"), text: F.rich("Text") }),
	defaults: calloutOf(base),
});

export const quoteSection = defineBlock({
	label: "Quote form + benefits",
	description: "Title, paragraphs and benefits next to the quote form.",
	schema: z.object({
		eyebrow: F.text("Label above the title"),
		title: F.text("Title"),
		text: F.textarea("Paragraphs", "Blank line = new paragraph."),
		features: F.list("Benefits", z.object({ icon: icon(), title: F.text("Title"), text: F.textarea("Text") }), { itemLabel: "Benefit", max: 6 }),
		formService: F.select("Service preselected in the form", FORM_SERVICES, {
			standard: "Standard Maid Service",
			deep: "Deep Cleaning",
			commercial: "Commercial Cleaning",
			movein: "Move In / Out",
			packing: "Packing & Unpacking",
			carpet: "Carpet Cleaning",
		}),
	}),
	defaults: quoteOf(base),
});

export const coverage = defineBlock({
	label: "Service area",
	description: "Blue band with the cities you serve (from the city pages).",
	schema: z.object({ eyebrow: F.text("Label above the title"), title: F.text("Title"), text: F.textarea("Text") }),
	defaults: { eyebrow: "Service area", title: "Proudly serving Seattle, WA and nearby communities", text: base.coverageText },
});

export const serviceFaq = defineBlock({
	label: "FAQ (list)",
	description: "This page's questions as an accordion (edit them in the Questions tab).",
	schema: z.object({ eyebrow: F.text("Label above the title"), title: F.text("Title") }),
	defaults: { eyebrow: "Frequently asked", title: base.faqHeading },
});

export const SERVICE_BLOCKS = { serviceHero, serviceIntro, photoStrip, serviceNotes, callout, quoteSection, coverage, serviceFaq };

/** Composición de cada página de servicio, con sus textos de siempre. */
export function serviceLayout(slug: string) {
	const s = services[slug]!;
	return [
		{ type: "serviceHero" as const, props: heroOf(s) },
		{ type: "serviceIntro" as const, props: introOf(s) },
		{ type: "photoStrip" as const },
		...(s.serviceNotes ? [{ type: "serviceNotes" as const, props: notesOf(s) }] : []),
		{ type: "callout" as const, props: calloutOf(s) },
		{ type: "quoteSection" as const, props: quoteOf(s) },
		{ type: "testimonials" as const },
		{ type: "coverage" as const, props: { eyebrow: "Service area", title: "Proudly serving Seattle, WA and nearby communities", text: s.coverageText } },
		{ type: "serviceFaq" as const, props: { eyebrow: "Frequently asked", title: s.faqHeading } },
	];
}
