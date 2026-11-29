import { ArrowRight } from "lucide-react";
import CountUp from "@/components/CountUp";
import Reveal from "@/components/Reveal";
import { Rich } from "@/features/site/blocks/rich";
import type { BlockProps } from "@/lib/page-blocks";

// Secciones del home que vivían en la ruta. Ahora son bloques del constructor:
// el texto llega por props (CMS › Pages › Home › Edit page).

/* ============ TRUST ============ */

export function TrustSection({ p }: { p: BlockProps<"trustStats"> }) {
	return (
		<section className="pt-[70px] pb-16 bg-white">
			<div className="max-w-[1360px] mx-auto px-10 max-md:px-6">
				<Reveal className="text-center mb-[42px]">
					<p className="font-sans text-[30px] max-md:text-[24px] text-ink-800 tracking-[-0.01em] mx-auto">
						<Rich text={p.text} accent={(c, k) => <i key={k}>{c}</i>} />
					</p>
				</Reveal>
				<div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
					{p.stats.map((s, i) => (
						<Reveal key={i} delay={i * 90} className="text-center bg-white border border-ink-200 rounded-[22px] px-6 py-[34px]">
							<CountUp value={s.value} className={`block font-sans text-[58px] leading-none ${s.color === "blue" ? "text-blue-600" : "text-pink-500"}`} />
							<div className="text-sm font-semibold text-ink-600 mt-2.5">{s.label}</div>
						</Reveal>
					))}
					<Reveal delay={p.stats.length * 90} className="text-center bg-white border border-ink-200 rounded-[22px] px-6 py-[34px]">
						<div className="flex items-center justify-center gap-3">
							<svg viewBox="0 0 48 48" width="44" height="44" aria-label="Google" role="img">
								<path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
								<path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
								<path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
								<path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
							</svg>
							<span className="font-sans text-[58px] leading-none text-ink-900">{p.rating}</span>
						</div>
						<a
							href={p.reviewsUrl}
							target="_blank"
							rel="noopener"
							className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 no-underline hover:underline mt-2.5"
						>
							{p.reviewsLabel} <ArrowRight size={17} />
						</a>
					</Reveal>
				</div>
			</div>
		</section>
	);
}



/* ============ HOW IT WORKS ============ */

// Asterisco "dibujado a mano" de cada paso (por posición; el texto viene del CMS).
const STEP_ICONS: { rotate: number; paths: string[] }[] = [
	{
		rotate: -4,
		paths: [
			"M29 3 C32 13 27 21 31 29 C28 20 32 13 29 3",
			"M32 57 C28 47 33 39 29 31 C33 40 28 47 32 57",
			"M7 10 C16 18 19 22 30 30 C20 23 16 19 7 10",
			"M53 50 C44 42 41 38 30 30 C40 37 44 41 53 50",
			"M52 9 C42 18 39 21 30 30 C40 22 43 18 52 9",
			"M8 51 C17 42 22 39 30 30 C21 38 17 43 8 51",
			"M2 28 C13 30 19 29 30 30 C18 29 13 31 2 28",
			"M58 32 C47 29 41 31 30 30 C42 31 47 28 58 32",
		],
	},
	{
		rotate: 6,
		paths: [
			"M31 2 C28 12 33 20 30 29 C34 21 27 13 31 2",
			"M28 58 C31 48 26 40 30 31 C25 39 32 47 28 58",
			"M9 8 C18 17 20 21 30 30 C19 22 17 17 9 8",
			"M52 52 C42 44 40 40 30 30 C41 39 43 43 52 52",
			"M50 7 C41 17 38 20 30 30 C39 20 42 18 50 7",
			"M10 53 C19 43 23 40 30 30 C22 39 18 44 10 53",
			"M3 32 C14 28 20 31 30 30 C19 32 13 29 3 32",
			"M57 27 C46 32 40 28 30 30 C41 27 47 31 57 27",
		],
	},
	{
		rotate: 2,
		paths: [
			"M30 4 C33 15 28 19 31 30 C29 20 32 14 30 4",
			"M30 56 C27 45 32 41 29 30 C31 40 28 46 30 56",
			"M8 13 C17 20 22 24 30 30 C21 24 16 19 8 13",
			"M50 47 C41 40 38 36 30 30 C40 37 43 41 50 47",
			"M53 13 C43 20 40 24 30 30 C41 23 44 19 53 13",
			"M7 46 C16 39 21 37 30 30 C20 36 17 41 7 46",
			"M5 29 C15 31 20 28 30 30 C19 29 14 32 5 29",
			"M55 31 C45 28 41 32 30 30 C41 31 46 27 55 31",
		],
	},
];

export function HowItWorksSection({ p }: { p: BlockProps<"howItWorks"> }) {
	return (
		<section
			id="process"
			className="relative overflow-hidden bg-[#EEF2FF] py-[130px] [clip-path:polygon(0_9%,100%_0%,100%_91%,0%_100%)]"
		>
			<div className="relative z-[1] mx-auto max-w-[1400px] px-[clamp(20px,4vw,64px)]">
				<Reveal>
					<h2 className="font-heading text-[clamp(40px,4.5vw,60px)] font-normal leading-[1.12] tracking-[-0.025em] text-[#131320] mb-16">
						{p.title}
					</h2>
				</Reveal>
				<div className="grid grid-cols-[repeat(auto-fit,minmax(340px,1fr))] max-md:grid-cols-1 gap-11">
					{p.steps.map((s, i) => {
						const icon = STEP_ICONS[i % STEP_ICONS.length]!;
						return (
						<Reveal key={i} delay={i * 120}>
							<div className="group max-md:text-center">
								<div className="mb-[18px] inline-flex transition-transform duration-[350ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-y-1.5 group-hover:scale-[1.06]">
									<svg viewBox="0 0 60 60" width="40" height="40" style={{ transform: `rotate(${icon.rotate}deg)` }} aria-hidden>
										{icon.paths.map((d) => (
											<path key={d} d={d} fill="none" stroke="#1E3EA2" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
										))}
									</svg>
								</div>
								<div className="mb-2 font-sans text-xs font-bold uppercase tracking-[0.14em] text-[#606078]">{s.label}</div>
								<h3 className="mb-3.5 font-sans text-[22px] font-semibold leading-[1.35] text-[#131320]">{s.title}</h3>
								<p className="max-w-[320px] max-md:mx-auto text-[17px] leading-[1.85] text-[#606078]">{s.text}</p>
							</div>
						</Reveal>
						);
					})}
				</div>
			</div>
		</section>
	);
}


