import { Link } from "@tanstack/react-router";
import { Fragment } from "react";
import {
	ArrowLeft,
	ArrowRight,
	Box,
	Brush,
	Building2,
	CalendarCheck,
	CircleCheck,
	Clock,
	FileX,
	Heart,
	House,
	Info,
	Phone,
	ShieldCheck,
	Sparkles,
	Tag,
	Truck,
	type LucideIcon,
} from "lucide-react";
import { RichText } from "@/components/RichText";
import { GoogleG } from "@/components/ReviewCard";
import { paragraphs, Rich } from "@/features/site/blocks/rich";
import { locations } from "@/features/locations/locations-data";
import { FaqAccordion, QuoteForm, ServiceNotes } from "./client-sections";
import type { IconName } from "./services-data";
import type { BlockProps } from "@/lib/page-blocks";
import type { SiteFaq } from "@/server/content";

// Secciones de las páginas de servicio como bloques del constructor (CMS › Pages ›
// servicio › Edit page). Mismo diseño que la plantilla de siempre; el texto llega por props.

const icons: Record<IconName, LucideIcon> = {
	house: House,
	sparkles: Sparkles,
	"building-2": Building2,
	truck: Truck,
	brush: Brush,
	"calendar-check": CalendarCheck,
	heart: Heart,
	"file-x": FileX,
	clock: Clock,
	"circle-check": CircleCheck,
	box: Box,
	tag: Tag,
	info: Info,
	"shield-check": ShieldCheck,
};

function Eyebrow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
	return (
		<div
			className={`text-[13px] font-bold tracking-[.1em] text-pink-500 uppercase ${className}`}
		>
			{children}
		</div>
	);
}

export function ServiceHero({ p }: { p: BlockProps<"serviceHero"> }) {
	return (
		<>
			{/* ═══ HERO ═══ */}
			<section className="bg-white px-6 pt-[clamp(120px,11vw,160px)] pb-[clamp(60px,7vw,88px)]">
				<div className="mx-auto grid max-w-[1360px] grid-cols-1 items-center gap-[clamp(32px,5vw,72px)] md:grid-cols-2">
					{/* LEFT: text */}
					<div>
						{p.backLabel && (
							<Link
								to={p.backHref.split("#")[0] as "/"}
								hash={p.backHref.split("#")[1]}
								className="mb-5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#808098] no-underline transition-colors hover:text-pink-500"
							>
								<ArrowLeft size={13} />
								{p.backLabel}
							</Link>
						)}
						<h1 className="mb-4 font-heading text-[clamp(48px,6vw,74px)] leading-[1.1] font-normal tracking-[-0.02em] text-ink-900 text-pretty">
							<Rich text={p.title} accent={(c, k) => <i key={k}>{c}</i>} />
						</h1>
						<p className="mb-7 max-w-[500px] text-[clamp(15px,1.3vw,18px)] leading-[1.75] text-ink-600">
							{p.subtitle}
						</p>
						<div className="flex flex-wrap gap-3">
							<a
								href={p.button.href}
								className="inline-flex items-center gap-2 rounded-full bg-pink-500 px-7 py-3.5 text-[15px] font-bold text-white no-underline transition-all duration-200 ease-(--ease-out) hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(255,80,181,0.42)]"
							>
								{p.button.label} <ArrowRight size={15} />
							</a>
							{p.phone && (
							<a
								href={`tel:+1${p.phone.replace(/\D/g, "").slice(-10)}`}
								aria-label={`Call ${p.phone}`}
								className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-ink-200 px-7 py-3.5 text-[15px] font-semibold text-ink-900 no-underline transition-all hover:border-pink-500 hover:text-pink-500 max-md:px-4"
							>
								<Phone size={16} className="md:hidden" />
								<span className="max-md:hidden">{p.phone}</span>
							</a>
							)}
						</div>
					</div>

					{/* RIGHT: static hero image + stats overlay */}
					<div className="relative h-[clamp(400px,52vh,580px)] overflow-hidden rounded-3xl select-none">
						<img
							src={p.image.src}
							alt={p.image.alt}
							className="absolute inset-0 block h-full w-full object-cover"
						/>
						<div className="absolute inset-x-5 bottom-5 rounded-2xl bg-white/95 px-5 py-4 shadow-[0_4px_24px_rgba(0,0,0,0.12)] backdrop-blur-md">
							<div className="flex items-center justify-around gap-2">
								{p.stats.map((st, i) => (
									<Fragment key={i}>
										<div className="text-center">
											<div className="font-sans text-[22px] leading-none font-bold text-pink-500">{st.value}</div>
											<div className="mt-[3px] text-[11px] font-semibold text-[#808098]">{st.label}</div>
										</div>
										<div className="h-8 w-px bg-ink-200" />
									</Fragment>
								))}
								<a
									href={p.reviewsUrl}
									target="_blank"
									rel="noopener"
									className="group flex flex-col items-center text-center no-underline"
								>
									<div className="flex items-center gap-1.5">
										<GoogleG size={18} />
										<span className="font-sans text-[22px] leading-none font-bold text-ink-900">{p.rating}</span>
										<span className="text-[12px] leading-none tracking-[0.5px] text-[#FBBC05]" aria-label="5 stars">
											★★★★★
										</span>
									</div>
									<div className="mt-[3px] text-[11px] font-semibold text-[#808098] group-hover:text-[#1a73e8]">
										{p.reviewsLabel}
									</div>
								</a>
							</div>
						</div>
					</div>
				</div>
			</section>

		</>
	);
}

export function ServiceIntro({ p }: { p: BlockProps<"serviceIntro"> }) {
	return (
		<>
			{/* ═══ INTRO TEXT + IMAGE ═══ */}
			<section className="bg-white px-6 py-[clamp(64px,7vw,96px)]">
				<div className="mx-auto grid max-w-[1360px] grid-cols-1 items-center gap-[clamp(40px,6vw,80px)] md:grid-cols-2">
					{/* LEFT: image */}
					<div className="h-[clamp(380px,48vw,560px)] overflow-hidden rounded-[26px] shadow-[0_32px_80px_rgba(30,62,162,0.12)]">
						<img loading="lazy"
							src={p.image.src}
							alt={p.image.alt}
							className="block h-full w-full object-cover"
						/>
					</div>

					{/* RIGHT: text */}
					<div>
						<Eyebrow className="mb-[18px]">{p.eyebrow}</Eyebrow>
						{p.title && (
							<h2 className="mb-[22px] font-heading text-[clamp(28px,3.2vw,44px)] leading-[1.15] font-normal tracking-[-0.02em] text-ink-900">
								{p.title}
							</h2>
						)}
						<p className="mb-6 text-[clamp(16px,1.5vw,19px)] leading-[1.82] text-[#3A3A52]">
							{p.lead}
						</p>
						{paragraphs(p.text).map((para, i) => (
							<p
								key={i}
								className="mb-6 text-[clamp(15px,1.3vw,17px)] leading-[1.85] text-ink-600"
							>
								{para}
							</p>
						))}
						<Link
							to={p.button.href as "/"}
							className="mb-8 inline-flex items-center gap-2 rounded-full bg-pink-500 px-7 py-3 text-[14.5px] font-bold text-white no-underline transition-all duration-200 ease-[cubic-bezier(.16,1,.3,1)] hover:-translate-y-0.5 hover:bg-pink-600 hover:shadow-[0_10px_28px_rgba(255,80,181,0.36)]"
						>
							{p.button.label} <ArrowRight size={15} />
						</Link>
					</div>
				</div>
			</section>

		</>
	);
}

export function PhotoStrip({ p }: { p: BlockProps<"photoStrip"> }) {
	return (
		<>
			{/* ═══ HORIZONTAL SCROLLING GALLERY (full-bleed) ═══ */}
			<section className="bg-ink-50 pb-[clamp(40px,5vw,64px)]">
				<div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent_0%,#000_5%,#000_95%,transparent_100%)]">
					<div className="flex w-max animate-[galleryScrollH_35s_linear_infinite] gap-4 px-10">
						{[...p.photos, ...p.photos].map((img, i) => (
							<img loading="lazy"
								key={i}
								src={img.src}
								alt={img.alt}
								className={`block h-[400px] shrink-0 rounded-[20px] object-cover ${img.wide ? "w-[560px]" : "w-[480px]"
									}`}
							/>
						))}
					</div>
				</div>
			</section>

		</>
	);
}

export function ServiceNotesSection({ p }: { p: BlockProps<"serviceNotes"> }) {
	const tabs = p.tabs.map((t) => ({
		label: t.label,
		lead: t.lead || undefined,
		cta: t.ctaLabel && t.ctaHref ? { label: t.ctaLabel, href: t.ctaHref } : undefined,
		groups: t.groups.map((g) => ({ icon: g.icon as IconName, title: g.title, items: g.items.split("\n").map((i) => i.trim()).filter(Boolean) })),
	}));
	return (
		<section className="bg-white px-6 pt-[clamp(52px,6vw,88px)]">
			<div className="mx-auto max-w-[1360px]">
				<ServiceNotes title={p.title} tabs={tabs} />
			</div>
		</section>
	);
}

export function Callout({ p }: { p: BlockProps<"callout"> }) {
	return (
		<>
			{/* ═══ CALLOUT ═══ */}
			<section className="px-6 pt-[clamp(36px,4vw,52px)]">
				<div className="mx-auto max-w-[1360px]">
					<div className="mb-2 flex items-start gap-4 rounded-[18px] border-[1.5px] border-ink-200 bg-[#FAFAFA] px-[26px] py-[22px]">
						<div className="mt-0.5 flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl bg-blue-50">
							<Sparkles size={18} className="text-blue-600" />
						</div>
						<div>
							<p className="mb-1 text-sm font-semibold text-ink-900">{p.title}</p>
							<p className="text-sm leading-[1.65] text-ink-600">
								<RichText md={p.text} linkClassName="font-semibold text-blue-600 no-underline hover:underline" />
							</p>
						</div>
					</div>
				</div>
			</section>

		</>
	);
}

export function QuoteSection({ p }: { p: BlockProps<"quoteSection"> }) {
	return (
		<>
			{/* ═══ CUSTOMIZATION + QUOTE FORM ═══ */}
			<section id="quote" className="px-6 py-[clamp(52px,6vw,88px)]">
				<div className="mx-auto grid max-w-[1360px] grid-cols-1 items-start gap-[clamp(40px,6vw,88px)] lg:grid-cols-[1fr_minmax(300px,440px)]">
					{/* LEFT */}
					<div>
						<Eyebrow className="mb-3.5">{p.eyebrow}</Eyebrow>
						<h2 className="mb-[22px] font-heading text-[clamp(28px,3.2vw,48px)] leading-[1.15] font-normal tracking-[-0.02em] text-ink-900">
							{p.title}
						</h2>
						{paragraphs(p.text).map((para, i, all) => (
							<p
								key={i}
								className={`text-base leading-[1.85] text-ink-600 ${i === all.length - 1 ? "mb-9" : "mb-5"
									}`}
							>
								{para}
							</p>
						))}
						<div className="flex flex-col gap-[18px]">
							{p.features.map((feature, fi) => {
								const FeatureIcon = icons[feature.icon as IconName] ?? Sparkles;
								return (
									<div key={fi} className="flex items-start gap-3.5">
										<div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pink-50">
											<FeatureIcon size={16} className="text-pink-500" />
										</div>
										<div>
											<p className="mb-[3px] text-sm font-semibold text-ink-800">
												{feature.title}
											</p>
											<p className="text-[13.5px] leading-[1.6] text-[#808098]">{feature.text}</p>
										</div>
									</div>
								);
							})}
						</div>
					</div>

					{/* RIGHT: Form */}
					<QuoteForm defaultService={p.formService} />
				</div>
			</section>

		</>
	);
}

export function Coverage({ p }: { p: BlockProps<"coverage"> }) {
	return (
		<>
			{/* ═══ COVERAGE AREA ═══ */}
			<section className="bg-blue-600 px-6 py-[clamp(52px,6vw,88px)]">
				<div className="mx-auto max-w-[1360px]">
					<div className="mb-3.5 text-[13px] font-bold tracking-[.1em] text-white/52 uppercase">
						{p.eyebrow}
					</div>
					<h2 className="mb-3 font-heading text-[clamp(26px,3vw,42px)] leading-[1.2] font-normal text-white">
						{p.title}
					</h2>
					<p className="mb-8 text-[15px] leading-[1.75] text-white/65">{p.text}</p>
					<div className="flex flex-wrap gap-2.5">
						{Object.values(locations).map((city) => (
							<Link
								key={city.slug}
								to="/locations/$slug" params={{ slug: city.slug }}
								className="rounded-full border border-white/20 bg-white/12 px-[18px] py-2 text-[13px] font-semibold text-white no-underline transition-colors hover:border-white/40 hover:bg-white/25"
							>
								{city.name}
							</Link>
						))}
					</div>
				</div>
			</section>

		</>
	);
}

export function ServiceFaq({ p, faqs }: { p: BlockProps<"serviceFaq">; faqs: SiteFaq[] }) {
	if (!faqs.length) return null;
	return (
		<>
			{/* ═══ FAQ ═══ */}
			<section id="faq" className="bg-pink-50 px-6 py-[clamp(52px,6vw,88px)]">
				<div className="mx-auto max-w-[1360px]">
					<div className="mb-11">
						<Eyebrow className="mb-3.5">{p.eyebrow}</Eyebrow>
						<h2 className="font-heading text-[clamp(26px,3vw,42px)] leading-[1.2] font-normal tracking-[-0.015em] text-ink-900">
							{p.title}
						</h2>
					</div>
					<FaqAccordion items={faqs} />
				</div>
			</section>
		</>
	);
}

