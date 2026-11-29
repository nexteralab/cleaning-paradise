import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, CalendarCheck, CheckCircle, Clock, Gift, Mail, MapPin, Phone } from "lucide-react";
import CountUp from "@/components/CountUp";
import { GoogleG } from "@/components/ReviewCard";
import Reveal from "@/components/Reveal";
import ReviewsTrack from "@/components/ReviewsTrack";
import { RichText } from "@/components/RichText";
import ContactForm from "@/features/contact/ContactForm";
import type { BlockProps } from "@/lib/page-blocks";
import { BlockIcon } from "./icon";
import { paragraphs, Rich } from "./rich";

// About y Contact como bloques del constructor (mismo diseño que antes).

/** Enlace del CMS: ruta del sitio → router; https/tel/mailto/#ancla → <a>. */
export function SiteLink({ href, className, children }: { href: string; className: string; children: React.ReactNode }) {
	if (href.startsWith("/") && !href.startsWith("//")) {
		const [to, hash] = href.split("#");
		return (
			<Link to={to as "/"} hash={hash} className={className}>
				{children}
			</Link>
		);
	}
	const ext = /^https?:\/\//.test(href);
	return (
		<a href={href} className={className} {...(ext ? { target: "_blank", rel: "noopener" } : {})}>
			{children}
		</a>
	);
}

const lines = (t: string) => t.split("\n").map((l) => l.trim()).filter(Boolean);

function Kicker({ children }: { children: React.ReactNode }) {
	return <div className="text-[13px] font-bold text-pink-500 uppercase tracking-[.12em] mb-5">{children}</div>;
}

export function AboutHero({ p }: { p: BlockProps<"aboutHero"> }) {
	return (
		<section className="px-10 pt-[120px] pb-20 bg-white">
			<div className="max-w-[1360px] mx-auto">
				<div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center mb-14">
					<Reveal>
						<div className="text-[13px] font-bold text-pink-500 uppercase tracking-[.12em] mb-[22px]">{p.eyebrow}</div>
						<h1 className="font-heading text-[clamp(48px,6vw,84px)] font-normal leading-[1.08] text-ink-900 tracking-[-0.025em] mb-7">{p.title}</h1>
						<p className="text-[18px] text-ink-600 leading-[1.8]">{p.text}</p>
					</Reveal>
					<Reveal delay={120} className="rounded-3xl overflow-hidden h-[520px]">
						<img src={p.image.src} alt={p.image.alt} className="w-full h-full object-cover block" />
					</Reveal>
				</div>
				{p.stats.length > 0 && (
					<div className="border-t border-ink-200 pt-10 grid grid-cols-2 md:grid-cols-4 gap-8">
						{p.stats.map((s, i) => (
							<Reveal key={i} delay={i * 80}>
								<div className="font-heading text-[52px] font-normal text-ink-900 leading-none tracking-[-0.02em]">
									<CountUp value={s.value} />
								</div>
								<div className="text-[13px] font-semibold text-[#808098] mt-1.5">{s.label}</div>
							</Reveal>
						))}
					</div>
				)}
			</div>
		</section>
	);
}

export function AboutStory({ p }: { p: BlockProps<"aboutStory"> }) {
	return (
		<section id="story" className="px-10 py-24 bg-white border-t border-ink-200">
			<div className="max-w-[1360px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-24 items-center">
				<Reveal className="relative">
					<div className="rounded-[20px] overflow-hidden aspect-[4/5]">
						<img loading="lazy" src={p.image.src} alt={p.image.alt} className="w-full h-full object-cover block" />
					</div>
					{p.badgeValue && (
						<div className="absolute -bottom-5 -right-5 bg-ink-900 rounded-2xl px-6 py-[18px]">
							<div className="font-heading text-4xl font-normal text-white leading-none">{p.badgeValue}</div>
							<div className="text-[11px] font-semibold text-ink-400 mt-[3px] uppercase tracking-[.07em]">{p.badgeLabel}</div>
						</div>
					)}
				</Reveal>
				<Reveal delay={120}>
					<Kicker>{p.eyebrow}</Kicker>
					<h2 className="font-heading text-[clamp(36px,4vw,56px)] font-normal text-ink-900 tracking-[-0.02em] leading-[1.15] mb-8">{p.title}</h2>
					<div className="flex flex-col gap-5">
						{paragraphs(p.text).map((t, i) => (
							<p key={i} className="text-base text-[#5A5A6E] leading-[1.85]">{t}</p>
						))}
					</div>
					{p.signName && (
						<div className="mt-9 flex items-center gap-4">
							<img loading="lazy" src="/img/logo-96.png" alt="Cleaning Paradise" className="w-[46px] h-[46px] rounded-full" />
							<div>
								<div className="font-bold text-[15px] text-ink-900">{p.signName}</div>
								<div className="text-[13px] text-[#909098]">{p.signText}</div>
							</div>
						</div>
					)}
				</Reveal>
			</div>
		</section>
	);
}

/** Bordes del listado en 3 columnas: línea entre columnas y entre filas (no después de la última). */
function valueClass(i: number, n: number) {
	const col = ["md:pr-10 md:border-r", "md:px-10 md:border-r", "md:pl-10"][i % 3];
	if (i === n - 1) return `pt-10 ${col}`;
	const lastRow = i >= n - (n % 3 || 3);
	return `py-10 border-b border-ink-200 ${lastRow ? "md:border-b-0 md:pb-0 " : ""}${col}`;
}

export function AboutValues({ p }: { p: BlockProps<"aboutValues"> }) {
	return (
		<section className="px-10 py-24 bg-white border-t border-ink-200">
			<div className="max-w-[1360px] mx-auto">
				<Reveal className="mb-16">
					<Kicker>{p.eyebrow}</Kicker>
					<h2 className="font-heading text-[clamp(40px,5vw,68px)] font-normal text-ink-900 tracking-[-0.025em] leading-[1.08] max-w-[700px]">{p.title}</h2>
				</Reveal>
				<div className="grid grid-cols-1 md:grid-cols-3 gap-0">
					{p.cards.map((v, i) => (
						<Reveal key={i} delay={(i % 3) * 90} className={valueClass(i, p.cards.length)}>
							<div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-5 ${v.color === "pink" ? "bg-pink-50" : "bg-blue-50"}`}>
								<BlockIcon name={v.icon} size={22} className={v.color === "pink" ? "text-pink-500" : "text-blue-600"} />
							</div>
							<h3 className="font-heading text-[26px] font-normal text-ink-900 mb-3 leading-[1.2]">{v.title}</h3>
							<p className="text-[15.5px] text-ink-600 leading-[1.8]">{v.text}</p>
						</Reveal>
					))}
				</div>
			</div>
		</section>
	);
}

const STAGGER = ["", "mt-8", "md:-mt-8", ""];

export function AboutTeam({ p }: { p: BlockProps<"aboutTeam"> }) {
	const paras = paragraphs(p.text);
	return (
		<section className="px-10 py-24 bg-white border-t border-ink-200">
			<div className="max-w-[1360px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-24 items-center">
				<Reveal>
					<Kicker>{p.eyebrow}</Kicker>
					<h2 className="font-heading text-[clamp(36px,4vw,54px)] font-normal text-ink-900 tracking-[-0.02em] leading-[1.12] mb-7">{p.title}</h2>
					{paras.map((t, i) => (
						<p key={i} className={`text-[17px] text-[#5A5A6E] leading-[1.85] ${i === paras.length - 1 ? "mb-9" : "mb-4"}`}>{t}</p>
					))}
					{lines(p.checklist).length > 0 && (
						<div className="flex flex-col gap-3.5 pt-8 border-t border-ink-200">
							{lines(p.checklist).map((item) => (
								<div key={item} className="flex items-center gap-3.5">
									<CheckCircle size={20} className="text-pink-500 shrink-0" />
									<span className="text-[15px] text-ink-800">{item}</span>
								</div>
							))}
						</div>
					)}
				</Reveal>
				<div className="grid grid-cols-2 gap-4">
					{p.photos.map((ph, i) => (
						<Reveal key={i} delay={i * 90} className={`rounded-[20px] overflow-hidden aspect-[3/4] ${STAGGER[i % 4]}`}>
							<img loading="lazy" src={ph.src} alt={ph.alt} className="w-full h-full object-cover block" />
						</Reveal>
					))}
				</div>
			</div>
		</section>
	);
}

export function ReviewsBand({ p }: { p: BlockProps<"reviewsBand"> }) {
	return (
		<section className="py-24 bg-white border-t border-ink-200">
			<div className="max-w-[1360px] mx-auto px-10">
				<Reveal className="mb-14 flex items-end justify-between gap-8 flex-wrap">
					<div>
						<Kicker>{p.eyebrow}</Kicker>
						<h2 className="font-heading text-[clamp(36px,4.5vw,60px)] font-normal text-ink-900 tracking-[-0.02em] leading-[1.08]">
							<Rich text={p.title} />
						</h2>
					</div>
					<SiteLink href={p.link.href} className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 no-underline whitespace-nowrap mb-2 hover:underline">
						{p.link.label} <ArrowUpRight size={15} />
					</SiteLink>
				</Reveal>
			</div>
			{/* Full-bleed: fuera del max-w para que el tren cruce toda la pantalla. */}
			<ReviewsTrack />
		</section>
	);
}

export function CtaSplit({ p }: { p: BlockProps<"ctaSplit"> }) {
	return (
		<section className="px-10 py-24 bg-white border-t border-ink-200">
			<Reveal className="max-w-[1360px] mx-auto flex items-center justify-between gap-12 flex-wrap">
				<div>
					<h2 className="font-heading text-[clamp(40px,5vw,66px)] font-normal text-ink-900 tracking-[-0.025em] leading-[1.08] mb-4">{p.title}</h2>
					<p className="text-[17px] text-ink-600 leading-[1.7] max-w-[480px]">{p.text}</p>
				</div>
				<div className="flex gap-3.5 flex-wrap shrink-0">
					<SiteLink
						href={p.button.href}
						className="bg-pink-500 text-white font-bold text-base px-[34px] py-4 rounded-full no-underline inline-flex items-center gap-[9px] transition-all duration-200 [transition-timing-function:var(--ease-out)] hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(255,80,181,0.34)]"
					>
						{p.button.label} <ArrowRight size={17} />
					</SiteLink>
					<SiteLink
						href={p.phone.href}
						className="bg-white text-ink-900 border-2 border-ink-200 font-semibold text-base px-8 py-3.5 rounded-full no-underline inline-flex items-center gap-[9px] transition-all duration-200 hover:border-ink-900"
					>
						<Phone size={17} />
						{p.phone.label}
					</SiteLink>
				</div>
			</Reveal>
		</section>
	);
}

export function ContactHero({ p }: { p: BlockProps<"contactHero"> }) {
	return (
		<section className="bg-pink-50 px-6 pt-[clamp(120px,11vw,150px)] pb-[clamp(36px,4vw,52px)]">
			<div className="mx-auto max-w-[1360px]">
				<div className="mb-5 inline-flex items-center gap-[7px] rounded-full bg-white px-[15px] py-[7px] text-[11px] font-bold tracking-[0.08em] text-pink-500 uppercase shadow-[0_4px_16px_rgba(255,80,181,0.14)]">
					<CalendarCheck size={13} />
					{p.badge}
				</div>
				<h1 className="mb-[18px] max-w-[820px] font-heading text-[clamp(38px,5.4vw,72px)] leading-[1.04] font-normal tracking-[-0.025em] text-ink-900">{p.title}</h1>
				<p className="max-w-[640px] text-[clamp(15px,1.4vw,18px)] leading-[1.75] text-ink-600">
					<RichText md={p.text} linkClassName="font-semibold text-pink-500 no-underline hover:underline" />
				</p>
			</div>
		</section>
	);
}

const socialClass = "flex h-[38px] w-[38px] items-center justify-center rounded-[11px] bg-ink-50 text-ink-600 transition-all duration-150 hover:bg-pink-500 hover:text-white";
function Socials() {
	return (
		<div className="mt-5 flex flex-wrap gap-2.5 border-t border-[#EEEEF4] pt-[18px]">
								<a href="https://www.facebook.com/cleaningparadisellc" target="_blank" rel="noopener" aria-label="Facebook" className={socialClass}>
									<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor">
										<path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z" />
									</svg>
								</a>
								<a href="https://www.instagram.com/cleaningparadisellc" target="_blank" rel="noopener" aria-label="Instagram" className={socialClass}>
									<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
										<rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
										<path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
										<line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
									</svg>
								</a>
								<a href="https://www.youtube.com/@cleaningparadisellc" target="_blank" rel="noopener" aria-label="YouTube" className={socialClass}>
									<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
										<path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.2 3.6-6.2 3.6z" />
									</svg>
								</a>
								<a href="https://www.tiktok.com/@cleaningparadisellc" target="_blank" rel="noopener" aria-label="TikTok" className={socialClass}>
									<svg xmlns="http://www.w3.org/2000/svg" height="22" viewBox="0 0 1024 1024" fill="currentColor" fillRule="evenodd"><path d="M365.014.667C408.68 0 452.011.333 495.342 0c2.667 51 21 102.999 58.33 138.998 37.332 37 89.997 54 141.328 59.666v134.332c-47.998-1.667-96.33-11.667-139.994-32.333-19-8.667-36.665-19.667-53.998-31-.333 97.332.334 194.665-.666 291.663-2.667 46.666-18 93-44.998 131.332-43.665 64-119.328 105.665-196.992 106.999-47.664 2.666-95.329-10.334-135.994-34.333C55.028 725.658 7.696 652.992.697 574.993c-.667-16.667-1-33.333-.334-49.666 6-63.333 37.332-123.999 85.997-165.332 55.33-47.999 132.66-70.999 204.99-57.332.667 49.333-1.332 98.665-1.332 147.998-33-10.667-71.664-7.667-100.663 12.333-20.999 13.667-36.998 34.666-45.331 58.333-7 17-5 35.666-4.667 53.666 8 54.666 60.664 100.665 116.662 95.665 37.332-.333 72.997-22 92.33-53.666 6.332-11 13.332-22.333 13.665-35.333 3.334-59.666 2-118.998 2.334-178.664.333-134.332-.334-268.33.666-402.328" transform="translate(165 112)" /></svg>
								</a>
							</div>
	);
}

const LABEL = "mb-0.5 text-[11px] font-semibold tracking-[0.05em] text-[#A0A0AE] uppercase";

export function ContactFormSection({ p }: { p: BlockProps<"contactForm"> }) {
	return (
		<section className="bg-white px-6 pt-[clamp(40px,5vw,72px)] pb-[clamp(56px,7vw,96px)]">
			<div className="mx-auto grid max-w-[1360px] grid-cols-1 items-start gap-[clamp(32px,4vw,56px)] lg:grid-cols-[1.55fr_1fr]">
				<ContactForm />
				<div className="flex flex-col gap-5 lg:sticky lg:top-[100px]">
					{p.showPromo && (
						<div className="rounded-[22px] bg-[linear-gradient(145deg,#FF50B5_0%,#D93A9E_100%)] px-7 py-[26px] text-white shadow-[0_16px_40px_rgba(255,80,181,0.28)]">
							<div className="mb-3.5 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-[5px] text-[10.5px] font-bold tracking-[0.07em] uppercase">
								<Gift size={12} />
								{p.promoBadge}
							</div>
							<div className="mb-2 font-heading text-[44px] leading-none">{p.promoTitle}</div>
							<p className="text-[13.5px] leading-[1.6] text-white/[0.92]">{p.promoText}</p>
						</div>
					)}

					<div className="rounded-[22px] border border-[#EAEAF2] bg-white px-7 py-[26px]">
						<h3 className="mb-[18px] text-[15px] font-semibold text-ink-900">{p.detailsTitle}</h3>
						<div className="flex flex-col gap-4">
							<div className="flex items-start gap-[13px]">
								<div className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[11px] bg-pink-50">
									<Phone size={17} className="text-pink-500" />
								</div>
								<div>
									<div className={LABEL}>Phone</div>
									<a href={p.phone.href} className="block text-sm font-semibold text-ink-900 no-underline hover:text-pink-500">
										{p.phone.label}
									</a>
								</div>
							</div>
							<a href={`mailto:${p.email}`} className="flex items-start gap-[13px] no-underline">
								<div className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[11px] bg-blue-50">
									<Mail size={17} className="text-blue-600" />
								</div>
								<div>
									<div className={LABEL}>Email</div>
									<div className="text-[13.5px] font-semibold break-all text-ink-900">{p.email}</div>
								</div>
							</a>
							<div className="flex items-start gap-[13px]">
								<div className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[11px] bg-pink-50">
									<Clock size={17} className="text-pink-500" />
								</div>
								<div>
									<div className={LABEL}>Hours</div>
									<div className="text-sm font-semibold text-ink-900">{p.hours}</div>
									<div className="text-[13px] text-[#808098]">{p.hoursTime}</div>
								</div>
							</div>
							<div className="flex items-start gap-[13px]">
								<div className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[11px] bg-blue-50">
									<MapPin size={17} className="text-blue-600" />
								</div>
								<div>
									<div className={LABEL}>Based in</div>
									<div className="text-sm font-semibold text-ink-900">{p.basedIn}</div>
									<div className="text-[13px] text-[#808098]">{p.area}</div>
								</div>
							</div>
						</div>
						<Socials />
					</div>

					<div className="rounded-[22px] bg-blue-50 px-[26px] py-[22px]">
						<div className="mb-1.5 flex items-center gap-2">
							<GoogleG size={18} />
							<span className="text-base leading-none font-bold text-ink-900">{p.rating}</span>
							<span className="text-sm leading-none tracking-[1px] text-[#FBBC05]" aria-label="5 stars">
								★★★★★
							</span>
						</div>
						<p className="text-[13px] leading-[1.55] text-ink-600">
							{p.reviewsText}{" "}
							<SiteLink href={p.reviewsLink.href} className="font-semibold text-[#1a73e8] no-underline hover:underline">
								{p.reviewsLink.label}
							</SiteLink>
						</p>
					</div>
				</div>
			</div>
		</section>
	);
}
