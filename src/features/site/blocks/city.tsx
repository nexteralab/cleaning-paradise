import { Link } from "@tanstack/react-router";
import { ArrowRight, Calendar, CircleCheck, MapPin, Navigation, Users } from "lucide-react";
import BgVideo from "@/components/BgVideo";
import CountUp from "@/components/CountUp";
import { GoogleG } from "@/components/ReviewCard";
import Reveal from "@/components/Reveal";
import ReviewsTrack from "@/components/ReviewsTrack";
import { CitySelector, FaqAccordion, HeroSlider } from "@/features/locations/client-sections";
import type { getCityPosts } from "@/features/locations/city-posts";
import type { Location, ServiceSlug } from "@/features/locations/locations-data";
import { cardCover, categoryIcon, formatDate } from "@/lib/blog";
import type { BlockProps } from "@/lib/page-blocks";
import { SiteLink } from "./about";
import { Rich } from "./rich";

// Secciones de las páginas de ciudad. `loc` = la ciudad con lo editado en "City text".

export type CityData = Location;
export type CityPost = Awaited<ReturnType<typeof getCityPosts>>[number];
const withCity = (t: string, city: string) => t.replaceAll("{city}", city);

const BADGE = {
	blue: ["bg-blue-50 text-blue-600", "bg-blue-600"],
	pink: ["bg-pink-500/15 text-pink-500", "bg-pink-500"],
	gray: ["bg-ink-100 text-ink-600", "bg-ink-500"],
} as const;

export const CITY_SERVICES: { slug: ServiceSlug; title: string; img: string; alt: string; href: string }[] = [
	{ title: "Standard Cleaning", img: "/img/cleaning.webp", alt: "Standard cleaning", href: "/cleaning-services-in-wa/standard-cleaning", slug: "standard-cleaning" },
	{ title: "Deep Cleaning", img: "/img/deep-cleaning.jpg", alt: "Deep cleaning", href: "/cleaning-services-in-wa/deep-cleaning", slug: "deep-cleaning" },
	{ title: "Commercial Cleaning", img: "/img/commercial-cleaning.webp", alt: "Commercial cleaning", href: "/cleaning-services-in-wa/commercial-cleaning", slug: "commercial-cleaning" },
	{ title: "Move In / Out", img: "/img/move-in.jpg", alt: "Move in / out", href: "/cleaning-services-in-wa/move-in-out", slug: "move-in-out" },
	{ title: "Packing & Unpacking", img: "/img/gemini_generated_image_67heuh67heuh67he.webp", alt: "Packing and unpacking", href: "/cleaning-services-in-wa/packing-unpacking", slug: "packing-unpacking" },
	{ title: "Carpet Cleaning", img: "/img/carpet-cleaning.webp", alt: "Carpet cleaning", href: "/cleaning-services-in-wa/carpet-cleaning", slug: "carpet-cleaning" },
];

export function CityHero({ p, loc }: { p: BlockProps<"cityHero">; loc: CityData }) {
	return (
		<section id="top" className="bg-white p-6">
			<div className="px-[clamp(28px,5vw,72px)] pt-[clamp(96px,9vw,116px)] pb-[clamp(44px,6vw,72px)]">
				{/* Mobile DOM order (grid-cols-1): h1 → slider → description/buttons.
				    Desktop: copy stacked left, slider right (col/row placement). */}
				<div className="mx-auto grid max-w-[1360px] grid-cols-1 items-center gap-8 md:grid-cols-2 md:gap-x-[clamp(32px,5vw,60px)] md:gap-y-0">
					{/* h1 block */}
					<div className="md:col-start-1 md:row-start-1 md:self-end">
						<div className="mb-[22px]">
							<span className="inline-flex items-center gap-1.5 rounded-full bg-pink-500/15 px-4 py-2 text-[11.5px] font-semibold tracking-[0.06em] text-pink-500 uppercase">
								<MapPin size={13} />
								{p.badge}
							</span>
						</div>
						<h1 className="text-[clamp(36px,4.6vw,60px)] leading-[1.08] font-normal tracking-[-0.03em] text-ink-900 md:mb-5 font-heading">
							{withCity(loc.heroLead, loc.name)}
						</h1>
					</div>

					{/* before/after slider (per-city images) */}
					<div
						className="w-full max-w-[680px] md:col-start-2 md:row-start-1 md:row-span-2 md:justify-self-end"
					>
						<HeroSlider
							before={loc.before}
							after={loc.after}
							beforeAlt={loc.beforeAlt}
							afterAlt={loc.afterAlt}
						/>
					</div>

					{/* description + buttons + trust badges */}
					<div className="md:col-start-1 md:row-start-2 md:self-start">
						<p className="mb-[30px] max-w-[520px] text-[clamp(16px,1.4vw,18px)] leading-[1.75] text-[#5A5A6E]">
							{loc.intro}
						</p>
						<div className="mb-[26px] flex flex-wrap gap-[13px]">
							<SiteLink href={p.button.href}
								className="inline-flex items-center rounded-full bg-pink-500 px-8 py-[15px] text-[15px] font-bold text-white no-underline transition-all duration-200 ease-[cubic-bezier(.16,1,.3,1)] hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(255,80,181,0.4)]"
							>
								{p.button.label}
</SiteLink>
							<SiteLink href={p.phone.href}
								className="inline-flex items-center rounded-full border-2 border-ink-200 bg-white px-[26px] py-[13px] text-[15px] font-semibold text-ink-900 no-underline transition-all duration-200 hover:border-ink-900"
							>
								{p.phone.label}
</SiteLink>
						</div>
						<div className="flex flex-wrap gap-2.5">
							{p.badges.map((b) => (
								<span
									key={b.label}
									className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[13px] font-semibold ${BADGE[b.color][0]}`}
								>
									<span className={`h-1.5 w-1.5 rounded-full ${BADGE[b.color][1]}`} />
									{b.label}
								</span>
							))}
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}

export function CityStats({ p, loc }: { p: BlockProps<"cityStats">; loc: CityData }) {
	return (
		<section className="p-6">
			<div className="relative overflow-hidden rounded-[28px] bg-[#0d1020]">
				{/* ponytail: video compartido — cuando llegue media por ciudad (D8),
				    agregar campo `video` en locations-data y usar loc.video aquí. */}
				<BgVideo
					src={loc.video ?? "/video/kirkland-bg-720.mp4"}
					poster="/img/kirkland-bg-poster.jpg"
					className="absolute inset-0 h-full w-full object-cover opacity-[0.52]"
				/>
				<div className="pointer-events-none absolute inset-0 bg-[rgba(12,17,38,0.48)]" />
				<div className="relative z-[2] px-[clamp(28px,5vw,72px)] py-[clamp(52px,6.5vw,88px)] text-center">
					<Reveal>
						<h2 className="mb-[clamp(36px,5vw,60px)] leading-[1.1] tracking-[-0.02em] text-white">
							{p.title.split("*").map((t, i) =>
i % 2 ? (
	<span key={i} className="font-heading text-[clamp(30px,3.8vw,54px)] font-normal italic">{t}</span>
) : (
	t && <span key={i} className="text-[clamp(30px,3.8vw,54px)] font-bold">{t}</span>
),
)}
						</h2>
					</Reveal>
					<div className="mx-auto grid max-w-[860px] grid-cols-1 gap-[clamp(12px,2vw,22px)] sm:grid-cols-3">
						{p.stats.map((stat, i) => {
return (
								<Reveal
									key={i}
									delay={i * 90}
									className="flex items-center gap-3.5 rounded-2xl border border-white/[0.18] px-[clamp(14px,1.8vw,24px)] py-[clamp(18px,2.2vw,30px)] text-left"
								>
									<div className="shrink-0">
										{stat.icon === "google" ? <GoogleG size={26} /> : stat.icon === "users" ? <Users size={22} className="text-pink-500" /> : <CircleCheck size={22} className="text-pink-500" />}
									</div>
									<div>
										<CountUp
											value={stat.value}
											className="block text-[clamp(28px,3.2vw,46px)] leading-none font-bold tracking-[-0.03em] text-white"
										/>
										<div className="mt-1.5 text-[clamp(11px,1.1vw,13px)] font-medium text-white/[0.68]">
											{stat.label}
										</div>
									</div>
								</Reveal>
							);
						})}
					</div>
				</div>
			</div>
		</section>
	);
}

export function CityServices({ p, loc }: { p: BlockProps<"cityServices">; loc: CityData }) {
	return (
		<section id="services" className="bg-ink-50 py-[clamp(64px,8vw,104px)]">
			<div className="mx-auto max-w-[1360px] px-10 max-md:px-5">
				<Reveal className="mb-12 text-center">
					<div className="mb-4">
						<span className="inline-flex items-center rounded-full bg-pink-500/15 px-4 py-2 text-[11.5px] font-semibold tracking-[0.06em] text-pink-500 uppercase">
							{p.eyebrow}
</span>
					</div>
					<h2 className="font-heading mb-3.5 text-[clamp(40px,4vw,60px)] leading-[1.12] font-normal tracking-[-0.025em] text-ink-900">
						{withCity(p.title, loc.name)}
					</h2>
					<p className="mx-auto max-w-[560px] text-[15.5px] leading-[1.7] text-ink-600">
						{loc.servicesIntro}
					</p>
				</Reveal>

				<div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
					{CITY_SERVICES.map((s, i) => (
						<Reveal
							key={s.title}
							delay={(i % 3) * 90}
							className="flex flex-col overflow-hidden rounded-[18px] border-[1.5px] border-ink-200 bg-white shadow-[var(--shadow-sm)] transition-all duration-300 ease-[cubic-bezier(.16,1,.3,1)] hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(30,62,162,0.12)]"
						>
							{/* Card body → service detail. flex-1: "Book now" queda al fondo aunque los textos midan distinto. */}
							<Link to={s.href as "/"} className="block flex-1 text-inherit no-underline">
								<img loading="lazy" src={s.img} alt={s.alt} className="block h-[206px] w-full object-cover" />
								<div className="px-6 pt-6">
									<h3 className="mb-[9px] text-xl font-semibold tracking-[-0.01em] text-blue-600">
										{s.title}
									</h3>
									<p className="text-sm leading-[1.7] text-blue-600">{loc.serviceNotes[s.slug]}</p>
								</div>
							</Link>
							{/* Book now → contact */}
							<div className="px-6 pt-4 pb-[26px]">
								<Link
									to="/contact"
									className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-pink-500 no-underline transition-[gap] duration-200 hover:gap-2.5"
								>
									{p.bookLabel} <ArrowRight size={14} />
								</Link>
							</div>
						</Reveal>
					))}
				</div>
			</div>
		</section>
	);
}

export function CityLocal({ loc }: { loc: CityData }) {
	return (
		<section id="local" className="bg-white py-[clamp(64px,8vw,104px)]">
			<div className="mx-auto grid max-w-[1160px] grid-cols-1 gap-10 px-10 max-md:px-5 md:grid-cols-[0.9fr_1.1fr] md:gap-16">
				<Reveal>
					<span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-pink-500/15 px-4 py-2 text-[11.5px] font-semibold tracking-[0.06em] text-pink-500 uppercase">
						<MapPin size={13} />
						{loc.hoods}
					</span>
					<h2 className="font-heading text-[clamp(32px,3.4vw,48px)] leading-[1.15] font-normal tracking-[-0.025em] text-ink-900">
						{loc.localHeading}
					</h2>
				</Reveal>
				<Reveal delay={80}>
					{loc.local.map((p) => (
						<p key={p.slice(0, 24)} className="mb-5 text-[15.5px] leading-[1.8] text-ink-600 last:mb-0">
							{p}
						</p>
					))}
				</Reveal>
			</div>
		</section>
	);
}

/** Reseñas de la ciudad (CMS › Cities › Reviews); sin propias, ReviewsTrack usa las generales. */
export function CityReviews({ p, loc }: { p: BlockProps<"cityReviews">; loc: CityData }) {
	const reviews = loc.reviews.map((r) => ({
		...r,
		location: r.location || `${loc.name}, WA`,
		initials: r.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase(),
	}));
	return (
		<section id="reviews" className="border-t border-ink-200 bg-white py-24">
			<Reveal className="mx-auto mb-12 max-w-[1360px] px-10 text-center max-md:px-6">
				<div className="mb-[13px] text-[13px] font-bold tracking-[0.1em] text-pink-500 uppercase">{p.eyebrow}</div>
				<h2 className="font-heading text-[clamp(40px,4.5vw,60px)] font-normal tracking-[-0.02em] text-ink-900">{withCity(loc.reviewsTitle, loc.name)}</h2>
			</Reveal>
			<ReviewsTrack reviews={reviews} />
		</section>
	);
}

export function CityFaq({ p, loc }: { p: BlockProps<"cityFaq">; loc: CityData }) {
	return (
		<section id="faq" className="bg-ink-50 py-24">
			<div className="mx-auto max-w-[820px] px-10 max-md:px-5">
				<Reveal className="mb-11 text-center">
					<div className="mb-[13px] text-[13px] font-bold tracking-[0.1em] text-pink-500 uppercase">
						{p.eyebrow}
</div>
					<h2 className="font-heading text-[clamp(36px,4vw,56px)] leading-[1.15] font-normal tracking-[-0.02em] text-ink-900">
						{withCity(p.title, loc.name)}
					</h2>
				</Reveal>
				<Reveal delay={80}>
					<FaqAccordion items={loc.faqs} />
				</Reveal>
			</div>
		</section>
	);
}

export function CityAreas({ p, loc }: { p: BlockProps<"cityAreas">; loc: CityData }) {
	return (
		<section id="areas" className="bg-white py-[clamp(64px,8vw,104px)]">
			<div className="mx-auto max-w-[1360px] px-10 max-md:px-5">
				<Reveal className="mb-[34px] text-center">
					<div className="mb-4">
						<span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-4 py-2 text-[11.5px] font-semibold tracking-[0.06em] text-blue-600 uppercase">
							<Navigation size={13} />
							{p.badge}
</span>
					</div>
					<h2 className="font-heading mb-3.5 text-[clamp(40px,4vw,60px)] leading-[1.12] font-normal tracking-[-0.025em] text-ink-900">
						{p.title}
					</h2>
					<p className="mx-auto max-w-[560px] text-[16.5px] leading-[1.7] text-ink-600">
						{p.text}
					</p>
				</Reveal>

				<Reveal delay={80}>
					<CitySelector initial={loc.slug} />
				</Reveal>
			</div>
		</section>
	);
}

export function CityBlog({ p, posts }: { p: BlockProps<"cityBlog">; posts: CityPost[] }) {
	return (
		<section id="blog" className="bg-pink-50 py-[clamp(64px,8vw,104px)]">
			<div className="mx-auto max-w-[1360px] px-10 max-md:px-5">
				<Reveal className="mb-[52px] text-center">
					<div className="mb-3.5 text-[13px] font-bold tracking-[0.1em] text-pink-500 uppercase">
						{p.eyebrow}
					</div>
					<h2 className="mb-4 font-heading text-[clamp(36px,4.5vw,60px)] leading-[1.15] font-normal tracking-[-0.025em] text-ink-900">
						<Rich text={p.title} accent={(c, k) => <span key={k} className="italic">{c}</span>} />
					</h2>
					<p className="mx-auto max-w-[540px] text-[16.5px] leading-[1.7] text-ink-600">
						{p.text}
					</p>
				</Reveal>

				<div className="mb-12 grid grid-cols-1 gap-8 md:grid-cols-3">
					{posts.map((post, i) => {
						const TagIcon = categoryIcon(post.category);
						const accent = post.accent === "blue" ? "text-blue-600" : "text-pink-500";
						return (
							<Reveal key={post.slug} delay={(i % 3) * 90}>
								<Link
									to="/blog/$slug" params={{ slug: post.slug }}
									className="block text-inherit no-underline transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)] hover:-translate-y-1.5"
								>
									<div className="relative mb-[22px] h-[280px] w-full overflow-hidden rounded-[20px] bg-[#f0f0f5]">
										<img loading="lazy"
											src={cardCover(post.cover_url)}
											alt={post.title}
											className="block h-full w-full object-cover"
										/>
										<div
											className={`absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-[11px] py-[5px] text-[11px] font-bold tracking-[0.06em] uppercase ${accent}`}
										>
											<TagIcon size={11} />
											{post.category}
										</div>
									</div>
									<div className="mb-2 text-[11.5px] font-bold tracking-[0.06em] text-[#A0A0AE] uppercase">
										{post.kicker}
									</div>
									<h3 className="mb-2.5 font-heading text-2xl leading-[1.3] font-normal tracking-[-0.01em] text-ink-900">
										{post.title}
									</h3>
									<div className="flex items-center gap-[7px] text-[13px] text-[#808098]">
										<Calendar size={13} className={accent} />
										{formatDate(post.published_at)}
									</div>
								</Link>
							</Reveal>
						);
					})}
				</div>

				<div className="text-center">
					<SiteLink href={p.button.href}
						className="inline-flex items-center gap-[9px] rounded-full bg-ink-900 px-[30px] py-3.5 text-[15px] font-semibold text-white no-underline transition-all duration-200 ease-[cubic-bezier(.16,1,.3,1)] hover:bg-pink-500 hover:shadow-[0_10px_28px_rgba(255,80,181,0.30)]"
					>
						{p.button.label} <ArrowRight size={16} />
</SiteLink>
				</div>
			</div>
		</section>
	);
}
