import Reveal from "@/components/Reveal";
import ReviewCard from "@/components/ReviewCard";
import { useRouteContext } from "@tanstack/react-router";
import type { Review } from "@/lib/reviews";

/* Full-bleed marquee of review cards — track ×2, hover pausa.
   ponytail: pr en cada card (no gap/px en el track): así -50% calza exacto y el loop es invisible. */
export default function ReviewsTrack({ reviews: own }: { reviews?: Review[] }) {
	// Las propias (p. ej. de una ciudad) o las generales de CMS › Reviews (las carga el layout _site).
	const all = useRouteContext({ from: "/_site" }).cms.reviews;
	const reviews = own?.length ? own : all;
	if (!reviews.length) return null;
	// Con 1-2 reseñas el bucle repetiría la misma tarjeta: se muestran quietas y centradas.
	if (reviews.length < 3)
		return (
			<Reveal>
				<div className="mx-auto mb-[34px] flex max-w-[1360px] flex-wrap justify-center gap-[22px] px-10 pt-2 pb-6 max-md:px-6">
					{reviews.map((r, i) => (
						<div key={i} className="w-[min(700px,88vw)]">
							<ReviewCard review={r} />
						</div>
					))}
				</div>
			</Reveal>
		);
	return (
		<Reveal>
			<div className="group mb-[34px] w-full overflow-hidden pt-2 pb-6">
				<div className="flex w-max items-start animate-[galleryScrollH_70s_linear_infinite] group-hover:[animation-play-state:paused]">
					{[...reviews, ...reviews].map((r, i) => (
						<div
							key={i}
							aria-hidden={i >= reviews.length}
							className="w-[min(700px,88vw)] shrink-0 pr-[22px]"
						>
							<ReviewCard review={r} />
						</div>
					))}
				</div>
			</div>
		</Reveal>
	);
}
