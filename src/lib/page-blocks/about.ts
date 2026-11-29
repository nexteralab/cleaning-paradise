import { z } from "zod";
import { defineBlock } from "./define";
import { F } from "./fields";
import { ICON_LABELS, ICONS } from "./icons";

// Secciones de /about-us y /contact como bloques. Defaults = el texto de siempre.

const PARAS = "Blank line = new paragraph.";
const TEL = { label: "(425) 610-0241", href: "tel:+14256100241" };

export const aboutHero = defineBlock({
	label: "About: intro with photo",
	description: "Big title, a paragraph, a photo and up to four numbers below.",
	schema: z.object({
		eyebrow: F.text("Label above the title"),
		title: F.text("Title"),
		text: F.textarea("Text"),
		image: F.image("Photo"),
		stats: F.list("Numbers", z.object({ value: F.text("Number"), label: F.text("Label") }), { itemLabel: "Number", max: 4 }),
	}),
	defaults: {
		eyebrow: "About Us",
		title: "We clean so you can live freely",
		text: "Cleaning Paradise was born from a simple belief: every family deserves a spotless home without the stress of doing it themselves. Based in Lynnwood, WA — serving Greater Seattle since 2014.",
		image: { src: "/img/aw1a0562.jpg", alt: "The Cleaning Paradise team" },
		stats: [
			{ value: "100+", label: "Homes Cleaned" },
			{ value: "5+", label: "Years of Experience" },
			{ value: "60", label: "5-Star Reviews" },
			{ value: "100%", label: "Satisfaction Guarantee" },
		],
	},
});

export const aboutStory = defineBlock({
	label: "About: our story",
	description: "Photo with a year badge, the story text and the company signature.",
	schema: z.object({
		image: F.image("Photo"),
		badgeValue: F.text("Badge number", "e.g. the founding year."),
		badgeLabel: F.text("Badge label"),
		eyebrow: F.text("Label above the title"),
		title: F.text("Title"),
		text: F.textarea("Text", PARAS),
		signName: F.text("Signature name"),
		signText: F.text("Signature line"),
	}),
	defaults: {
		image: { src: "/img/aw1a0626-scaled.jpg", alt: "Cleaning Paradise team at work" },
		badgeValue: "2020",
		badgeLabel: "Founded",
		eyebrow: "Our story",
		title: "From a single mop to Seattle's most trusted cleaning crew",
		text: [
			"Cleaning Paradise started with one person, a handful of supplies, and a promise: to leave every home better than we found it. What began as a small family operation in Shoreline quickly grew into a full team through word of mouth alone.",
			"Five-plus years later, we serve hundreds of families and businesses across King and Snohomish County. We still operate with that same first-day mentality — attention to detail, respect for your space, and care for the people who live in it.",
			"We're bilingual, locally owned, and deeply proud of the community we serve. When you invite us in, we treat your home like it's our own.",
		].join("\n\n"),
		signName: "Cleaning Paradise LLC",
		signText: "Lynnwood, WA · Serving Greater Seattle",
	},
});

export const aboutValues = defineBlock({
	label: "About: values",
	description: "A title and a list of values in three columns, each with an icon.",
	schema: z.object({
		eyebrow: F.text("Label above the title"),
		title: F.text("Title"),
		cards: F.list(
			"Values",
			z.object({
				icon: F.select("Icon", ICONS, ICON_LABELS),
				color: F.select("Icon color", ["pink", "blue"], { pink: "Pink", blue: "Blue" }),
				title: F.text("Title"),
				text: F.textarea("Text"),
			}),
			{ itemLabel: "Value", min: 1, max: 9 },
		),
	}),
	defaults: {
		eyebrow: "What drives us",
		title: "Our mission is a cleaner, happier home for every Seattle family",
		cards: [
			{ icon: "shield", color: "pink", title: "Trust above all", text: "Every team member is background-checked, trained, and held to our standards. You let us into your home — that's something we take seriously." },
			{ icon: "sparkles", color: "pink", title: "Detail-obsessed", text: "We don't cut corners — literally. Baseboards, grout lines, behind appliances. The spots others skip are exactly where we focus." },
			{ icon: "leaf", color: "pink", title: "Eco-conscious", text: "Biodegradable, non-toxic products safe for kids, pets, and the planet. Clean shouldn't come with a chemical smell or a guilty conscience." },
			{ icon: "clock", color: "blue", title: "Always on time", text: "We respect your schedule. We show up when we say we will, work efficiently, and never leave your day hanging." },
			{ icon: "users", color: "blue", title: "Community first", text: "Our team lives in the same neighborhoods we clean. We're invested in making Greater Seattle a better place to call home." },
			{ icon: "badge", color: "blue", title: "Guaranteed results", text: "Not satisfied? We come back and fix it at no extra cost. 100% guarantee — no fine print." },
		],
	},
});

export const aboutTeam = defineBlock({
	label: "About: the team",
	description: "Text with a checklist next to four staggered photos.",
	schema: z.object({
		eyebrow: F.text("Label above the title"),
		title: F.text("Title"),
		text: F.textarea("Text", PARAS),
		checklist: F.textarea("Checklist", "One item per line."),
		photos: F.list("Photos", F.image("Photo"), { itemLabel: "Photo", max: 4 }),
	}),
	defaults: {
		eyebrow: "The team",
		title: "Real people who genuinely care about your home",
		text: "Our team is the heart of Cleaning Paradise. Every cleaner goes through a thorough hiring process — background check, hands-on training, and a probationary period with senior cleaners.\n\nWe're a bilingual team (English and Spanish). Many of our team members have been with us for years — this is a career, not just a job.",
		checklist: "Background-checked & fully insured\nHands-on training with senior cleaners\nBilingual: English & Spanish\nLong-tenured, low-turnover team",
		photos: ["/img/aw1a0547.jpg", "/img/aw1a0550.jpg", "/img/aw1a0619.jpg", "/img/aw1a0659.jpg"].map((src) => ({ src, alt: "Team member" })),
	},
});

export const reviewsBand = defineBlock({
	label: "Google reviews carousel",
	description: "A title and the moving row of Google reviews (edited in Reviews).",
	schema: z.object({ eyebrow: F.text("Label above the title"), title: F.title("Title", "Press Enter for a new line."), link: F.link("Link") }),
	defaults: {
		eyebrow: "What clients say",
		title: "Rated by real\nSeattle families",
		link: { label: "All 60 reviews on Google", href: "https://g.page/r/CfZDEfHZ_q_SEBM/review" },
	},
});

export const ctaSplit = defineBlock({
	label: "Call to action (simple)",
	description: "Title and text on the left, a button and the phone on the right. White background.",
	schema: z.object({ title: F.text("Title"), text: F.textarea("Text"), button: F.link("Button"), phone: F.link("Phone button") }),
	defaults: {
		title: "Ready for a spotless home?",
		text: "Get a free quote in minutes. No obligation, no surprises — just a clean home you'll love coming back to.",
		button: { label: "Book a clean", href: "/contact" },
		phone: TEL,
	},
});

export const contactHero = defineBlock({
	label: "Contact: intro",
	description: "Badge, big title and a paragraph on a pink background.",
	schema: z.object({ badge: F.text("Badge"), title: F.text("Title"), text: F.rich("Text", "Link: [text](tel:+14256100241). Bold: **text**.") }),
	defaults: {
		badge: "Free quote · No obligation",
		title: "Let's get your home on the schedule",
		text: "Fill out the form and we'll reach out within one business day with a quote and available appointment times. Prefer to talk? Call [(425) 610-0241](tel:+14256100241), Mon–Sat, 7 AM – 7 PM. We serve the greater Seattle area — Lynnwood, Bellevue, Kirkland, Mercer Island, Shoreline, Edmonds and Bothell.",
	},
});

export const contactForm = defineBlock({
	label: "Contact: quote form",
	description: "The quote request form with the offer, contact details and Google rating beside it.",
	schema: z.object({
		showPromo: F.toggle("Show the offer card"),
		promoBadge: F.text("Offer label"),
		promoTitle: F.text("Offer title"),
		promoText: F.textarea("Offer text"),
		detailsTitle: F.text("Contact details title"),
		phone: F.link("Phone"),
		email: F.text("Email"),
		hours: F.text("Days open"),
		hoursTime: F.text("Hours"),
		basedIn: F.text("Based in"),
		area: F.text("Service area"),
		rating: F.text("Google rating"),
		reviewsText: F.text("Reviews text"),
		reviewsLink: F.link("Reviews link"),
	}),
	defaults: {
		showPromo: true,
		promoBadge: "First-time client",
		promoTitle: "10% off",
		promoText: "Your first cleaning service. Just mention this offer when you request your quote.",
		detailsTitle: "Reach us directly",
		phone: TEL,
		email: "hello@cleaningparadisellc.com",
		hours: "Mon – Sat",
		hoursTime: "7:00 AM – 7:00 PM",
		basedIn: "Lynnwood, WA",
		area: "Serving King & Snohomish County",
		rating: "4.9",
		reviewsText: "60 Google reviews from homeowners across King & Snohomish County.",
		reviewsLink: { label: "Read reviews →", href: "https://g.page/r/CfZDEfHZ_q_SEBM/review" },
	},
});

export const ABOUT_BLOCKS = { aboutHero, aboutStory, aboutValues, aboutTeam, reviewsBand, ctaSplit, contactHero, contactForm };
