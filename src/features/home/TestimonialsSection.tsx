import { Link } from "@tanstack/react-router";
import { ArrowRight, Star } from "lucide-react";
import Reveal from "@/components/Reveal";
import ReviewsTrack from "@/components/ReviewsTrack";
import { testimonials } from "@/lib/page-blocks/home";
import type { BlockProps } from "@/lib/page-blocks";

// Fuera de routes/index.tsx: lo comparte el home con /cleaning-services-in-wa/$slug,
// y un archivo de ruta solo debe exportar `Route` (code splitting de TanStack).

/* ============ TESTIMONIALS (Google) ============ */

/** Bloque "Customer reviews carousel". Sin `p` (páginas que aún no son del constructor) usa los textos de siempre. */
export function TestimonialsSection({ p = testimonials.defaults }: { p?: BlockProps<"testimonials"> }) {
	return (
		<section className="py-24 bg-white border-t border-ink-200">
			<div className="max-w-[1360px] mx-auto px-10 max-md:px-6">
				<Reveal className="text-center mb-12">
					<div className="text-[13px] font-bold text-pink-500 uppercase tracking-[0.1em] mb-[13px]">{p.eyebrow}</div>
					<h2 className="font-heading text-[clamp(40px,4.5vw,60px)] font-normal text-ink-900 tracking-[-0.02em] mb-4">
						{p.title}
					</h2>
					<div className="inline-flex items-center gap-[9px] bg-white border border-pink-100 rounded-full px-[18px] py-2">
						<Star size={16} className="text-pink-500 fill-pink-500" />
						<span className="text-sm font-semibold text-ink-800">{p.badge}</span>
					</div>
				</Reveal>
			</div>
			{/* Full-bleed: fuera del max-w para que el tren cruce toda la pantalla. */}
			<ReviewsTrack />
			<div className="max-w-[1360px] mx-auto px-10 max-md:px-6">
				<div className="text-center">
					<Link
						to={p.button.href as "/"}
						className="inline-flex items-center gap-2 bg-pink-500 text-white font-sans font-semibold text-base px-[34px] py-4 rounded-full no-underline shadow-[0_10px_28px_rgba(255,80,181,0.32)] transition-all duration-200 ease-[var(--ease-out)] hover:bg-pink-600 hover:shadow-[0_14px_36px_rgba(255,80,181,0.42)] mb-[18px]"
					>
						{p.button.label} <ArrowRight size={17} />
					</Link>
					<br />
					<a
						href={p.reviewsLink.href}
						target="_blank"
						rel="noopener"
						className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 no-underline hover:underline"
					>
						{p.reviewsLink.label}{" "}
						<svg
							xmlns="http://www.w3.org/2000/svg"
							width="15"
							height="15"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
							aria-hidden="true"
						>
							<path d="M7 7h10v10" />
							<path d="M7 17 17 7" />
						</svg>
					</a>
				</div>
			</div>
		</section>
	);
}

