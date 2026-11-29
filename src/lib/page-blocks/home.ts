import { z } from "zod";
import { defineBlock } from "./define";
import { F } from "./fields";
import { ICON_LABELS, ICONS } from "./icons";

// Secciones del home como bloques. Los defaults son el texto y las fotos de hoy:
// sin ediciones, la página se ve igual que antes del constructor.

export const homeHero = defineBlock({
	label: "Video hero + quote form",
	description: "Full-screen video with the headline and the free-quote form.",
	schema: z.object({
		eyebrow: F.text("Label above the title"),
		title: F.title("Headline"),
		text: F.rich("Text"),
		video: F.text("Background video", "A .mp4 in /video/ or a full URL. Phones show the poster photo instead."),
		poster: F.image("Poster photo", "Shown while the video loads, and on phones."),
		showForm: F.toggle("Show the quote form"),
		formTitle: F.text("Form title"),
		offerBadge: F.text("Offer badge", "Empty = no offer line."),
		offerText: F.text("Offer text"),
	}),
	defaults: {
		eyebrow: "Serving Greater Seattle",
		title: "Trusted house cleaning services across Greater Seattle and the Eastside",
		text: "Spotless homes, reliable maids, and a housekeeping experience that makes coming home the best part of your day. Offering [house cleaning in Seattle](/locations/seattle), Lynnwood, Bellevue, Kirkland, and surrounding communities.",
		video: "/video/cleaning-paradise-bg-720.mp4",
		poster: { src: "/img/cleaning-paradise-bg-poster.jpg", alt: "" },
		showForm: true,
		formTitle: "Get your free quote",
		offerBadge: "10% OFF",
		offerText: "Book your first cleaning this month and save.",
	},
});

export const trustStats = defineBlock({
	label: "Trust statement + stats",
	description: "A big sentence, counters and the Google rating.",
	schema: z.object({
		text: F.title("Statement", "Wrap words in *stars* to show them in italics."),
		stats: F.list("Counters", z.object({ value: F.text("Number", "e.g. 100+ or 7+"), label: F.text("Label"), color: F.select("Color", ["pink", "blue"], { pink: "Pink", blue: "Blue" }) }), { itemLabel: "Counter", max: 3 }),
		rating: F.text("Google rating"),
		reviewsLabel: F.text("Reviews link text"),
		reviewsUrl: F.text("Google reviews URL"),
	}),
	defaults: {
		text: "Over 100 Seattle-area households trust our maids and housekeepers to keep their homes spotless, sanitized, and sparkling clean *week after week.*",
		stats: [
			{ value: "100+", label: "Homes Cleaned", color: "pink" },
			{ value: "7+", label: "Years in Business", color: "blue" },
		],
		rating: "4.9",
		reviewsLabel: "Google reviews",
		reviewsUrl: "https://g.page/r/CfZDEfHZ_q_SEBM/review",
	},
});

export const servicesShowcase = defineBlock({
	label: "Services showcase",
	description: "Numbered list of services with a photo that changes on scroll.",
	schema: z.object({
		title: F.text("Title"),
		items: F.list(
			"Services",
			z.object({
				name: F.text("Name"),
				text: F.textarea("Description"),
				tags: F.text("Tags", "Comma separated, e.g. Weekly, Monthly"),
				image: F.image("Photo"),
				href: F.text("Page", "e.g. /cleaning-services-in-wa/deep-cleaning"),
				color: F.select("Color", ["pink", "blue"], { pink: "Pink", blue: "Blue" }),
			}),
			{ itemLabel: "Service", min: 1, max: 9 },
		),
		buttonLabel: F.text("Button text"),
		buttonHref: F.text("Button link"),
	}),
	defaults: {
		title: "Our Services",
		items: [
			{ name: "Standard Cleaning", text: "Regular housekeeping maintenance, surfaces wiped, floors mopped, bathrooms sanitized, kitchen scrubbed down. Your home stays pristine between deep cleans.", tags: "Weekly, Biweekly, Monthly, One-time", image: { src: "/img/move-in.jpg", alt: "Standard Cleaning" }, href: "/cleaning-services-in-wa/standard-cleaning", color: "pink" },
			{ name: "Deep Cleaning", text: "A full top-to-bottom sanitization: inside appliances, grout lines, baseboards, bathroom disinfection, and every corner your regular maid service doesn't reach.", tags: "Biweekly, Monthly, One-time", image: { src: "/img/deep-cleaning.jpg", alt: "Deep Cleaning" }, href: "/cleaning-services-in-wa/deep-cleaning", color: "pink" },
			{ name: "Commercial Cleaning", text: "Professional janitorial services for offices and commercial spaces in Seattle WA. We keep your workspace spotless, hygienic, and ready for business every day", tags: "Weekly, Biweekly, Monthly", image: { src: "/img/commercial-cleaning.webp", alt: "Commercial Cleaning" }, href: "/cleaning-services-in-wa/commercial-cleaning", color: "pink" },
			{ name: "Move In / Out", text: "Detailed maid service for lease turnovers and new move-ins. Every cabinet, appliance, and surface cleaned to a sparkling finish your landlord or buyer will notice.", tags: "One-time", image: { src: "/img/aw1a0626-scaled.jpg", alt: "Move In/Out" }, href: "/cleaning-services-in-wa/move-in-out", color: "pink" },
			{ name: "Packing & Unpacking", text: "Your local housekeeper team helps you pack, move, and settle in reducing move-day chaos without adding a thing to your to-do list.", tags: "One-time", image: { src: "/img/gemini_generated_image_67heuh67heuh67he.webp", alt: "Packing & Unpacking" }, href: "/cleaning-services-in-wa/packing-unpacking", color: "pink" },
			{ name: "Carpet Cleaning", text: "Deep extraction that removes allergens, pet dander, and embedded grime. One of the most requested add-ons for our recurring housekeeping clients.", tags: "Monthly, One-time", image: { src: "/img/carpet-cleaning.webp", alt: "Carpet Cleaning" }, href: "/cleaning-services-in-wa/carpet-cleaning", color: "pink" },
		],
		buttonLabel: "Get a quote",
		buttonHref: "/contact",
	},
});

export const howItWorks = defineBlock({
	label: "How it works (steps)",
	description: "Numbered steps on a slanted blue band.",
	schema: z.object({
		title: F.text("Title"),
		steps: F.list("Steps", z.object({ label: F.text("Label", "e.g. Step 01"), title: F.text("Title"), text: F.textarea("Text") }), { itemLabel: "Step", min: 1, max: 6 }),
	}),
	defaults: {
		title: "How It Works",
		steps: [
			{ label: "Step 01", title: "Get your quote", text: "Tell us your home's size and the service you need. We send a clear quote in minutes, no obligation." },
			{ label: "Step 02", title: "We clean", text: "Our team arrives on time with professional equipment and eco-friendly products. You relax, we handle everything." },
			{ label: "Step 03", title: "Walkthrough & sign-off", text: "We walk through every room together. If anything's not perfect, we fix it at no cost. 100% guaranteed." },
		],
	},
});

export const whyChooseUs = defineBlock({
	label: "Why choose us",
	description: "Heading with intro, a strip of three photos and feature cards with icons.",
	schema: z.object({
		eyebrow: F.text("Label above the title"),
		title: F.title("Title", "Wrap words in *stars* to underline them in pink."),
		intro: F.textarea("Intro"),
		photos: F.list("Photos", F.image("Photo"), { itemLabel: "Photo", max: 3 }),
		cards: F.list("Features", z.object({ icon: F.select("Icon", ICONS, ICON_LABELS), title: F.text("Title"), text: F.textarea("Text") }), { itemLabel: "Feature", min: 1, max: 8 }),
	}),
	defaults: {
		eyebrow: "Why choose us",
		title: "Why Seattle Families Choose *Cleaning Paradise*",
		intro: "We've spent 5+ years earning the trust of homeowners across King and Snohomish County. Here's what sets us apart from other cleaning companies in Seattle:",
		photos: [
			{ src: "/img/why-photo-1.webp", alt: "Seattle" },
			{ src: "/img/why-photo-2.webp", alt: "Sparkling kitchen" },
			{ src: "/img/why-photo-3.webp", alt: "Happy client" },
		],
		cards: [
			{ icon: "wrench", title: "Professional Equipment", text: "Commercial-grade tools and EPA-approved products. The same used in hotels and hospitals. Your home comes out genuinely spotless, not just tidy-looking" },
			{ icon: "award", title: "5+ Years of Experience", text: "Five-plus years of housekeeping in the Seattle area means we understand Pacific Northwest homes: moisture issues, older construction, pet households, and the details that matter." },
			{ icon: "dollar", title: "Clear, Fair Pricing", text: "No hidden fees. Standard maid service starts at $55/hr per person. We give you a detailed quote before our housekeeper team ever sets foot in your home." },
			{ icon: "users", title: "Background-Checked Staff", text: "Every cleaner on our team goes through a rigorous hiring process, background check, and hands-on training. You let someone into your home, that person needs to earn that trust." },
			{ icon: "leaf", title: "Eco-Friendly Sanitization", text: "Biodegradable, non-toxic products safe for children, pets, and allergy-prone households. Effective sanitization without the harsh chemical smell." },
			{ icon: "calendar", title: "Flexible Housekeeping", text: "Weekly, bi-weekly, or monthly recurring housekeeping, scheduled around your life. Same-week availability often possible for new clients in the Seattle metro." },
		],
	},
});

export const testimonials = defineBlock({
	label: "Customer reviews carousel",
	description: "Scrolling row of reviews (edit them in Reviews), with a quote button.",
	schema: z.object({
		eyebrow: F.text("Label above the title"),
		title: F.text("Title"),
		badge: F.text("Badge"),
		button: F.link("Button"),
		reviewsLink: F.link("Link under the button"),
	}),
	defaults: {
		eyebrow: "Testimonials",
		title: "Rated by real Seattle-area clients",
		badge: "60 verified reviews on Google",
		button: { label: "Get my free quote", href: "/contact" },
		reviewsLink: { label: "Read all 60 reviews on Google", href: "https://g.page/r/CfZDEfHZ_q_SEBM/review" },
	},
});

export const faq = defineBlock({
	label: "FAQ",
	description: "This page's questions (edit them in the Questions tab), next to a photo and a quote card.",
	schema: z.object({
		eyebrow: F.text("Label above the title"),
		title: F.text("Title"),
		photo: F.image("Photo"),
		cardText: F.textarea("Card text"),
		button: F.link("Card button"),
	}),
	defaults: {
		eyebrow: "Frequently asked",
		title: "Questions About Our Seattle Cleaning Services",
		photo: { src: "/img/group.webp", alt: "The Cleaning Paradise team" },
		cardText: "Ready for a total refresh? Contact Cleaning Paradise for a customized cleaning quote.",
		button: { label: "Get my free quote", href: "/contact" },
	},
});

export const HOME_BLOCKS = { homeHero, trustStats, servicesShowcase, howItWorks, whyChooseUs, testimonials, faq };
