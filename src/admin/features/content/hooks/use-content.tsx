import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/admin/lib/api";
import type {
	CityDetail,
	CityInput,
	CityListRow,
	Faq,
	FaqInput,
	FaqList,
	Review,
	ReviewInput,
	Business,
	BusinessSettings,
	Media,
	PageRow,
	PageSeoInput,
	PageBlocksInput,
	Post,
	PostInput,
	PostListRow,
	Redirect,
	RedirectInput,
	Revision,
	RevisionEntity,
} from "../interfaces/content";

// Cliente + hooks de CMS › Website. Todas las keys empiezan por 'content' y cada escritura
// invalida todas: listas, editores e historiales quedan sincronizados sin bookkeeping.

const base = "/admin/content";

export const contentService = {
	getPages: () => api<PageRow[]>(`${base}/pages`),
	updatePage: (path: string, body: PageSeoInput) => api<PageRow>(`${base}/pages`, { method: "PUT", body, query: { path } }),
	updatePageBlocks: (path: string, body: PageBlocksInput) => api<PageRow>(`${base}/pages/blocks`, { method: "PUT", body, query: { path } }),
	getRedirects: () => api<Redirect[]>(`${base}/redirects`),
	saveRedirect: (id: number | undefined, body: RedirectInput) =>
		id ? api<Redirect>(`${base}/redirects/${id}`, { method: "PUT", body }) : api<Redirect>(`${base}/redirects`, { body }),
	deleteRedirect: (id: number) => api(`${base}/redirects/${id}`, { method: "DELETE" }),
	getMedia: () => api<Media[]>(`${base}/media`),
	uploadMedia: (fd: FormData) => api<Media>(`${base}/media`, { body: fd }),
	updateMedia: (id: number, alt: string) => api<Media>(`${base}/media/${id}`, { method: "PATCH", body: { alt } }),
	deleteMedia: (id: number) => api(`${base}/media/${id}`, { method: "DELETE" }),
	getPosts: () => api<PostListRow[]>(`${base}/posts`),
	getPost: (id: string) => api<Post>(`${base}/posts/${id}`),
	savePost: (id: string | undefined, body: PostInput) =>
		id ? api<Post>(`${base}/posts/${id}`, { method: "PUT", body }) : api<Post>(`${base}/posts`, { body }),
	deletePost: (id: string) => api(`${base}/posts/${id}`, { method: "DELETE" }),
	getBusiness: () => api<BusinessSettings>(`${base}/settings/business`),
	updateBusiness: (body: Business) => api<BusinessSettings>(`${base}/settings/business`, { method: "PUT", body }),
	getRevisions: (q: { entity?: RevisionEntity; entityId?: string | number; limit?: number } = {}) => api<Revision[]>(`${base}/revisions`, { query: q }),
	restoreRevision: (id: number) => api<unknown>(`${base}/revisions/${id}/restore`, { body: {} }),
	getReviews: () => api<Review[]>(`${base}/reviews`),
	saveReview: (id: number | undefined, body: ReviewInput) =>
		id ? api<Review>(`${base}/reviews/${id}`, { method: "PUT", body }) : api<Review>(`${base}/reviews`, { body }),
	deleteReview: (id: number) => api(`${base}/reviews/${id}`, { method: "DELETE" }),
	reorderReviews: (ids: number[]) => api(`${base}/reviews/reorder`, { body: { ids } }),
	getFaqs: () => api<FaqList>(`${base}/faqs`),
	saveFaq: (id: number | undefined, body: FaqInput) => (id ? api<Faq>(`${base}/faqs/${id}`, { method: "PUT", body }) : api<Faq>(`${base}/faqs`, { body })),
	deleteFaq: (id: number) => api(`${base}/faqs/${id}`, { method: "DELETE" }),
	reorderFaqs: (ids: number[]) => api(`${base}/faqs/reorder`, { body: { ids } }),
	getCities: () => api<CityListRow[]>(`${base}/cities`),
	getCity: (slug: string) => api<CityDetail>(`${base}/cities/${slug}`),
	saveCity: (slug: string, body: CityInput) => api<CityDetail>(`${base}/cities/${slug}`, { method: "PUT", body }),
};

export const contentKeys = {
	all: ["content"] as const,
	pages: ["content", "pages"] as const,
	redirects: ["content", "redirects"] as const,
	media: ["content", "media"] as const,
	posts: ["content", "posts"] as const,
	post: (id: string) => ["content", "post", id] as const,
	business: ["content", "business"] as const,
	reviews: ["content", "reviews"] as const,
	faqs: ["content", "faqs"] as const,
	cities: ["content", "cities"] as const,
	city: (slug: string) => ["content", "city", slug] as const,
	revisions: (entity?: RevisionEntity, entityId?: string | number) => ["content", "revisions", entity ?? "all", entityId == null ? "all" : String(entityId)] as const,
};

/** Mutación que invalida todo 'content'. inlineError (default true): el error se muestra en el modal; false: toast global. */
export function useContentMutation<V, R>(fn: (v: V) => Promise<R>, inlineError = true) {
	const qc = useQueryClient();
	return useMutation({ mutationFn: fn, meta: { inlineError }, onSuccess: () => qc.invalidateQueries({ queryKey: contentKeys.all }) });
}

// ---------- pages ----------
export const usePagesQuery = () => useQuery({ queryKey: contentKeys.pages, queryFn: contentService.getPages });
export const useUpdatePageMutation = () => useContentMutation((v: { path: string; body: PageSeoInput }) => contentService.updatePage(v.path, v.body));
export const useUpdatePageBlocksMutation = () => useContentMutation((v: { path: string; body: PageBlocksInput }) => contentService.updatePageBlocks(v.path, v.body));

// ---------- redirects ----------
export const useRedirectsQuery = () => useQuery({ queryKey: contentKeys.redirects, queryFn: contentService.getRedirects });
export const useSaveRedirectMutation = () => useContentMutation((v: { id?: number; body: RedirectInput }) => contentService.saveRedirect(v.id, v.body));
export const useDeleteRedirectMutation = () => useContentMutation(contentService.deleteRedirect);

// ---------- blog ----------
export const usePostsQuery = () => useQuery({ queryKey: contentKeys.posts, queryFn: contentService.getPosts });
export const usePostQuery = (id: string | undefined) => useQuery({ queryKey: contentKeys.post(id ?? "new"), queryFn: () => contentService.getPost(id!), enabled: !!id });
export const useSavePostMutation = () => useContentMutation((v: { id?: string; body: PostInput }) => contentService.savePost(v.id, v.body));
export const useDeletePostMutation = () => useContentMutation(contentService.deletePost);

// ---------- business ----------
export const useBusinessQuery = () => useQuery({ queryKey: contentKeys.business, queryFn: contentService.getBusiness });
export const useUpdateBusinessMutation = () => useContentMutation(contentService.updateBusiness);

// ---------- media ----------
export const useMediaListQuery = (enabled = true) => useQuery({ queryKey: contentKeys.media, queryFn: contentService.getMedia, enabled });
export const useUpdateMediaMutation = () => useContentMutation((v: { id: number; alt: string }) => contentService.updateMedia(v.id, v.alt), false);
export const useDeleteMediaMutation = () => useContentMutation(contentService.deleteMedia);

/** Lado más largo de las imágenes subidas, en px (se achican en el navegador antes de subir). */
export const MEDIA_MAX_SIDE = 2000;

/** Achica fotos grandes a ≤2000 px (WebP) en el navegador. GIF y archivos chicos van tal cual. */
async function shrink(file: File): Promise<{ blob: Blob; name: string; width?: number; height?: number }> {
	try {
		const bmp = await createImageBitmap(file);
		const { width, height } = bmp;
		const scale = Math.min(1, MEDIA_MAX_SIDE / Math.max(width, height));
		if (file.type === "image/gif" || (scale === 1 && file.size < 600_000)) {
			bmp.close();
			return { blob: file, name: file.name, width, height };
		}
		const canvas = new OffscreenCanvas(Math.round(width * scale), Math.round(height * scale));
		canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
		bmp.close();
		const blob = await canvas.convertToBlob({ type: "image/webp", quality: 0.85 });
		return { blob, name: file.name.replace(/\.[^.]+$/, "") + ".webp", width: canvas.width, height: canvas.height };
	} catch {
		return { blob: file, name: file.name }; // formato que el navegador no decodifica: el servidor decide
	}
}

/** Sube una imagen a la librería. Resuelve con la fila Media (usar `.url`). */
export const useUploadMediaMutation = () =>
	useContentMutation(async (v: { file: File; alt?: string }) => {
		const s = await shrink(v.file);
		const fd = new FormData();
		fd.append("file", new File([s.blob], s.name, { type: s.blob.type }));
		if (v.alt) fd.append("alt", v.alt);
		if (s.width) fd.append("width", String(s.width));
		if (s.height) fd.append("height", String(s.height));
		return contentService.uploadMedia(fd);
	});

// ---------- revisions ----------
export const useRevisionsQuery = (entity?: RevisionEntity, entityId?: string | number, limit?: number) =>
	useQuery({ queryKey: [...contentKeys.revisions(entity, entityId), limit ?? 100], queryFn: () => contentService.getRevisions({ entity, entityId, limit }) });
export const useRestoreRevisionMutation = () => useContentMutation(contentService.restoreRevision);

// ---------- reviews & FAQs ----------
export const useReviewsQuery = () => useQuery({ queryKey: contentKeys.reviews, queryFn: contentService.getReviews });
export const useSaveReviewMutation = () => useContentMutation((v: { id?: number; body: ReviewInput }) => contentService.saveReview(v.id, v.body));
export const useDeleteReviewMutation = () => useContentMutation(contentService.deleteReview);
export const useReorderReviewsMutation = () => useContentMutation(contentService.reorderReviews, false);
export const useFaqsQuery = () => useQuery({ queryKey: contentKeys.faqs, queryFn: contentService.getFaqs });
export const useSaveFaqMutation = () => useContentMutation((v: { id?: number; body: FaqInput }) => contentService.saveFaq(v.id, v.body));
export const useDeleteFaqMutation = () => useContentMutation(contentService.deleteFaq);
export const useReorderFaqsMutation = () => useContentMutation(contentService.reorderFaqs, false);

// ---------- cities ----------
export const useCitiesQuery = () => useQuery({ queryKey: contentKeys.cities, queryFn: contentService.getCities });
export const useCityQuery = (slug: string) => useQuery({ queryKey: contentKeys.city(slug), queryFn: () => contentService.getCity(slug) });
export const useSaveCityMutation = () => useContentMutation((v: { slug: string; body: CityInput }) => contentService.saveCity(v.slug, v.body));
