import { and, asc, desc, eq, like, ne, or } from "drizzle-orm";
import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { z } from "zod";
import { can } from "@/admin/lib/permissions";
import { notificationsInput, businessInput, cityInput, CITY_FIELDS, DEFAULT_BUSINESS, faqInput, pageSeo, parseJsonLd, postInput, redirectInput, reorderInput, reviewInput, sitePath, type CityInput } from "@/lib/content";
import { locations } from "@/features/locations/locations-data";
import { BLOCKS, isBuilderPage, pageBlocksInput, requiredFixedBlocks } from "@/lib/page-blocks";
import { env } from "@/lib/env";
import { leadRecipients } from "@/lib/email";
import { sendEmail } from "@/lib/email/send";
import { sitePages } from "@/lib/site-pages";
import { bumpHtmlCacheVersion, clearContentCache } from "./content";
import { db, schema } from "./db";
import { body, need, type AdminVars } from "./http";

// /api/admin/content/* — todo lo editable del sitio. SOLO servidor.
// Permisos: content.view para leer, content.edit para escribir, content.publish para
// publicar, seo.technical para noindex, JSON-LD y redirects (src/admin/lib/permissions.ts).

const { pages, redirects, media, contentRevisions, settings, posts, reviews, faqs, cityContent } = schema;
type Entity = (typeof schema.CONTENT_ENTITIES)[number];
type C = { var: AdminVars["Variables"] };

const view = need({ content: ["view"] });
const edit = need({ content: ["edit"] });
const technical = need({ seo: ["technical"] });
const isTechnical = (c: C) => can(c.var.role, { seo: ["technical"] });

/** Registro de actividad + versión restaurable: la fila completa después del cambio. */
const audit = (entity: Entity, entityId: string | number, action: "create" | "update" | "delete" | "restore", data: unknown, actor: string) =>
	db().insert(contentRevisions).values({ entity, entityId: String(entityId), action, data: data ?? null, actor });

const stamp = (actor: string) => ({ updatedAt: new Date().toISOString(), updatedBy: actor });

export const adminContent = new Hono<AdminVars>();

// Cualquier escritura que salió bien invalida el HTML cacheado del sitio (src/server.ts).
adminContent.use(async (c, next) => {
	await next();
	if (c.req.method !== "GET" && c.res.ok) await bumpHtmlCacheVersion().catch((e) => console.error("html cache bump", e));
});

// ---------- Pages & SEO ----------
// Todas las URLs del registro (src/lib/site-pages.ts) con lo editado encima. Una página
// sin fila sale con los campos vacíos = "usa los del código".
adminContent.get("/pages", view, async (c) => {
	const rows = new Map((await db().select().from(pages)).map((r) => [r.path, r]));
	return c.json(
		sitePages().map((p) => {
			const r = rows.get(p.path);
			return {
				...p,
				seoTitle: r?.seoTitle ?? "",
				seoDescription: r?.seoDescription ?? "",
				ogImage: r?.ogImage ?? "",
				noindex: r?.noindex ?? false,
				jsonLd: r?.jsonLd ?? [],
				blocks: r?.blocks ?? null,
				builder: isBuilderPage(p.path),
				updatedAt: r?.updatedAt ?? null,
				updatedBy: r?.updatedBy ?? null,
			};
		}),
	);
});

// La ruta va en ?path= porque tiene barras.
adminContent.put("/pages", edit, async (c) => {
	const path = sitePath.parse(c.req.query("path") ?? "");
	if (!sitePages().some((p) => p.path === path)) throw new HTTPException(404, { message: "Unknown page" });
	const { jsonLd: jsonLdText, ...seo } = await body(c, pageSeo);
	const before = await db().query.pages.findFirst({ where: eq(pages.path, path) });
	const parsed = parseJsonLd(jsonLdText);
	const data = { ...seo, jsonLd: parsed.ok ? parsed.value : [] };
	// Sin permiso técnico, noindex y JSON-LD quedan como estaban (aunque el cliente mande otra cosa).
	if (!isTechnical(c)) {
		data.noindex = before?.noindex ?? false;
		data.jsonLd = before?.jsonLd ?? [];
	}
	const [row] = await db()
		.insert(pages)
		.values({ path, ...data, ...stamp(c.var.actor) })
		.onConflictDoUpdate({ target: pages.path, set: { ...data, ...stamp(c.var.actor) } })
		.returning();
	await audit("page", path, before ? "update" : "create", row, c.var.actor);
	clearContentCache();
	return c.json(row);
});

// Secciones de una página del constructor (CMS › Pages › Edit page). Guardar = publicar.
adminContent.put("/pages/blocks", edit, async (c) => {
	const path = sitePath.parse(c.req.query("path") ?? "");
	if (!isBuilderPage(path)) throw new HTTPException(404, { message: "This page isn't built with sections" });
	const { blocks } = await body(c, pageBlocksInput);
	// Los textos legales fijos (SMS aprobado por Twilio) no se pueden quitar ni ocultar.
	for (const t of requiredFixedBlocks(path))
		if (!blocks.some((b) => b.type === t && !b.hidden)) throw new HTTPException(400, { message: `“${BLOCKS[t].label}” is required on this page and can't be removed or hidden.` });
	const before = await db().query.pages.findFirst({ where: eq(pages.path, path) });
	const [row] = await db()
		.insert(pages)
		.values({ path, blocks, ...stamp(c.var.actor) })
		.onConflictDoUpdate({ target: pages.path, set: { blocks, ...stamp(c.var.actor) } })
		.returning();
	await audit("page", path, before ? "update" : "create", row, c.var.actor);
	clearContentCache();
	return c.json(row);
});

// ---------- Redirects ----------
adminContent.get("/redirects", view, async (c) => c.json(await db().select().from(redirects).orderBy(desc(redirects.id))));

async function saveRedirect(c: C & { req: { json: () => Promise<unknown> } }, id?: number) {
	const data = await body(c, redirectInput);
	data.fromPath = data.fromPath.replace(/\/$/, "") || "/";
	if (data.toPath === data.fromPath) throw new HTTPException(400, { message: "A page can't redirect to itself" });
	const clash = await db().query.redirects.findFirst({ where: and(eq(redirects.fromPath, data.fromPath), id ? ne(redirects.id, id) : undefined) });
	if (clash) throw new HTTPException(409, { message: `${data.fromPath} already redirects to ${clash.toPath}` });
	const [row] = id
		? await db().update(redirects).set({ ...data, ...stamp(c.var.actor) }).where(eq(redirects.id, id)).returning()
		: await db().insert(redirects).values({ ...data, ...stamp(c.var.actor) }).returning();
	if (!row) throw new HTTPException(404, { message: "Redirect not found" });
	await audit("redirect", row.id, id ? "update" : "create", row, c.var.actor);
	clearContentCache();
	return row;
}
adminContent.post("/redirects", technical, async (c) => c.json(await saveRedirect(c), 201));
adminContent.put("/redirects/:id", technical, async (c) => c.json(await saveRedirect(c, Number(c.req.param("id")))));
adminContent.delete("/redirects/:id", technical, async (c) => {
	const id = Number(c.req.param("id"));
	await db().delete(redirects).where(eq(redirects.id, id));
	await audit("redirect", id, "delete", null, c.var.actor);
	clearContentCache();
	return c.json({ ok: true });
});

/** El slug de algo publicado cambió: 301 de la URL vieja a la nueva, sin cadenas (A→B→C pasa a A→C, B→C). */
async function slugMoved(from: string, to: string, actor: string) {
	await db().update(redirects).set({ toPath: to, ...stamp(actor) }).where(eq(redirects.toPath, from));
	await db().delete(redirects).where(eq(redirects.fromPath, to)); // volver a un slug viejo no debe redirigir en bucle
	const [row] = await db()
		.insert(redirects)
		.values({ fromPath: from, toPath: to, status: 301, note: "Slug changed", ...stamp(actor) })
		.onConflictDoUpdate({ target: redirects.fromPath, set: { toPath: to, ...stamp(actor) } })
		.returning();
	await audit("redirect", row!.id, "create", row, actor);
	clearContentCache();
}

// ---------- Media (R2: blog/<name>, servido por /blog-img/<name>) ----------
const MEDIA_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];
const MEDIA_MAX = 8 * 1024 * 1024;
const mediaUrl = (key: string) => `/blog-img/${key.slice("blog/".length)}`;
const withUrl = <T extends { key: string }>(m: T) => ({ ...m, url: mediaUrl(m.key) });

adminContent.get("/media", view, async (c) => c.json((await db().select().from(media).orderBy(desc(media.id)).limit(300)).map(withUrl)));

adminContent.post("/media", edit, async (c) => {
	const form = await c.req.formData().catch(() => null);
	const file = form?.get("file");
	if (!(file instanceof File)) throw new HTTPException(400, { message: "Choose an image" });
	if (!MEDIA_TYPES.includes(file.type)) throw new HTTPException(400, { message: "Use a JPG, PNG, WebP, AVIF or GIF image" });
	if (file.size > MEDIA_MAX) throw new HTTPException(413, { message: "Images up to 8 MB" });
	const ext = file.type.split("/")[1]!.replace("jpeg", "jpg");
	const base = (file.name.replace(/\.[^.]+$/, "") || "image").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
	const key = `blog/${Date.now()}-${base}-${crypto.randomUUID().slice(0, 6)}.${ext}`;
	await env.BUCKET.put(key, file.stream(), { httpMetadata: { contentType: file.type } });
	const num = (k: string) => (Number(form!.get(k)) > 0 ? Number(form!.get(k)) : null);
	const [row] = await db()
		.insert(media)
		.values({ key, alt: String(form!.get("alt") ?? "").slice(0, 200), contentType: file.type, size: file.size, width: num("width"), height: num("height"), createdBy: c.var.actor })
		.returning();
	await audit("media", row!.id, "create", row, c.var.actor);
	return c.json(withUrl(row!), 201);
});

adminContent.patch("/media/:id", edit, async (c) => {
	const { alt } = await body(c, z.object({ alt: z.string().trim().max(200) }));
	const [row] = await db().update(media).set({ alt }).where(eq(media.id, Number(c.req.param("id")))).returning();
	if (!row) throw new HTTPException(404, { message: "Image not found" });
	await audit("media", row.id, "update", row, c.var.actor);
	return c.json(withUrl(row));
});

adminContent.delete("/media/:id", edit, async (c) => {
	const row = await db().query.media.findFirst({ where: eq(media.id, Number(c.req.param("id"))) });
	if (!row) throw new HTTPException(404, { message: "Image not found" });
	const url = mediaUrl(row.key);
	// No borrar una imagen en uso: se rompería en el sitio.
	const used = await db().query.posts.findFirst({
		where: or(eq(posts.coverUrl, url), eq(posts.ogImage, url), like(posts.content, `%${url}%`)),
		columns: { title: true },
	});
	const usedByPage = await db().query.pages.findFirst({ where: eq(pages.ogImage, url), columns: { path: true } });
	if (used || usedByPage)
		throw new HTTPException(409, { message: `In use by ${used ? `the post "${used.title}"` : `the page ${usedByPage!.path}`}. Replace it there first.` });
	const name = row.key.slice("blog/".length);
	await env.BUCKET.delete([row.key, `blog-opt/800/${name}`, `blog-opt/1600/${name}`]);
	await db().delete(media).where(eq(media.id, row.id));
	await audit("media", row.id, "delete", null, c.var.actor);
	return c.json({ ok: true });
});

// ---------- Blog ----------
type PostRow = typeof posts.$inferSelect;
const liveUrl = (p: Pick<PostRow, "slug" | "published">) => (p.published ? `/blog/${p.slug}` : null);

function toPostValues(d: z.infer<typeof postInput>) {
	const jsonLd = parseJsonLd(d.jsonLd);
	return {
		title: d.title,
		slug: d.slug,
		kicker: d.kicker,
		category: d.category,
		accent: d.accent,
		excerpt: d.excerpt,
		lead: d.lead,
		content: d.content,
		coverUrl: d.coverUrl || null,
		coverAlt: d.coverAlt,
		author: d.author,
		tags: d.tags,
		readTimeMinutes: d.readTimeMinutes,
		published: d.status === "published",
		// Publicar sin fecha = ahora. Borrador conserva la fecha elegida (para programar luego).
		publishedAt: d.status === "published" ? (d.publishedAt ?? new Date().toISOString()) : d.publishedAt,
		metaTitle: d.seoTitle || null,
		metaDescription: d.seoDescription || null,
		ogImage: d.ogImage,
		noindex: d.noindex,
		jsonLd: jsonLd.ok ? jsonLd.value : [],
	};
}

/** Publicar (o mover algo publicado) exige content.publish. Guardar borradores, solo edit. */
function assertPublish(c: C, published: boolean, before?: PostRow) {
	const touchesLive = published || before?.published;
	if (touchesLive && !can(c.var.role, { content: ["publish"] }))
		throw new HTTPException(403, { message: "Only an owner can publish or change a published post. Save it as a draft." });
}

adminContent.get("/posts", view, async (c) =>
	c.json(
		await db()
			.select({
				id: posts.id,
				title: posts.title,
				slug: posts.slug,
				category: posts.category,
				coverUrl: posts.coverUrl,
				published: posts.published,
				publishedAt: posts.publishedAt,
				updatedAt: posts.updatedAt,
				updatedBy: posts.updatedBy,
				noindex: posts.noindex,
			})
			.from(posts)
			.orderBy(desc(posts.updatedAt)),
	),
);

adminContent.get("/posts/:id", view, async (c) => {
	const row = await db().query.posts.findFirst({ where: eq(posts.id, c.req.param("id")) });
	if (!row) throw new HTTPException(404, { message: "Post not found" });
	return c.json(row);
});

async function assertSlugFree(slug: string, id?: string) {
	const clash = await db().query.posts.findFirst({ where: and(eq(posts.slug, slug), id ? ne(posts.id, id) : undefined), columns: { title: true } });
	if (clash) throw new HTTPException(409, { message: `"${clash.title}" already uses that URL. Pick another slug.` });
}

adminContent.post("/posts", edit, async (c) => {
	const d = await body(c, postInput);
	if (!isTechnical(c)) Object.assign(d, { noindex: false, jsonLd: "" });
	assertPublish(c, d.status === "published");
	await assertSlugFree(d.slug);
	const [row] = await db()
		.insert(posts)
		.values({ id: crypto.randomUUID(), ...toPostValues(d), createdAt: new Date().toISOString(), ...stamp(c.var.actor) })
		.returning();
	await audit("post", row!.id, "create", row, c.var.actor);
	return c.json(row, 201);
});

adminContent.put("/posts/:id", edit, async (c) => {
	const id = c.req.param("id");
	const before = await db().query.posts.findFirst({ where: eq(posts.id, id) });
	if (!before) throw new HTTPException(404, { message: "Post not found" });
	const d = await body(c, postInput);
	const values = toPostValues(d);
	// Sin permiso técnico, noindex y JSON-LD quedan como estaban (aunque el cliente mande otra cosa).
	if (!isTechnical(c)) Object.assign(values, { noindex: before.noindex, jsonLd: before.jsonLd });
	assertPublish(c, d.status === "published", before);
	await assertSlugFree(d.slug, id);
	const [row] = await db().update(posts).set({ ...values, ...stamp(c.var.actor) }).where(eq(posts.id, id)).returning();
	const from = liveUrl(before);
	const to = liveUrl(row!);
	if (from && to && from !== to) await slugMoved(from, to, c.var.actor);
	await audit("post", id, "update", row, c.var.actor);
	return c.json(row);
});

adminContent.delete("/posts/:id", edit, async (c) => {
	const id = c.req.param("id");
	const before = await db().query.posts.findFirst({ where: eq(posts.id, id) });
	if (!before) throw new HTTPException(404, { message: "Post not found" });
	assertPublish(c, false, before);
	await db().delete(posts).where(eq(posts.id, id));
	// Los redirects automáticos hacia este post ya no llevan a ningún lado.
	await db().delete(redirects).where(and(eq(redirects.toPath, `/blog/${before.slug}`), eq(redirects.note, "Slug changed")));
	await audit("post", id, "delete", null, c.var.actor);
	clearContentCache();
	return c.json({ ok: true });
});

// ---------- Datos del negocio (schema LocalBusiness) ----------
adminContent.get("/settings/business", view, async (c) => {
	const row = await db().query.settings.findFirst({ where: eq(settings.key, "business") });
	const parsed = businessInput.safeParse(row?.value);
	return c.json({ value: parsed.success ? parsed.data : DEFAULT_BUSINESS, updatedAt: row?.updatedAt ?? null, updatedBy: row?.updatedBy ?? null });
});

adminContent.put("/settings/business", edit, async (c) => {
	const value = await body(c, businessInput);
	const [row] = await db()
		.insert(settings)
		.values({ key: "business", value, ...stamp(c.var.actor) })
		.onConflictDoUpdate({ target: settings.key, set: { value, ...stamp(c.var.actor) } })
		.returning();
	await audit("settings", "business", "update", row!.value, c.var.actor);
	clearContentCache();
	return c.json({ value: row!.value, updatedAt: row!.updatedAt, updatedBy: row!.updatedBy });
});

// ---------- Notificaciones de leads ----------
// Solo admin/owner (team.manage): desde aquí se decide quién recibe los leads.
const manage = need({ team: ["manage"] });

adminContent.get("/settings/notifications", manage, async (c) => {
	const row = await db().query.settings.findFirst({ where: eq(settings.key, "notifications") });
	const parsed = notificationsInput.safeParse(row?.value);
	return c.json({ value: parsed.success ? parsed.data : null, recipients: await leadRecipients(env), updatedAt: row?.updatedAt ?? null, updatedBy: row?.updatedBy ?? null });
});

adminContent.put("/settings/notifications", manage, async (c) => {
	const value = await body(c, notificationsInput);
	const [row] = await db()
		.insert(settings)
		.values({ key: "notifications", value, ...stamp(c.var.actor) })
		.onConflictDoUpdate({ target: settings.key, set: { value, ...stamp(c.var.actor) } })
		.returning();
	await audit("settings", "notifications", "update", row!.value, c.var.actor);
	return c.json({ value: row!.value, recipients: value.leadTo, updatedAt: row!.updatedAt, updatedBy: row!.updatedBy });
});

// Correo de prueba a los destinatarios guardados: confirma que llegan (y no a spam).
adminContent.post("/settings/notifications/test", manage, async (c) => {
	const to = await leadRecipients(env);
	if (!to.length) throw new HTTPException(400, { message: "Add at least one email first" });
	const ok = await sendEmail(env, {
		to,
		subject: "Test: new lead notifications",
		text: `This is a test from the Cleaning Paradise CMS, sent by ${c.var.actor}. New quote requests from the website will arrive at this address.`,
		html: `<p>This is a test from the Cleaning Paradise CMS, sent by ${c.var.actor}.</p><p>New quote requests from the website will arrive at this address.</p>`,
	});
	if (!ok) throw new HTTPException(502, { message: "The email could not be sent. Check the email service (Resend) settings." });
	return c.json({ to });
});

// ---------- Reviews ----------
adminContent.get("/reviews", view, async (c) => c.json(await db().select().from(reviews).orderBy(asc(reviews.sort), asc(reviews.id))));

const initialsOf = (name: string) =>
	name
		.split(/\s+/)
		.filter(Boolean)
		.map((w) => w[0])
		.join("")
		.slice(0, 2)
		.toUpperCase();

async function saveReview(c: C & { req: { json: () => Promise<unknown> } }, id?: number) {
	const d = await body(c, reviewInput);
	const values = { ...d, initials: d.initials || initialsOf(d.name), ...stamp(c.var.actor) };
	const [row] = id
		? await db().update(reviews).set(values).where(eq(reviews.id, id)).returning()
		: await db()
				.insert(reviews)
				.values({ ...values, sort: (await db().$count(reviews)) }) // al final de la lista
				.returning();
	if (!row) throw new HTTPException(404, { message: "Review not found" });
	await audit("review", row.id, id ? "update" : "create", row, c.var.actor);
	clearContentCache();
	return row;
}
adminContent.post("/reviews", edit, async (c) => c.json(await saveReview(c), 201));
adminContent.put("/reviews/:id", edit, async (c) => c.json(await saveReview(c, Number(c.req.param("id")))));
adminContent.delete("/reviews/:id", edit, async (c) => {
	const id = Number(c.req.param("id"));
	await db().delete(reviews).where(eq(reviews.id, id));
	await audit("review", id, "delete", null, c.var.actor);
	clearContentCache();
	return c.json({ ok: true });
});

/** Orden nuevo: la lista de ids en el orden en que deben salir. */
async function reorder(table: typeof reviews | typeof faqs, ids: number[], actor: string) {
	// ponytail: un UPDATE por fila; son listas de decenas.
	await db().batch(ids.map((id, i) => db().update(table).set({ sort: i, ...stamp(actor) }).where(eq(table.id, id))) as [never, ...never[]]);
	clearContentCache();
}
adminContent.post("/reviews/reorder", edit, async (c) => {
	await reorder(reviews, (await body(c, reorderInput)).ids, c.var.actor);
	return c.json({ ok: true });
});

// ---------- FAQs (por página) ----------
/** Páginas que muestran una lista de FAQs editable aquí. Las de ciudad se editan en Cities. */
const FAQ_PAGES = () => sitePages().filter((p) => p.path === "/" || (p.group === "Services" && p.path !== "/cleaning-services-in-wa"));

adminContent.get("/faqs", view, async (c) => {
	const rows = await db().select().from(faqs).orderBy(asc(faqs.page), asc(faqs.sort), asc(faqs.id));
	return c.json({ pages: FAQ_PAGES().map(({ path, name }) => ({ path, name })), faqs: rows });
});

async function saveFaq(c: C & { req: { json: () => Promise<unknown> } }, id?: number) {
	const d = await body(c, faqInput);
	if (!FAQ_PAGES().some((p) => p.path === d.page)) throw new HTTPException(400, { message: "That page doesn't show FAQs" });
	const [row] = id
		? await db().update(faqs).set({ ...d, ...stamp(c.var.actor) }).where(eq(faqs.id, id)).returning()
		: await db()
				.insert(faqs)
				.values({ ...d, sort: await db().$count(faqs, eq(faqs.page, d.page)), ...stamp(c.var.actor) })
				.returning();
	if (!row) throw new HTTPException(404, { message: "FAQ not found" });
	await audit("faq", row.id, id ? "update" : "create", row, c.var.actor);
	clearContentCache();
	return row;
}
adminContent.post("/faqs", edit, async (c) => c.json(await saveFaq(c), 201));
adminContent.put("/faqs/:id", edit, async (c) => c.json(await saveFaq(c, Number(c.req.param("id")))));
adminContent.delete("/faqs/:id", edit, async (c) => {
	const id = Number(c.req.param("id"));
	await db().delete(faqs).where(eq(faqs.id, id));
	await audit("faq", id, "delete", null, c.var.actor);
	clearContentCache();
	return c.json({ ok: true });
});
adminContent.post("/faqs/reorder", edit, async (c) => {
	await reorder(faqs, (await body(c, reorderInput)).ids, c.var.actor);
	return c.json({ ok: true });
});

// ---------- Cities (/locations/<slug>) ----------
// Se guarda solo lo que difiere del código: si después se mejora un texto en
// locations-data.ts, las ciudades que no tocaron ese campo lo reciben.
const cityDefaults = (slug: string): CityInput => {
	const l = locations[slug]!;
	return Object.fromEntries(CITY_FIELDS.map((k) => [k, l[k as keyof typeof l]])) as CityInput;
};
const sameJson = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

adminContent.get("/cities", view, async (c) => {
	const rows = new Map((await db().select().from(cityContent)).map((r) => [r.slug, r]));
	return c.json(
		Object.values(locations).map((l) => {
			const r = rows.get(l.slug);
			return { slug: l.slug, name: l.name, img: (r?.data.img as string | undefined) ?? l.img, edited: Object.keys(r?.data ?? {}).length, updatedAt: r?.updatedAt ?? null, updatedBy: r?.updatedBy ?? null };
		}),
	);
});

adminContent.get("/cities/:slug", view, async (c) => {
	const slug = c.req.param("slug");
	if (!locations[slug]) throw new HTTPException(404, { message: "City not found" });
	const r = await db().query.cityContent.findFirst({ where: eq(cityContent.slug, slug) });
	const defaults = cityDefaults(slug);
	return c.json({ slug, name: locations[slug]!.name, defaults, value: { ...defaults, ...(r?.data ?? {}) }, updatedAt: r?.updatedAt ?? null, updatedBy: r?.updatedBy ?? null });
});

async function writeCity(slug: string, d: CityInput, actor: string, action: "update" | "restore") {
	const defaults = cityDefaults(slug);
	const data = Object.fromEntries(CITY_FIELDS.filter((k) => !sameJson(d[k], defaults[k])).map((k) => [k, d[k]]));
	const [row] = await db()
		.insert(cityContent)
		.values({ slug, data, ...stamp(actor) })
		.onConflictDoUpdate({ target: cityContent.slug, set: { data, ...stamp(actor) } })
		.returning();
	await audit("city", slug, action, row!.data, actor);
	clearContentCache();
	return row!;
}

adminContent.put("/cities/:slug", edit, async (c) => {
	const slug = c.req.param("slug");
	if (!locations[slug]) throw new HTTPException(404, { message: "City not found" });
	const row = await writeCity(slug, await body(c, cityInput), c.var.actor, "update");
	return c.json({ ...row, value: { ...cityDefaults(slug), ...row.data } });
});

// ---------- Historial (actividad + restaurar) ----------
adminContent.get("/revisions", view, async (c) => {
	const q = z
		.object({
			entity: z.enum(schema.CONTENT_ENTITIES).optional(),
			entityId: z.string().optional(),
			limit: z.coerce.number().int().min(1).max(500).default(100),
		})
		.parse(c.req.query());
	return c.json(
		await db()
			.select()
			.from(contentRevisions)
			.where(and(q.entity ? eq(contentRevisions.entity, q.entity) : undefined, q.entityId ? eq(contentRevisions.entityId, q.entityId) : undefined))
			.orderBy(desc(contentRevisions.id))
			.limit(q.limit),
	);
});

// Restaurar = guardar esa versión como un cambio nuevo (queda en el historial).
// Un post conserva su estado actual (publicado o borrador): restaurar el texto no lo
// saca de Google ni lo publica.
adminContent.post("/revisions/:id/restore", edit, async (c) => {
	const rev = await db().query.contentRevisions.findFirst({ where: eq(contentRevisions.id, Number(c.req.param("id"))) });
	if (!rev?.data) throw new HTTPException(400, { message: "This version can't be restored" });
	const actor = c.var.actor;

	if (rev.entity === "page") {
		const { jsonLd: jl, ...seo } = pageSeo.parse({ ...(rev.data as object), jsonLd: JSON.stringify((rev.data as { jsonLd?: unknown }).jsonLd ?? []) });
		const parsed = parseJsonLd(jl);
		const oldBlocks = (rev.data as { blocks?: unknown }).blocks;
		// Una versión sin secciones = la composición del diseño.
		const blocks = oldBlocks ? pageBlocksInput.parse({ blocks: oldBlocks }).blocks : null;
		const d = { ...seo, jsonLd: parsed.ok ? parsed.value : [], blocks };
		if (!isTechnical(c)) {
			const now = await db().query.pages.findFirst({ where: eq(pages.path, rev.entityId) });
			d.noindex = now?.noindex ?? false;
			d.jsonLd = now?.jsonLd ?? [];
		}
		const [row] = await db()
			.insert(pages)
			.values({ path: rev.entityId, ...d, ...stamp(actor) })
			.onConflictDoUpdate({ target: pages.path, set: { ...d, ...stamp(actor) } })
			.returning();
		await audit("page", rev.entityId, "restore", row, actor);
		clearContentCache();
		return c.json(row);
	}

	if (rev.entity === "post") {
		const before = await db().query.posts.findFirst({ where: eq(posts.id, rev.entityId) });
		if (!before) throw new HTTPException(400, { message: "That post was deleted" });
		assertPublish(c, false, before);
		const old = rev.data as PostRow;
		await assertSlugFree(old.slug, rev.entityId);
		const { id: _id, createdAt: _c, updatedAt: _u, updatedBy: _b, ...fields } = old;
		const [row] = await db()
			.update(posts)
			.set({
				...fields,
				noindex: isTechnical(c) ? old.noindex : before.noindex,
				// Revisiones de antes de 0017 no traen jsonLd.
				jsonLd: isTechnical(c) ? (old.jsonLd ?? []) : before.jsonLd,
				published: before.published,
				publishedAt: before.publishedAt,
				...stamp(actor),
			})
			.where(eq(posts.id, rev.entityId))
			.returning();
		const from = liveUrl(before);
		const to = liveUrl(row!);
		if (from && to && from !== to) await slugMoved(from, to, actor);
		await audit("post", rev.entityId, "restore", row, actor);
		return c.json(row);
	}

	if (rev.entity === "settings" && rev.entityId === "business") {
		const value = businessInput.parse(rev.data);
		const [row] = await db()
			.insert(settings)
			.values({ key: "business", value, ...stamp(actor) })
			.onConflictDoUpdate({ target: settings.key, set: { value, ...stamp(actor) } })
			.returning();
		await audit("settings", "business", "restore", row!.value, actor);
		clearContentCache();
		return c.json(row);
	}

	if (rev.entity === "city" && locations[rev.entityId]) {
		const d = cityInput.parse({ ...cityDefaults(rev.entityId), ...(rev.data as object) });
		return c.json(await writeCity(rev.entityId, d, actor, "restore"));
	}

	throw new HTTPException(400, { message: "Only pages, posts, cities and business info can be restored" });
});
