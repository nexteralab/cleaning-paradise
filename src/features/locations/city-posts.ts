import { createServerFn } from "@tanstack/react-start";
import { env } from "@/lib/env";
import { getPublishedPosts } from "@/lib/blog";
import { locations } from "./locations-data";

// SOLO servidor. Rota los posts por ciudad para que las 9 páginas no muestren las
// mismas 3 tarjetas. Devuelve solo lo que pinta la tarjeta: el loader data viaja
// serializado en el HTML y `content` (markdown completo) lo inflaría.
export const getCityPosts = createServerFn({ method: "GET" })
	.inputValidator((slug: string) => slug)
	.handler(async ({ data: slug }) => {
		const all = await getPublishedPosts(env, 12);
		const start = (Object.keys(locations).indexOf(slug) * 3) % Math.max(all.length, 1);
		return [...all.slice(start), ...all.slice(0, start)]
			.slice(0, 3)
			.map(({ slug, title, kicker, category, accent, cover_url, published_at }) => ({
				slug,
				title,
				kicker,
				category,
				accent,
				cover_url,
				published_at,
			}));
	});
