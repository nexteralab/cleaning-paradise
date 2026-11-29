import type { Business, CityInput, FaqInput, PageSeoInput, PostInput, RedirectInput, ReviewInput } from "@/lib/content";
import type { SitePage } from "@/lib/site-pages";
import type { PageBlock, PageBlocksInput } from "@/lib/page-blocks";
import type * as schema from "@/server/db/schema";

// Formas de la API de CMS › Website (src/server/admin-content.ts), ya serializadas a JSON.
type Row<T extends { $inferSelect: unknown }> = T["$inferSelect"];

/** Una URL del sitio con su SEO del código (title/description) y lo editado encima ('' = usa el del código). */
export type PageRow = SitePage & {
	seoTitle: string;
	seoDescription: string;
	ogImage: string;
	noindex: boolean;
	jsonLd: Record<string, unknown>[];
	/** Secciones guardadas (null = diseño). */
	blocks: PageBlock[] | null;
	/** Página hecha con el constructor de secciones. */
	builder: boolean;
	updatedAt: string | null;
	updatedBy: string | null;
};
export type Redirect = Row<typeof schema.redirects>;
export type Media = Row<typeof schema.media> & { url: string };
export type Revision = Row<typeof schema.contentRevisions>;
export type RevisionEntity = Revision["entity"];
export type Post = Row<typeof schema.posts>;
export type PostListRow = Pick<Post, "id" | "title" | "slug" | "category" | "coverUrl" | "published" | "publishedAt" | "updatedAt" | "updatedBy" | "noindex">;
export type BusinessSettings = { value: Business; updatedAt: string | null; updatedBy: string | null };

export type { Business, PageSeoInput, PostInput, RedirectInput };
export type Review = Row<typeof schema.reviews>;
export type Faq = Row<typeof schema.faqs>;
export type FaqList = { pages: { path: string; name: string }[]; faqs: Faq[] };
export type CityListRow = { slug: string; name: string; img: string; edited: number; updatedAt: string | null; updatedBy: string | null };
export type CityDetail = { slug: string; name: string; defaults: CityInput; value: CityInput; updatedAt: string | null; updatedBy: string | null };
export type { CityInput, FaqInput, ReviewInput };
export type { PageBlocksInput };
