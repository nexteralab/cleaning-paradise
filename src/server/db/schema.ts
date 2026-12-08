import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import type { PageBlock } from "@/lib/page-blocks";

export * from "./auth.schema";

// Tablas de la app. Fechas en TEXT ISO (a diferencia de las de Better Auth, en epoch).
// Las migraciones se escriben a mano en migrations/ (este archivo solo tipa las consultas).

export const LEAD_STATUSES = ["new", "contacted", "won", "lost"] as const;

export const leads = sqliteTable("leads", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	createdAt: text("created_at").notNull(),
	firstName: text("first_name").notNull(),
	lastName: text("last_name"),
	email: text("email").notNull(),
	phone: text("phone"),
	street: text("street"),
	unit: text("unit"),
	city: text("city"),
	zip: text("zip"),
	services: text("services", { mode: "json" }).$type<string[]>().notNull(),
	service: text("service"),
	date: text("date"),
	time: text("time"),
	frequency: text("frequency"),
	sqft: text("sqft"),
	pets: text("pets"),
	notes: text("notes"),
	promo: integer("promo", { mode: "boolean" }).notNull(),
	source: text("source").notNull(),
	status: text("status").notNull(),
	smsConsent: integer("sms_consent", { mode: "boolean" }).notNull(),
	smsConsentVersion: text("sms_consent_version"),
	smsConsentMethod: text("sms_consent_method"),
	smsConsentAt: text("sms_consent_at"),
	smsConsentBy: text("sms_consent_by"),
});

// ---------- CMS (migrations/0014_cms_content.sql) ----------
const now = (name: string) => text(name).notNull().$defaultFn(() => new Date().toISOString());

export const pages = sqliteTable("pages", {
	path: text("path").primaryKey(),
	seoTitle: text("seo_title").notNull().default(""),
	seoDescription: text("seo_description").notNull().default(""),
	ogImage: text("og_image").notNull().default(""),
	noindex: integer("noindex", { mode: "boolean" }).notNull().default(false),
	jsonLd: text("json_ld", { mode: "json" }).$type<Record<string, unknown>[]>().notNull().default([]),
	/** Secciones de la página (constructor). null = composición del diseño. */
	blocks: text("blocks", { mode: "json" }).$type<PageBlock[] | null>(),
	updatedAt: now("updated_at"),
	updatedBy: text("updated_by"),
});

export const redirects = sqliteTable("redirects", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	fromPath: text("from_path").notNull().unique(),
	toPath: text("to_path").notNull(),
	status: integer("status").notNull().default(301),
	note: text("note").notNull().default(""),
	createdAt: now("created_at"),
	updatedAt: now("updated_at"),
	updatedBy: text("updated_by"),
});

export const media = sqliteTable("media", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	key: text("key").notNull().unique(),
	alt: text("alt").notNull().default(""),
	contentType: text("content_type").notNull(),
	size: integer("size").notNull().default(0),
	width: integer("width"),
	height: integer("height"),
	createdAt: now("created_at"),
	createdBy: text("created_by"),
});

export const CONTENT_ENTITIES = ["page", "post", "redirect", "media", "settings", "review", "faq", "city"] as const;
export const contentRevisions = sqliteTable("content_revisions", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	entity: text("entity", { enum: CONTENT_ENTITIES }).notNull(),
	entityId: text("entity_id").notNull(),
	action: text("action", { enum: ["create", "update", "delete", "restore"] }).notNull(),
	data: text("data", { mode: "json" }),
	actor: text("actor").notNull(),
	createdAt: now("created_at"),
});

export const settings = sqliteTable("settings", {
	key: text("key").primaryKey(),
	value: text("value", { mode: "json" }).notNull(),
	updatedAt: now("updated_at"),
	updatedBy: text("updated_by"),
});

export const posts = sqliteTable("posts", {
	id: text("id").primaryKey(),
	title: text("title").notNull(),
	slug: text("slug").notNull().unique(),
	kicker: text("kicker").notNull().default(""),
	category: text("category").notNull().default(""),
	accent: text("accent", { enum: ["pink", "blue"] }).notNull().default("pink"),
	excerpt: text("excerpt").notNull().default(""),
	lead: text("lead").notNull().default(""),
	content: text("content").notNull().default(""),
	coverUrl: text("cover_url"),
	coverAlt: text("cover_alt").notNull().default(""),
	author: text("author").notNull().default("Cleaning Paradise Team"),
	tags: text("tags", { mode: "json" }).$type<string[]>().notNull().default([]),
	metaTitle: text("meta_title"),
	metaDescription: text("meta_description"),
	ogImage: text("og_image").notNull().default(""),
	noindex: integer("noindex", { mode: "boolean" }).notNull().default(false),
	jsonLd: text("json_ld", { mode: "json" }).$type<Record<string, unknown>[]>().notNull().default([]),
	readTimeMinutes: integer("read_time_minutes"),
	published: integer("published", { mode: "boolean" }).notNull().default(false),
	publishedAt: text("published_at"),
	createdAt: now("created_at"),
	updatedAt: now("updated_at"),
	updatedBy: text("updated_by"),
});

// ---------- etapa C (migrations/0015_cms_reviews_faqs_cities.sql) ----------
export const reviews = sqliteTable("reviews", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	name: text("name").notNull(),
	initials: text("initials").notNull().default(""),
	location: text("location").notNull().default(""),
	text: text("text").notNull(),
	published: integer("published", { mode: "boolean" }).notNull().default(true),
	sort: integer("sort").notNull().default(0),
	createdAt: now("created_at"),
	updatedAt: now("updated_at"),
	updatedBy: text("updated_by"),
});

export const faqs = sqliteTable("faqs", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	page: text("page").notNull(),
	question: text("question").notNull(),
	answer: text("answer").notNull(),
	published: integer("published", { mode: "boolean" }).notNull().default(true),
	sort: integer("sort").notNull().default(0),
	createdAt: now("created_at"),
	updatedAt: now("updated_at"),
	updatedBy: text("updated_by"),
});

export const cityContent = sqliteTable("city_content", {
	slug: text("slug").primaryKey(),
	data: text("data", { mode: "json" }).$type<Record<string, unknown>>().notNull().default({}),
	updatedAt: now("updated_at"),
	updatedBy: text("updated_by"),
});
