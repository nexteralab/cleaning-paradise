import { z } from "zod";
import { defineBlock } from "./define";
import { F } from "./fields";
import { ICON_LABELS, ICONS } from "./icons";

// Componentes listos para cualquier página (CMS › Pages › Edit page › Add section).
// Usan solo la paleta del sitio (pink / blue / ink de src/styles.css).

const tone = () => F.select("Background", ["pink", "dark", "light"], { pink: "Pink", dark: "Dark", light: "Light" });

export const ctaBand = defineBlock({
	label: "Call to action band",
	description: "Big title, one line of text and a button. Ideal between sections or at the end.",
	schema: z.object({ title: F.title("Title"), text: F.textarea("Text"), button: F.link("Button"), style: tone() }),
	defaults: {
		title: "Ready for a *spotless* home?",
		text: "Tell us about your home and get a clear quote in minutes. No obligation.",
		button: { label: "Get my free quote", href: "/contact" },
		style: "pink",
	},
});

export const textImage = defineBlock({
	label: "Text + photo",
	description: "A heading and paragraph next to a photo. Good for stories, guarantees or a featured service.",
	schema: z.object({
		eyebrow: F.text("Label above the title"),
		title: F.title("Title"),
		text: F.rich("Text", "Blank line = new paragraph. Link: [text](/contact). Bold: **text**."),
		image: F.image("Photo"),
		imageSide: F.select("Photo side", ["right", "left"], { right: "Right", left: "Left" }),
		button: F.link("Button"),
		showButton: F.toggle("Show the button"),
	}),
	defaults: {
		eyebrow: "Our promise",
		title: "Cleaned right, or we come *back for free*",
		text: "Every visit ends with a walkthrough. If anything isn't perfect, we fix it at no cost.\n\nLicensed, insured and bonded in Washington, with background-checked housekeepers.",
		image: { src: "/img/aw1a0547.jpg", alt: "Cleaning Paradise housekeeper at work" },
		imageSide: "right",
		button: { label: "Get my free quote", href: "/contact" },
		showButton: true,
	},
});

export const featureGrid = defineBlock({
	label: "Feature cards",
	description: "A grid of cards with an icon, a title and a short text.",
	schema: z.object({
		eyebrow: F.text("Label above the title"),
		title: F.title("Title"),
		intro: F.textarea("Intro"),
		cards: F.list("Cards", z.object({ icon: F.select("Icon", ICONS, ICON_LABELS), title: F.text("Title"), text: F.textarea("Text") }), { itemLabel: "Card", min: 1, max: 9 }),
	}),
	defaults: {
		eyebrow: "Why us",
		title: "The clean you deserve, *every single time*",
		intro: "",
		cards: [
			{ icon: "shield", title: "Licensed, Insured & Bonded", text: "Fully licensed, insured and bonded in WA State for your complete peace of mind." },
			{ icon: "star", title: "100% Satisfaction", text: "Not happy? We come back at no charge. Zero exceptions." },
			{ icon: "leaf", title: "Eco-Friendly Products", text: "Non-toxic, biodegradable products safe for kids, pets, and allergy sufferers." },
		],
	},
});

export const statsBand = defineBlock({
	label: "Numbers band",
	description: "Up to four big numbers with a label, on a dark band.",
	schema: z.object({
		title: F.title("Title"),
		stats: F.list("Numbers", z.object({ value: F.text("Number"), label: F.text("Label") }), { itemLabel: "Number", min: 1, max: 4 }),
	}),
	defaults: {
		title: "Trusted. *Spotless.* Proven.",
		stats: [
			{ value: "100+", label: "Homes cleaned" },
			{ value: "100%", label: "Satisfaction rate" },
			{ value: "4.9", label: "Rating on Google" },
		],
	},
});

export const gallery = defineBlock({
	label: "Photo gallery",
	description: "A grid of photos with an optional title.",
	schema: z.object({ title: F.text("Title", "Empty = no title."), photos: F.list("Photos", F.image("Photo"), { itemLabel: "Photo", min: 1, max: 12 }) }),
	defaults: {
		title: "Our work",
		photos: [
			{ src: "/img/shower-glass-deep-cleaning-seattle-wa.jpg", alt: "Maid polishing a glass shower door in Seattle, WA" },
			{ src: "/img/bathroom-mirror-cleaning-bellevue-wa.jpg", alt: "Housekeeper wiping a bathroom mirror in Bellevue, WA" },
			{ src: "/img/house-cleaning-team-playroom-lynnwood-wa.jpg", alt: "House cleaning team tidying a playroom in Lynnwood, WA" },
		],
	},
});

export const textBlock = defineBlock({
	label: "Text",
	description: "A heading and paragraphs, centered. For announcements or extra information.",
	schema: z.object({ title: F.title("Title"), text: F.rich("Text", "Blank line = new paragraph. Link: [text](/contact). Bold: **text**.") }),
	defaults: { title: "A heading", text: "Write your text here." },
});

export const COMMON_BLOCKS = { ctaBand, textImage, featureGrid, statsBand, gallery, textBlock };
