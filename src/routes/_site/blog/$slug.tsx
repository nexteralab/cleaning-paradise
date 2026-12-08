import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Calendar, Clock, User } from "lucide-react";
import { categoryIcon, formatDate, cardCover } from "@/lib/blog";
import JsonLd from "@/components/JsonLd";
import { getBlogPost } from "@/features/blog/posts";
import { postJsonLd } from "@/features/blog/post-schema";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/_site/blog/$slug")({
	loader: async ({ params }) => {
		const data = await getBlogPost({ data: params.slug });
		if (!data) throw notFound();
		return data;
	},
	head: ({ loaderData, params }) => {
		if (!loaderData) return {};
		const { post } = loaderData;
		const image = post.og_image || post.cover_url;
		const head = seo({
			title: post.meta_title || `${post.title} | Cleaning Paradise Blog`,
			description: post.meta_description || post.lead,
			path: `/blog/${params.slug}`,
			robots: post.noindex ? "noindex, follow" : undefined,
			og: { type: "article", ...(image ? { image: { url: image, alt: post.cover_alt || post.title } } : {}) },
		});
		// Open Graph de artículo: fecha y sección en las vistas previas (Facebook, LinkedIn, Slack…).
		head.meta.push(
			...(post.published_at ? [{ property: "article:published_time", content: post.published_at }] : []),
			{ property: "article:modified_time", content: post.updated_at },
			{ property: "article:section", content: post.category },
			// ponytail: sin article:tag — TanStack deduplica meta por property y quedaría solo el último; los tags van en keywords del JSON-LD.
		);
		return head;
	},
	component: BlogPostPage,
});

function BlogPostPage() {
	const { post, html, related } = Route.useLoaderData();

	const CategoryIcon = categoryIcon(post.category);

	return (
		<div className="relative w-full overflow-x-clip">
			<JsonLd
				data={postJsonLd({
					...post,
					seoTitle: post.meta_title,
					seoDescription: post.meta_description,
					coverUrl: post.cover_url,
					coverAlt: post.cover_alt,
					ogImage: post.og_image,
					readTimeMinutes: post.read_time_minutes,
					publishedAt: post.published_at,
					updatedAt: post.updated_at,
					jsonLd: post.json_ld,
				})}
			/>
			{/* HERO IMAGE */}
			<section className="px-6 pt-6">
				<div className="relative mx-auto aspect-[16/9] max-h-[520px] w-full max-w-[1080px] overflow-hidden rounded-3xl bg-[#0d1020]">
					<img
						src={post.cover_url ?? "/img/aw1a0547.jpg"}
						alt={post.title}
						className="h-full w-full object-cover opacity-[0.82]"
					/>
					<div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(19,19,32,0.10)_0%,rgba(19,19,32,0.72)_100%)]" />
					<div className="absolute bottom-0 left-0 right-0 p-[clamp(24px,4vw,52px)]">
						<div className="max-w-[860px]">
							<div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[.08em] text-white backdrop-blur-[6px]">
								<CategoryIcon size={12} />
								{post.category}
							</div>
							<h1 className="mb-4 text-pretty font-heading text-[clamp(28px,4vw,58px)] font-normal leading-[1.15] tracking-[-0.02em] text-white">
								{post.title}
							</h1>
							<div className="flex flex-wrap items-center gap-5">
								<div className="flex items-center gap-2 text-[13px] text-white/[.78]">
									<Calendar size={14} />
									{formatDate(post.published_at)}
								</div>
								{post.read_time_minutes != null && (
									<div className="flex items-center gap-2 text-[13px] text-white/[.78]">
										<Clock size={14} />
										{post.read_time_minutes} min read
									</div>
								)}
								<div className="flex items-center gap-2 text-[13px] text-white/[.78]">
									<User size={14} />
									{post.author}
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* ARTICLE BODY */}
			<section className="px-6 py-[clamp(48px,6vw,80px)]">
				<div className="mx-auto max-w-[780px]">
					{/* Back link */}
					<Link
						to="/blog"
						className="mb-10 inline-flex items-center gap-[7px] text-[13.5px] font-semibold text-[#808098] no-underline transition-colors duration-150 hover:text-pink-500"
					>
						<ArrowLeft size={15} />
						Back to Blog
					</Link>

					{/* Lead */}
					<p className="mb-9 text-[clamp(17px,1.6vw,20px)] font-normal leading-[1.8] text-[#3A3A52]">
						{post.lead}
					</p>

					{/* Article body (markdown) */}
					<div className="prose-blog" dangerouslySetInnerHTML={{ __html: html }} />

					{/* CTA card */}
					<div className="mb-[60px] mt-4 flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-[linear-gradient(135deg,#FF50B5_0%,#E0389C_100%)] p-[clamp(28px,4vw,44px)]">
						<div>
							<p className="mb-2 text-[13px] font-bold uppercase tracking-[.1em] text-white/75">
								Ready for a fresh start?
							</p>
							<h3 className="font-heading text-[clamp(22px,2.4vw,30px)] leading-[1.25] text-white">
								Book a Deep Clean
							</h3>
							<p className="mt-2 text-sm leading-[1.6] text-white/[.82]">
								Same-week availability across Greater Seattle.
							</p>
						</div>
						<Link
							to="/contact"
							className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-[26px] py-3.5 text-sm font-bold text-pink-500 no-underline transition-all duration-200 ease-(--ease-out) hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(0,0,0,0.2)]"
						>
							Get a free quote <ArrowRight size={15} />
						</Link>
					</div>

					{/* Tags */}
					{post.tags.length > 0 && (
						<div className="mb-[52px] flex flex-wrap gap-2">
							{post.tags.map((tag) => (
								<span
									key={tag}
									className="rounded-full bg-[#F4F4F8] px-3.5 py-1.5 text-xs font-semibold text-[#808098]"
								>
									{tag}
								</span>
							))}
						</div>
					)}

					{/* Divider */}
					<div className="mb-[52px] border-t border-ink-200" />

					{/* More articles */}
					<h3 className="mb-6 text-lg font-semibold tracking-[-0.01em] text-ink-900">
						More from the blog
					</h3>
					<div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-5">
						{related.map((rel) => (
							<Link
								key={rel.slug}
								to="/blog/$slug"
								params={{ slug: rel.slug }}
								className="flex flex-col gap-3 no-underline transition-transform duration-[250ms] ease-(--ease-out) hover:-translate-y-1"
							>
								<div className="h-[180px] w-full overflow-hidden rounded-2xl bg-[#f0f0f5]">
									<img loading="lazy"
										src={cardCover(rel.cover_url)}
										alt={rel.title}
										className="block h-full w-full object-cover"
									/>
								</div>
								<div>
									<div
										className={`mb-1.5 text-[11px] font-bold uppercase tracking-[.06em] ${
											rel.accent === "pink" ? "text-pink-500" : "text-blue-600"
										}`}
									>
										{rel.category}
									</div>
									<p className="font-heading text-lg leading-[1.35] text-ink-900">
										{rel.title}
									</p>
								</div>
							</Link>
						))}
					</div>
				</div>
			</section>
		</div>
	);
}

