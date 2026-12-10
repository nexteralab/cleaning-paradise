import { eq } from "drizzle-orm";
import { businessInput, DEFAULT_BUSINESS, type Business } from "@/lib/content";
import type { PageBlock } from "@/lib/page-blocks";
import { asc } from "drizzle-orm";
import { db, schema } from "./db";

// Lecturas públicas del CMS. SOLO servidor.
//
// ponytail: caché por isolate de 60 s. Una escritura limpia la caché del isolate que la
// hizo; los demás tardan hasta 60 s en ver el cambio. Si eso molesta: KV o Cache API.

const TTL = 60_000;

/** Valor JSON (los server functions solo devuelven tipos serializables). */
export type Json = string | number | boolean | null | Json[] | { [k: string]: Json };

export interface PageOverride {
	seoTitle: string;
	seoDescription: string;
	ogImage: string;
	noindex: boolean;
	jsonLd: { [k: string]: Json }[];
}
export interface SiteReview {
	name: string;
	initials: string;
	location: string;
	text: string;
}
export interface SiteFaq {
	q: string;
	/** Markdown simple: [texto](/ruta) y **negrita** (src/components/RichText.tsx). */
	a: string;
}
/** Lo de TODO el sitio (va en el contexto del layout _site, o sea en el HTML de cada página: liviano). */
export interface SiteCms {
	pages: Record<string, PageOverride>;
	business: Business;
	/** Publicadas, en orden. */
	reviews: SiteReview[];
}
/** Lo de UNA página (lo carga el loader de su ruta). */
export interface PageContent {
	/** Secciones guardadas; null = composición del diseño. */
	blocks: PageBlock[] | null;
	/** Preguntas publicadas de esta página, en orden. */
	faqs: SiteFaq[];
	/** Campos editados si es una página de ciudad (lo demás sale de locations-data.ts). */
	city: { [k: string]: Json } | null;
}
interface AllContent extends SiteCms {
	blocks: Record<string, PageBlock[]>;
	faqs: Record<string, SiteFaq[]>;
	cities: Record<string, { [k: string]: Json }>;
}

let site: { at: number; data: Promise<AllContent> } | undefined;
let redirectMap: { at: number; data: Promise<Map<string, { to: string; status: number }>> } | undefined;

async function loadSite(): Promise<AllContent> {
	const [rows, biz, reviewRows, faqRows, cityRows] = await Promise.all([
		db().select().from(schema.pages),
		db().query.settings.findFirst({ where: eq(schema.settings.key, "business") }),
		db().select().from(schema.reviews).where(eq(schema.reviews.published, true)).orderBy(asc(schema.reviews.sort), asc(schema.reviews.id)),
		db().select().from(schema.faqs).where(eq(schema.faqs.published, true)).orderBy(asc(schema.faqs.sort), asc(schema.faqs.id)),
		db().select().from(schema.cityContent),
	]);
	const parsed = businessInput.safeParse(biz?.value);
	const faqs: AllContent["faqs"] = {};
	for (const f of faqRows) (faqs[f.page] ??= []).push({ q: f.question, a: f.answer });
	return {
		blocks: Object.fromEntries(rows.filter((r) => r.blocks).map((r) => [r.path, r.blocks!])),
		reviews: reviewRows.map(({ name, initials, location, text }) => ({ name, initials, location, text })),
		faqs,
		cities: Object.fromEntries(cityRows.map((c) => [c.slug, c.data as { [k: string]: Json }])),
		pages: Object.fromEntries(rows.map(({ path, seoTitle, seoDescription, ogImage, noindex, jsonLd }) => [path, { seoTitle, seoDescription, ogImage, noindex, jsonLd: jsonLd as PageOverride["jsonLd"] }])),
		business: parsed.success ? parsed.data : DEFAULT_BUSINESS,
	};
}

function getAll(): Promise<AllContent> {
	if (!site || Date.now() - site.at > TTL) {
		const data = loadSite();
		site = { at: Date.now(), data };
		data.catch(() => (site = undefined)); // un error no queda cacheado
	}
	return site.data;
}

/** SEO por página, negocio y reviews: lo que usa todo el sitio. */
export async function getSiteCms(): Promise<SiteCms> {
	const { pages, business, reviews } = await getAll();
	return { pages, business, reviews };
}

/** Bloques, preguntas y ciudad de UNA página. */
export async function getPageContent(path: string): Promise<PageContent> {
	const all = await getAll();
	const slug = path.startsWith("/locations/") ? path.slice("/locations/".length) : null;
	return { blocks: all.blocks[path] ?? null, faqs: all.faqs[path] ?? [], city: slug ? (all.cities[slug] ?? null) : null };
}

/** Ediciones de todas las ciudades (las tarjetas de /locations). */
export async function getCityOverrides() {
	return (await getAll()).cities;
}

/** Redirect del CMS para una ruta (sin slash final), o null. */
export async function findRedirect(path: string) {
	if (!redirectMap || Date.now() - redirectMap.at > TTL) {
		const data = db()
			.select()
			.from(schema.redirects)
			.then((rows) => new Map(rows.map((r) => [r.fromPath.replace(/\/$/, "") || "/", { to: r.toPath, status: r.status }])));
		redirectMap = { at: Date.now(), data };
		data.catch(() => (redirectMap = undefined));
	}
	return (await redirectMap.data).get(path.replace(/\/$/, "") || "/") ?? null;
}

export function clearContentCache() {
	site = undefined;
	redirectMap = undefined;
}

// ---------- Versión del caché de HTML (src/server.ts) ----------
// El HTML público se guarda en el caché del edge con la versión en la clave. Cualquier
// escritura del CMS la sube → todas las páginas se vuelven a renderizar, en todos los
// data centers. ponytail: memo de 30 s por isolate = un cambio tarda hasta 30 s en verse.
const HTML_VERSION_KEY = "html_cache_version";
let htmlVersion: { at: number; data: Promise<string> } | undefined;

export function htmlCacheVersion(): Promise<string> {
	if (!htmlVersion || Date.now() - htmlVersion.at > 30_000) {
		const data = db()
			.query.settings.findFirst({ where: eq(schema.settings.key, HTML_VERSION_KEY) })
			.then((r) => String(r?.value ?? 0));
		htmlVersion = { at: Date.now(), data };
		data.catch(() => (htmlVersion = undefined));
	}
	return htmlVersion.data;
}

export async function bumpHtmlCacheVersion() {
	const value = Date.now();
	await db()
		.insert(schema.settings)
		.values({ key: HTML_VERSION_KEY, value })
		.onConflictDoUpdate({ target: schema.settings.key, set: { value } });
	htmlVersion = undefined;
}
