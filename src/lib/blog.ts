import type { Json } from "@/server/content";
// Blog data layer — posts viven en D1 (tabla `posts`, ver migrations/0001_posts.sql).
// Los iconos de categoría no son serializables, así que viven aquí como mapa.
import {
	Briefcase,
	Heart,
	Leaf,
	MapPin,
	Tag,
	Truck,
	type LucideIcon,
} from "lucide-react";


export type Post = {
	id: string;
	title: string;
	slug: string;
	kicker: string;
	category: string;
	accent: "pink" | "blue";
	excerpt: string;
	lead: string;
	content: string; // markdown
	cover_url: string | null;
	author: string;
	tags: string[];
	meta_title: string | null;
	meta_description: string | null;
	read_time_minutes: number | null;
	published: boolean;
	published_at: string | null;
	cover_alt: string;
	og_image: string;
	noindex: boolean;
	json_ld: { [k: string]: Json }[];
	created_at: string;
	updated_at: string;
};

export const CATEGORY_ICONS: Record<string, LucideIcon> = {
	"Cleaning Tips": Tag,
	"Eco-Friendly": Leaf,
	"Local Stories": MapPin,
	"Moving Tips": Truck,
	"Health & Home": Heart,
	Commercial: Briefcase,
};

export const CATEGORIES = Object.keys(CATEGORY_ICONS);

export function categoryIcon(category: string): LucideIcon {
	return CATEGORY_ICONS[category] ?? Tag;
}

// Portada en tamaño tarjeta: /blog-img la sirve reducida a 800px (ver su route.ts).
export function cardCover(url: string | null): string {
	if (!url) return "/img/aw1a0547.jpg";
	return url.startsWith("/blog-img/") ? `${url}?w=800` : url;
}

export function formatDate(iso: string | null): string {
	if (!iso) return "";
	// Zona fija (la del negocio): sin ella el servidor (UTC) y el navegador pintan días
	// distintos y React descarta el HTML del SSR (hydration mismatch).
	return new Date(iso).toLocaleDateString("en-US", {
		year: "numeric",
		month: "long",
		day: "numeric",
		timeZone: "America/Los_Angeles",
	});
}

// --- D1 -------------------------------------------------------------------
// SQLite no tiene arrays ni boolean: tags es JSON en TEXT, published es 0/1.

type Row = Omit<Post, "tags" | "published" | "noindex" | "json_ld"> & { tags: string; published: number; noindex: number; json_ld: string };

function toPost(row: Row): Post {
	return {
		...row,
		tags: JSON.parse(row.tags || "[]") as string[],
		published: row.published === 1,
		noindex: row.noindex === 1,
		json_ld: JSON.parse(row.json_ld || "[]") as Post["json_ld"],
	};
}

// Publicado y con fecha ya cumplida (published + fecha futura = programado). Se evalúa en
// SQL en cada consulta: una constante JS con la hora quedaría congelada en el isolate.
const LIVE = "published = 1 AND (published_at IS NULL OR published_at <= strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))";

export async function getPublishedPosts(env: CloudflareEnv, limit?: number): Promise<Post[]> {
	const { results } = await env.DB.prepare(
		`SELECT * FROM posts WHERE ${LIVE} ORDER BY published_at DESC${limit ? " LIMIT ?" : ""}`,
	)
		.bind(...(limit ? [limit] : []))
		.all<Row>();
	return results.map(toPost);
}

export async function getPublishedPost(env: CloudflareEnv, slug: string): Promise<Post | null> {
	const row = await env.DB.prepare(`SELECT * FROM posts WHERE ${LIVE} AND slug = ?`)
		.bind(slug)
		.first<Row>();
	return row ? toPost(row) : null;
}


