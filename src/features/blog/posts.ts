import { createServerFn } from "@tanstack/react-start";
import { marked } from "marked";
import { env } from "@/lib/env";
import { getPublishedPost, getPublishedPosts, type Post } from "@/lib/blog";

// SOLO servidor. Lo que devuelven viaja serializado en el HTML, así que las
// tarjetas no llevan `content` y el markdown se convierte aquí (marked no llega al cliente).

const card = ({ slug, title, kicker, category, accent, excerpt, cover_url, published_at }: Post) => ({
	slug,
	title,
	kicker,
	category,
	accent,
	excerpt,
	cover_url,
	published_at,
});

export const getBlogCards = createServerFn({ method: "GET" }).handler(async () =>
	(await getPublishedPosts(env)).map(card),
);

export const getBlogPost = createServerFn({ method: "GET" })
	.inputValidator((slug: string) => slug)
	.handler(async ({ data: slug }) => {
		const post = await getPublishedPost(env, slug);
		if (!post) return null;
		const { content, ...rest } = post;
		const related = (await getPublishedPosts(env, 4)).filter((p) => p.slug !== slug).slice(0, 3).map(card);
		// ponytail: HTML sin sanitizar — el markdown solo lo escribe el equipo
		// autenticado en /admin. Si algún día hay autores externos, agregar DOMPurify.
		return { post: rest, html: await marked.parse(content), related };
	});
