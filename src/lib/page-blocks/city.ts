import { z } from "zod";
import { defineBlock } from "./define";
import { F } from "./fields";

// Secciones de las páginas de ciudad (/locations/<slug>). Los textos propios de cada
// ciudad (intro, fotos antes/después, notas, FAQs…) se editan en la pestaña "City text"
// porque también alimentan el schema y la lista de /locations; aquí va lo demás.
// {city} en un título = el nombre de la ciudad.

const CITY_HELP = "{city} is replaced by the city name.";

export const cityHero = defineBlock({
	label: "City: intro with before/after",
	description: "Title with the city, the before/after photo slider, buttons and badges. Title, text and photos: City text tab.",
	schema: z.object({
		badge: F.text("Label above the title"),
		button: F.link("Button"),
		phone: F.link("Phone button"),
		badges: F.list("Badges", z.object({ label: F.text("Text"), color: F.select("Color", ["blue", "pink", "gray"], { blue: "Blue", pink: "Pink", gray: "Gray" }) }), { itemLabel: "Badge", max: 4 }),
	}),
	defaults: {
		badge: "Local cleaning services",
		button: { label: "Get my free quote", href: "/contact" },
		phone: { label: "Call (425) 610-0241", href: "tel:+14256100241" },
		badges: [
			{ label: "Licensed, insured & bonded", color: "blue" },
			{ label: "4.9★ on Google", color: "pink" },
			{ label: "Same-week availability", color: "gray" },
		],
	},
});

export const cityStats = defineBlock({
	label: "City: numbers on video",
	description: "Up to three numbers over the background video.",
	schema: z.object({
		title: F.title("Title", "Wrap words in *stars* to show them in italic."),
		stats: F.list(
			"Numbers",
			z.object({ icon: F.select("Icon", ["users", "check", "google"], { users: "People", check: "Check", google: "Google logo" }), value: F.text("Number"), label: F.text("Label") }),
			{ itemLabel: "Number", min: 1, max: 3 },
		),
	}),
	defaults: {
		title: "Trusted.* Spotless.* Proven.",
		stats: [
			{ icon: "users", value: "100+", label: "Customers Served" },
			{ icon: "check", value: "100%", label: "Satisfaction Rate" },
			{ icon: "google", value: "4.9", label: "60 reviews on Google" },
		],
	},
});

export const cityServices = defineBlock({
	label: "City: services",
	description: "The six service cards. The intro and each card's text: City text tab.",
	schema: z.object({ eyebrow: F.text("Label above the title"), title: F.text("Title", CITY_HELP), bookLabel: F.text("Card link text") }),
	defaults: { eyebrow: "Our Services", title: "{city} house cleaning services", bookLabel: "Book now" },
});

export const cityLocal = defineBlock({
	label: "City: local text",
	description: "Neighborhoods, a heading and paragraphs about the city. All of it is in the City text tab.",
	schema: z.object({}),
	defaults: {},
});

export const cityFaq = defineBlock({
	label: "City: questions",
	description: "The city's questions and answers (City text tab). Also shown to Google as FAQ.",
	schema: z.object({ eyebrow: F.text("Label above the title"), title: F.text("Title", CITY_HELP) }),
	defaults: { eyebrow: "FAQ", title: "Questions About Our {city} House Cleaning Services" },
});

export const cityReviews = defineBlock({
	label: "City: customer reviews",
	description: "The city's own reviews and their title (Cities › the city › Reviews). With none, shows the general ones from Reviews.",
	schema: z.object({ eyebrow: F.text("Label above the title") }),
	defaults: { eyebrow: "Testimonials" },
});

export const cityAreas = defineBlock({
	label: "City: service areas map",
	description: "City buttons and the map of the areas we serve.",
	schema: z.object({ badge: F.text("Label above the title"), title: F.text("Title"), text: F.textarea("Text") }),
	defaults: {
		badge: "Service areas",
		title: "Cleaning in your neighborhood",
		text: "Pick your city to see local availability, ratings and the neighborhoods our teams cover across Greater Seattle.",
	},
});

export const cityBlog = defineBlock({
	label: "City: latest blog posts",
	description: "Three blog posts (they rotate by city) and a button to the blog.",
	schema: z.object({ eyebrow: F.text("Label above the title"), title: F.title("Title", "Wrap words in *stars* to show them in italic."), text: F.textarea("Text"), button: F.link("Button") }),
	defaults: {
		eyebrow: "From the blog",
		title: "Cleaning Tips & *Local Stories*",
		text: "Expert advice on maintaining your Seattle-area home — seasonal guides, eco tips, and stories from the neighborhoods we serve.",
		button: { label: "Read all articles", href: "/blog" },
	},
});

export const CITY_BLOCKS = { cityHero, cityStats, cityServices, cityLocal, cityReviews, cityFaq, cityAreas, cityBlog };
