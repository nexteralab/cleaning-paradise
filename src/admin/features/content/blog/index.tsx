import { Link } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import { ExternalLink, ImageIcon, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { DataTable } from "@/admin/components/data-table/data-table";
import { Heading } from "@/admin/components/layout/heading";
import { Button } from "@/admin/components/ui/button";
import { Input } from "@/admin/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/admin/components/ui/tabs";
import { useStaff } from "@/admin/hooks/use-staff";
import { ErrorBanner } from "../components/error-banner";
import { usePostsQuery } from "../hooks/use-content";
import type { PostListRow } from "../interfaces/content";
import { formatWhen } from "../utils/revisions";
import { PostStatusBadge } from "./components/post-status-badge";
import { postState, type PostState } from "./utils/post-status";

/** CMS › Blog: todos los posts (borradores, programados, publicados). */
export default function BlogPage() {
	const posts = usePostsQuery();
	const canEdit = useStaff().can({ content: ["edit"] });
	const [tab, setTab] = useState<PostState | "all">("all");
	const [q, setQ] = useState("");
	const all = posts.data ?? [];
	const count = (s: PostState) => all.filter((p) => postState(p) === s).length;

	const rows = useMemo(() => {
		const s = q.trim().toLowerCase();
		return all.filter((p) => (tab === "all" || postState(p) === tab) && (!s || [p.title, p.slug, p.category].some((v) => v.toLowerCase().includes(s))));
	}, [all, tab, q]);

	const columns = useMemo<ColumnDef<PostListRow>[]>(
		() => [
			{
				id: "post",
				header: "Post",
				cell: ({ row: { original: p } }) => (
					<Link to="/admin/blog/$postId" params={{ postId: p.id }} className="flex items-center gap-3 hover:text-primary">
						<div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted">
							{p.coverUrl ? <img src={`${p.coverUrl}${p.coverUrl.startsWith("/blog-img/") ? "?w=800" : ""}`} alt="" className="size-full object-cover" /> : <ImageIcon className="size-4 text-muted-foreground" />}
						</div>
						<div className="grid min-w-0 leading-tight">
							<span className="line-clamp-1 font-medium">{p.title}</span>
							<span className="truncate text-xs text-muted-foreground">/blog/{p.slug}</span>
						</div>
					</Link>
				),
			},
			{ id: "category", header: "Category", cell: ({ row }) => <span className="text-muted-foreground">{row.original.category || "—"}</span> },
			{ id: "status", header: "Status", cell: ({ row }) => <PostStatusBadge post={row.original} /> },
			{
				id: "date",
				header: "Publish date",
				cell: ({ row: { original: p } }) => <span className="whitespace-nowrap text-muted-foreground">{p.published ? formatWhen(p.publishedAt) : "—"}</span>,
			},
			{
				id: "edited",
				header: "Last edit",
				cell: ({ row: { original: p } }) => (
					<div className="grid leading-tight">
						<span className="whitespace-nowrap">{formatWhen(p.updatedAt)}</span>
						<span className="text-xs text-muted-foreground">{p.updatedBy ?? ""}</span>
					</div>
				),
			},
			{
				id: "view",
				cell: ({ row: { original: p } }) =>
					postState(p) === "published" && (
						<Button asChild variant="ghost" size="icon" className="size-8" aria-label="View on site">
							<a href={`/blog/${p.slug}`} target="_blank" rel="noreferrer">
								<ExternalLink />
							</a>
						</Button>
					),
			},
		],
		[],
	);

	return (
		<div className="space-y-6">
			<div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
				<Heading title="Blog" description="Write, schedule and publish posts. Drafts are only visible here." />
				{canEdit && (
					<Button asChild>
						<Link to="/admin/blog/new">
							<Plus /> New post
						</Link>
					</Button>
				)}
			</div>
			<div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
				<Tabs value={tab} onValueChange={(v) => setTab(v as PostState | "all")}>
					<TabsList>
						<TabsTrigger value="all">All</TabsTrigger>
						<TabsTrigger value="published">Published {!!count("published") && <span className="ml-1 text-xs text-muted-foreground">{count("published")}</span>}</TabsTrigger>
						<TabsTrigger value="scheduled">Scheduled {!!count("scheduled") && <span className="ml-1 text-xs text-muted-foreground">{count("scheduled")}</span>}</TabsTrigger>
						<TabsTrigger value="draft">Drafts {!!count("draft") && <span className="ml-1 text-xs text-muted-foreground">{count("draft")}</span>}</TabsTrigger>
					</TabsList>
				</Tabs>
				<div className="relative lg:w-72">
					<Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
					<Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search posts…" className="pl-8" />
				</div>
			</div>
			{posts.isError ? <ErrorBanner error={posts.error.message} /> : <DataTable columns={columns} data={rows} searchValue="" isLoading={posts.isPending} getRowId={(p) => p.id} />}
		</div>
	);
}
