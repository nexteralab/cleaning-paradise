import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/Reveal";
import { RichText } from "@/components/RichText";
import type { BlockProps } from "@/lib/page-blocks";
import { BlockIcon } from "./icon";
import { paragraphs, Rich } from "./rich";

// Componentes genéricos del constructor, con el lenguaje visual del sitio.

const pinkAccent = (c: React.ReactNode, k: number) => (
	<span key={k} className="text-pink-500">
		{c}
	</span>
);
const isInternal = (href: string) => href.startsWith("/") && !href.startsWith("//");

export function CtaButton({ href, label, variant = "pink" }: { href: string; label: string; variant?: "pink" | "white" }) {
	const cls =
		variant === "white"
			? "bg-white text-pink-600 hover:shadow-[0_10px_30px_rgba(0,0,0,0.2)]"
			: "bg-pink-500 text-white shadow-[0_10px_28px_rgba(255,80,181,0.32)] hover:bg-pink-600";
	const inner = (
		<>
			{label} <ArrowRight size={16} />
		</>
	);
	const className = `inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-sans text-[15px] font-semibold no-underline transition-all duration-200 ${cls}`;
	return isInternal(href) ? (
		<Link to={href as "/"} className={className}>
			{inner}
		</Link>
	) : (
		<a href={href} className={className}>
			{inner}
		</a>
	);
}

const Eyebrow = ({ children }: { children: React.ReactNode }) =>
	children ? <div className="mb-3.5 text-[13px] font-bold tracking-[0.1em] text-pink-500 uppercase">{children}</div> : null;

const H2 = ({ text, className = "" }: { text: string; className?: string }) => (
	<h2 className={`font-heading text-[clamp(34px,4vw,54px)] leading-[1.12] font-normal tracking-[-0.02em] ${className}`}>
		<Rich text={text} accent={pinkAccent} />
	</h2>
);

export function CtaBand({ p }: { p: BlockProps<"ctaBand"> }) {
	const bg = { pink: "bg-[linear-gradient(135deg,#FF50B5_0%,#E0389C_100%)] text-white", dark: "bg-ink-900 text-white", light: "bg-pink-50 text-ink-900" }[p.style];
	return (
		<section className="px-6 py-16 md:px-10">
			<Reveal className={`mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-8 rounded-[30px] px-[clamp(28px,5vw,64px)] py-[clamp(36px,5vw,60px)] ${bg}`}>
				<div className="max-w-[720px]">
					<h2 className="font-heading text-[clamp(30px,3.6vw,48px)] leading-[1.15] font-normal tracking-[-0.02em]">
						<Rich text={p.title} accent={(c, k) => <i key={k}>{c}</i>} />
					</h2>
					{p.text && <p className={`mt-3 text-[17px] leading-[1.7] ${p.style === "light" ? "text-ink-600" : "text-white/85"}`}>{p.text}</p>}
				</div>
				<CtaButton href={p.button.href} label={p.button.label} variant={p.style === "pink" ? "white" : "pink"} />
			</Reveal>
		</section>
	);
}

export function TextImage({ p }: { p: BlockProps<"textImage"> }) {
	return (
		<section className="bg-white px-6 py-24 md:px-10">
			<div className={`mx-auto grid max-w-[1360px] items-center gap-[clamp(32px,5vw,80px)] lg:grid-cols-2`}>
				<Reveal className={p.imageSide === "left" ? "lg:order-2" : ""}>
					<Eyebrow>{p.eyebrow}</Eyebrow>
					<H2 text={p.title} className="mb-6 text-ink-900" />
					<div className="space-y-4 text-[17px] leading-[1.85] text-ink-600">
						{paragraphs(p.text).map((t, i) => (
							<p key={i}>
								<RichText md={t} linkClassName="font-semibold text-pink-500 no-underline hover:underline" />
							</p>
						))}
					</div>
					{p.showButton && (
						<div className="mt-8">
							<CtaButton href={p.button.href} label={p.button.label} />
						</div>
					)}
				</Reveal>
				<Reveal delay={120} className={p.imageSide === "left" ? "lg:order-1" : ""}>
					<img loading="lazy" src={p.image.src} alt={p.image.alt} className="aspect-[4/3] w-full rounded-[26px] object-cover shadow-[0_26px_60px_rgba(30,62,162,0.12)]" />
				</Reveal>
			</div>
		</section>
	);
}

export function FeatureGrid({ p }: { p: BlockProps<"featureGrid"> }) {
	return (
		<section className="bg-white px-6 py-24 md:px-10">
			<div className="mx-auto max-w-[1360px]">
				<Reveal className="mx-auto mb-14 max-w-[760px] text-center">
					<Eyebrow>{p.eyebrow}</Eyebrow>
					<H2 text={p.title} className="text-ink-900" />
					{p.intro && <p className="mt-5 text-[17px] leading-[1.8] text-ink-600">{p.intro}</p>}
				</Reveal>
				<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
					{p.cards.map((c, i) => (
						<Reveal key={i} delay={(i % 3) * 90} className="rounded-[22px] border border-ink-200 bg-white p-8 transition-shadow hover:shadow-[0_20px_50px_rgba(30,62,162,0.08)]">
							<div className="mb-5 flex size-[50px] items-center justify-center rounded-[15px] bg-pink-50 text-pink-500">
								<BlockIcon name={c.icon} size={24} />
							</div>
							<h3 className="mb-2.5 font-sans text-xl font-semibold tracking-[-0.01em] text-ink-900">{c.title}</h3>
							<p className="text-[15.5px] leading-[1.8] text-ink-600">{c.text}</p>
						</Reveal>
					))}
				</div>
			</div>
		</section>
	);
}

export function StatsBand({ p }: { p: BlockProps<"statsBand"> }) {
	return (
		<section className="px-6 py-16 md:px-10">
			<Reveal className="mx-auto max-w-[1360px] rounded-[30px] bg-[#131320] px-[clamp(24px,5vw,64px)] py-[clamp(40px,6vw,72px)] text-center text-white">
				<h2 className="mb-10 font-heading text-[clamp(30px,3.6vw,48px)] leading-[1.15] font-normal tracking-[-0.02em]">
					<Rich text={p.title} accent={(c, k) => <i key={k}>{c}</i>} />
				</h2>
				<div className={`grid gap-4 sm:grid-cols-2 ${({ 3: "lg:grid-cols-3", 4: "lg:grid-cols-4" } as Record<number, string>)[p.stats.length] ?? ""}`}>
					{p.stats.map((s, i) => (
						<div key={i} className="rounded-[20px] border border-white/10 bg-white/5 px-6 py-7">
							<div className="font-sans text-[46px] leading-none font-semibold">{s.value}</div>
							<div className="mt-2 text-sm text-white/70">{s.label}</div>
						</div>
					))}
				</div>
			</Reveal>
		</section>
	);
}

export function Gallery({ p }: { p: BlockProps<"gallery"> }) {
	return (
		<section className="bg-white px-6 py-20 md:px-10">
			<div className="mx-auto max-w-[1360px]">
				{p.title && (
					<Reveal>
						<h2 className="mb-10 font-heading text-[clamp(34px,4vw,54px)] leading-[1.12] font-normal tracking-[-0.02em] text-ink-900">{p.title}</h2>
					</Reveal>
				)}
				<div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
					{p.photos.map((ph, i) => (
						<Reveal key={i} delay={(i % 3) * 80} className="overflow-hidden rounded-[22px]">
							<img loading="lazy" src={ph.src} alt={ph.alt} className="aspect-[4/3] w-full object-cover transition-transform duration-500 hover:scale-[1.03]" />
						</Reveal>
					))}
				</div>
			</div>
		</section>
	);
}

export function TextBlock({ p }: { p: BlockProps<"textBlock"> }) {
	return (
		<section className="bg-white px-6 py-20 md:px-10">
			<Reveal className="mx-auto max-w-[780px] text-center">
				<H2 text={p.title} className="mb-6 text-ink-900" />
				<div className="space-y-4 text-[17px] leading-[1.85] text-ink-600">
					{paragraphs(p.text).map((t, i) => (
						<p key={i}>
							<RichText md={t} linkClassName="font-semibold text-pink-500 no-underline hover:underline" />
						</p>
					))}
				</div>
			</Reveal>
		</section>
	);
}
