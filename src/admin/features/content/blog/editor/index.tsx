import { zodResolver } from "@hookform/resolvers/zod";
import { useBlocker, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm, useFormContext, useWatch } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { Link } from "@tanstack/react-router";
import { ConfirmDialog } from "@/admin/components/confirm-dialog";
import { Button } from "@/admin/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/admin/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/admin/components/ui/form";
import { Input } from "@/admin/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/admin/components/ui/select";
import { Textarea } from "@/admin/components/ui/textarea";
import { useStaff } from "@/admin/hooks/use-staff";
import { POST_CATEGORIES, postInput, toSlug } from "@/lib/content";
import { ErrorBanner } from "../../components/error-banner";
import { ImageField } from "../../components/image-field";
import { RevisionHistory } from "../../components/revision-history";
import { SeoFields } from "../../components/seo-fields";
import { SchemaSummary } from "../../components/schema-summary";
import { Badge } from "@/admin/components/ui/badge";
import { parseJsonLd } from "@/lib/content";
import { authorIsBusiness, postJsonLd } from "@/features/blog/post-schema";
import { useDeletePostMutation, usePostQuery, useSavePostMutation } from "../../hooks/use-content";
import type { Post } from "../../interfaces/content";
import { BodyEditor } from "./body-editor";
import { PublishCard, type PublishAction } from "./publish-card";
import { TagsInput } from "./tags-input";

type FormIn = z.input<typeof postInput>;
type FormOut = z.output<typeof postInput>;

const EMPTY: FormIn = {
	title: "",
	slug: "",
	kicker: "",
	category: "Cleaning Tips",
	accent: "pink",
	excerpt: "",
	lead: "",
	content: "",
	coverUrl: "",
	coverAlt: "",
	author: "Cleaning Paradise Team",
	tags: [],
	readTimeMinutes: null,
	status: "draft",
	publishedAt: null,
	seoTitle: "",
	seoDescription: "",
	ogImage: "",
	noindex: false,
	jsonLd: "",
};

const toForm = (p: Post): FormIn => ({
	title: p.title,
	slug: p.slug,
	kicker: p.kicker,
	category: p.category || "Cleaning Tips",
	accent: p.accent,
	excerpt: p.excerpt,
	lead: p.lead,
	content: p.content,
	coverUrl: p.coverUrl ?? "",
	coverAlt: p.coverAlt,
	author: p.author,
	tags: p.tags,
	readTimeMinutes: p.readTimeMinutes,
	status: p.published ? "published" : "draft",
	publishedAt: p.publishedAt,
	seoTitle: p.metaTitle ?? "",
	seoDescription: p.metaDescription ?? "",
	ogImage: p.ogImage,
	noindex: p.noindex,
	jsonLd: p.jsonLd.length ? JSON.stringify(p.jsonLd, null, 2) : "",
});

/** ~200 palabras por minuto, para sugerir el tiempo de lectura. */
const readTime = (md: string) => Math.max(1, Math.round(md.split(/\s+/).filter(Boolean).length / 200));

/** Editor de un post (mismo layout que bison): post + portada | publicar + detalles (fijo), artículo a lo ancho, SEO + historial. */
export default function PostEditor({ postId }: { postId?: string }) {
	const navigate = useNavigate();
	const { can } = useStaff();
	const canEdit = can({ content: ["edit"] });
	const technical = can({ seo: ["technical"] });
	const post = usePostQuery(postId);
	const save = useSavePostMutation();
	const del = useDeletePostMutation();
	const [error, setError] = useState<string | null>(null);
	const [confirmDelete, setConfirmDelete] = useState(false);
	const [slugTouched, setSlugTouched] = useState(!!postId);
	const form = useForm<FormIn, unknown, FormOut>({ resolver: zodResolver(postInput), defaultValues: EMPTY, mode: "onTouched" });
	const saved = post.data ?? null;

	useEffect(() => {
		if (post.data) form.reset(toForm(post.data));
	}, [post.data]); // eslint-disable-line react-hooks/exhaustive-deps

	// El slug sigue al título hasta que alguien lo edita a mano.
	const [title, content, lead] = useWatch({ control: form.control, name: ["title", "content", "lead"] });
	useEffect(() => {
		if (!slugTouched) form.setValue("slug", toSlug(title ?? ""), { shouldDirty: true });
	}, [title, slugTouched]); // eslint-disable-line react-hooks/exhaustive-deps

	const dirty = form.formState.isDirty;
	// Avisar antes de salir con cambios sin guardar.
	useBlocker({ shouldBlockFn: () => dirty && !save.isPending && !window.confirm("You have unsaved changes. Leave anyway?"), enableBeforeUnload: () => dirty });

	const onSave = (action: PublishAction, message: string) =>
		form.handleSubmit(
			(values) => {
				setError(null);
				const body = action === "keep" ? values : { ...values, ...action };
				save.mutate(
					{ id: postId, body },
					{
						onSuccess: (row) => {
							form.reset(toForm(row));
							toast.success(message);
							if (!postId) navigate({ to: "/admin/blog/$postId", params: { postId: row.id }, replace: true });
						},
						onError: (e) => setError(e.message),
					},
				);
			},
			() => setError("Some fields need attention (marked in red)."),
		)();

	if (postId && post.isPending) return <div className="flex justify-center py-24"><Loader2 className="animate-spin text-muted-foreground" /></div>;
	if (postId && post.isError) return <ErrorBanner error={post.error.message} />;
	const busy = !canEdit || save.isPending;

	return (
		<Form {...form}>
			<form onSubmit={(e) => e.preventDefault()} className="space-y-6 pb-16">
				<div className="flex flex-wrap items-center gap-3">
					<Button asChild variant="ghost" size="sm">
						<Link to="/admin/blog">
							<ArrowLeft /> All posts
						</Link>
					</Button>
					<h2 className="text-xl font-bold tracking-tight">{postId ? saved?.title || "Edit post" : "New post"}</h2>
				</div>

				<div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
					<div className="min-w-0 space-y-6">
						<Card>
							<CardHeader>
								<CardTitle>Post</CardTitle>
							</CardHeader>
							<CardContent className="space-y-4">
							<FormField
								control={form.control}
								name="title"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Title</FormLabel>
										<FormControl>
											<Input className="h-12 text-lg font-semibold" placeholder="How to deep clean your kitchen in 1 hour" disabled={busy} {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							<FormField
								control={form.control}
								name="slug"
								render={({ field }) => (
									<FormItem>
										<FormLabel>URL</FormLabel>
										<div className="flex items-center rounded-md border focus-within:ring-2 focus-within:ring-ring/40">
											<span className="pl-3 text-sm text-muted-foreground">cleaningparadisellc.com/blog/</span>
											<FormControl>
												<Input className="border-0 pl-0 shadow-none focus-visible:ring-0" disabled={busy} {...field} onChange={(e) => (setSlugTouched(true), field.onChange(e))} />
											</FormControl>
										</div>
										<FormDescription>
											{saved?.published ? "Changing it on a published post adds a redirect from the old URL automatically." : "Fills in from the title."}
										</FormDescription>
										<FormMessage />
									</FormItem>
								)}
							/>
							<FormField
								control={form.control}
								name="lead"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Intro paragraph</FormLabel>
										<FormControl>
											<Textarea rows={3} placeholder="The first paragraph readers see, in bigger text." disabled={busy} {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							<FormField
								control={form.control}
								name="excerpt"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Card summary</FormLabel>
										<FormControl>
											<Textarea rows={2} placeholder="One or two sentences for the blog list and related posts." disabled={busy} {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							</CardContent>
						</Card>
							<Card>
								<CardHeader>
									<CardTitle>Cover image</CardTitle>
								</CardHeader>
								<CardContent className="space-y-3">
									<FormField
										control={form.control}
										name="coverUrl"
										render={({ field }) => <ImageField value={field.value ?? ""} onChange={field.onChange} alt={form.getValues("coverAlt")} disabled={busy} />}
									/>
									<FormField
										control={form.control}
										name="coverAlt"
										render={({ field }) => (
											<FormItem>
												<FormLabel>Image description (alt)</FormLabel>
												<FormControl>
													<Input placeholder="Maid cleaning a kitchen counter in Seattle" disabled={busy} {...field} />
												</FormControl>
												<FormDescription>For Google Images and screen readers.</FormDescription>
											</FormItem>
										)}
									/>
								</CardContent>
							</Card>
					</div>

					<div className="space-y-6 lg:sticky lg:top-20">
							<PublishCard post={saved} dirty={dirty || !saved} pending={save.isPending} error={error} onSave={onSave} onDelete={() => setConfirmDelete(true)} />

							<Card>
								<CardHeader>
									<CardTitle>Details</CardTitle>
								</CardHeader>
								<CardContent className="space-y-4">
									<div className="grid grid-cols-2 gap-3">
										<FormField
											control={form.control}
											name="category"
											render={({ field }) => (
												<FormItem>
													<FormLabel>Category</FormLabel>
													<Select value={field.value} onValueChange={(v) => v && field.onChange(v)} disabled={busy}>
														<FormControl>
															<SelectTrigger className="w-full">
																<SelectValue />
															</SelectTrigger>
														</FormControl>
														<SelectContent>
															{POST_CATEGORIES.map((c) => (
																<SelectItem key={c} value={c}>
																	{c}
																</SelectItem>
															))}
														</SelectContent>
													</Select>
												</FormItem>
											)}
										/>
										<FormField
											control={form.control}
											name="accent"
											render={({ field }) => (
												<FormItem>
													<FormLabel>Color</FormLabel>
													<Select value={field.value} onValueChange={(v) => v && field.onChange(v)} disabled={busy}>
														<FormControl>
															<SelectTrigger className="w-full">
																<SelectValue />
															</SelectTrigger>
														</FormControl>
														<SelectContent>
															<SelectItem value="pink">Pink</SelectItem>
															<SelectItem value="blue">Blue</SelectItem>
														</SelectContent>
													</Select>
												</FormItem>
											)}
										/>
									</div>
									<FormField
										control={form.control}
										name="kicker"
										render={({ field }) => (
											<FormItem>
												<FormLabel>Label above the title</FormLabel>
												<FormControl>
													<Input placeholder="Kitchen guide" disabled={busy} {...field} />
												</FormControl>
											</FormItem>
										)}
									/>
									<div className="grid grid-cols-[1fr_96px] gap-3">
										<FormField
											control={form.control}
											name="author"
											render={({ field }) => (
												<FormItem>
													<FormLabel>Author</FormLabel>
													<FormControl>
														<Input disabled={busy} {...field} />
													</FormControl>
												</FormItem>
											)}
										/>
										<FormField
											control={form.control}
											name="readTimeMinutes"
											render={({ field }) => (
												<FormItem>
													<FormLabel>Min read</FormLabel>
													<FormControl>
														<Input
															type="number"
															min={1}
															placeholder={String(readTime(content ?? ""))}
															disabled={busy}
															value={field.value ?? ""}
															onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : null)}
														/>
													</FormControl>
												</FormItem>
											)}
										/>
									</div>
									<FormField
										control={form.control}
										name="tags"
										render={({ field }) => (
											<FormItem>
												<FormLabel>Tags</FormLabel>
												<TagsInput value={field.value ?? []} onChange={field.onChange} disabled={busy} />
											</FormItem>
										)}
									/>
								</CardContent>
							</Card>
					</div>
				</div>

				<Card>
					<CardContent>
					<FormField
						control={form.control}
						name="content"
						render={({ field }) => (
							<FormItem>
								<div className="flex items-center justify-between">
									<FormLabel>Article</FormLabel>
									<span className="text-xs text-muted-foreground">≈ {readTime(content ?? "")} min read</span>
								</div>
								<BodyEditor key={saved?.id ?? "new"} value={field.value ?? ""} onChange={field.onChange} disabled={busy} />
								<FormMessage />
							</FormItem>
						)}
					/>
					</CardContent>
				</Card>

				<div className="grid items-start gap-6 lg:grid-cols-2">
					<Card>
						<CardHeader>
							<CardTitle>Google & sharing</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<SeoFields
								path={`/blog/${form.getValues("slug") || "…"}`}
								defaultTitle={`${title || "Post title"} | Cleaning Paradise Blog`}
								defaultDescription={lead || "The intro paragraph is used when this is empty."}
								disabled={busy}
								technical={technical}
							/>
							<PostSchema updatedAt={saved?.updatedAt} />
							{technical && <ExtraSchemaField disabled={busy} />}
						</CardContent>
					</Card>

					{saved && (
						<Card>
							<CardHeader>
								<CardTitle>History</CardTitle>
							</CardHeader>
							<CardContent>
								<RevisionHistory entity="post" entityId={saved.id} />
							</CardContent>
						</Card>
					)}
				</div>

				<ConfirmDialog
					open={confirmDelete}
					onOpenChange={setConfirmDelete}
					destructive
					title={`Delete “${saved?.title}”?`}
					desc={saved?.published ? "It disappears from the blog and its URL starts showing “page not found”. This can't be undone." : "The draft is deleted for good."}
					confirmText="Delete post"
					isLoading={del.isPending}
					handleConfirm={() =>
						saved &&
						del.mutate(saved.id, {
							onSuccess: () => {
								form.reset(toForm(saved)); // sin cambios pendientes: no bloquear la salida
								toast.success("Post deleted");
								navigate({ to: "/admin/blog" });
							},
							onError: (e) => toast.error(e.message),
						})
					}
				/>
			</form>
		</Form>
	);
}

/** Lo que el post ya le envía a Google (postJsonLd), en vivo con lo que hay en el formulario. */
function PostSchema({ updatedAt }: { updatedAt?: string }) {
	const v = useWatch({ control: useFormContext<FormIn>().control }) as FormIn;
	const extra = parseJsonLd(v.jsonLd ?? "");
	const p = {
		slug: v.slug || "…",
		title: v.title || "Post title",
		seoTitle: v.seoTitle,
		seoDescription: v.seoDescription,
		lead: v.lead ?? "",
		coverUrl: v.coverUrl,
		coverAlt: v.coverAlt,
		ogImage: v.ogImage,
		author: v.author ?? "",
		category: v.category ?? "",
		tags: v.tags ?? [],
		readTimeMinutes: v.readTimeMinutes,
		publishedAt: v.publishedAt,
		updatedAt,
		jsonLd: extra.ok ? extra.value : [],
	};
	const rows: [string, string][] = [
		["Article", p.title],
		["Breadcrumbs", `Blog › ${p.title}`],
		["Author", authorIsBusiness(p.author) ? "Cleaning Paradise (the business)" : `${p.author}, of Cleaning Paradise`],
		["Image", p.ogImage ? "Social share image" : p.coverUrl ? "Cover image" : "None — add a cover"],
		["Dates", p.publishedAt ? "Published and last edited" : "Set when you publish"],
		["Section", p.category],
		["Keywords", p.tags.join(" · ") || "None — add tags"],
		["Business", "Name, address, phone and hours, from Business info (every page)"],
	];
	return <SchemaSummary rows={rows} code={postJsonLd(p)} note="Built from this post, nothing to fill in. It updates as you edit." />;
}

const JSONLD_EXAMPLE = `[
  {
    "@type": "HowTo",
    "name": "How to clean an oven",
    "step": [{ "@type": "HowToStep", "text": "Remove the racks." }]
  }
]`;

function ExtraSchemaField({ disabled }: { disabled: boolean }) {
	return (
		<div className="space-y-2 rounded-md border p-3">
			<div className="flex items-center gap-2 text-sm font-medium">
				Extra schema (JSON-LD) <Badge variant="outline" className="font-normal">Admin only</Badge>
			</div>
			<p className="text-sm text-muted-foreground">
				Added to the post's own schema. Use it for things the post doesn't describe yet (a HowTo, a Video, FAQs written in the body).{" "}
				<code>@context</code> is added for you.
			</p>
			<FormField
				name="jsonLd"
				render={({ field }) => (
					<FormItem>
						<FormControl>
							<Textarea rows={10} spellCheck={false} className="font-mono text-xs" placeholder={JSONLD_EXAMPLE} disabled={disabled} {...field} />
						</FormControl>
						<FormDescription>An object or an array of objects, each with an "@type". Test it at search.google.com/test/rich-results.</FormDescription>
						<FormMessage />
					</FormItem>
				)}
			/>
		</div>
	);
}
