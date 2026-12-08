import type { ColumnDef } from "@tanstack/react-table";
import { Link, useNavigate } from "@tanstack/react-router";
import { ExternalLink, FileText, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { DataTable } from "@/admin/components/data-table/data-table";
import { Heading } from "@/admin/components/layout/heading";
import { Badge } from "@/admin/components/ui/badge";
import { Button } from "@/admin/components/ui/button";
import { Input } from "@/admin/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/admin/components/ui/tabs";
import { useStaff } from "@/admin/hooks/use-staff";
import { ErrorBanner } from "../components/error-banner";
import { usePagesQuery } from "../hooks/use-content";
import type { PageRow } from "../interfaces/content";
import { pageParts } from "./editor";
import { PageSeoDialog } from "./components/page-seo-dialog";

const GROUPS = ["All", "Main", "Services", "Checklists", "Legal"] as const;
const customized = (p: PageRow) => !!(p.seoTitle || p.seoDescription || p.ogImage || p.noindex || p.jsonLd.length);

/** CMS › Pages: todas las URLs del sitio. Cada una se edita en su editor (contenido, preguntas, SEO). */
export default function PagesSeoPage() {
	const pages = usePagesQuery();
	const canEdit = useStaff().can({ content: ["edit"] });
	const [group, setGroup] = useState<(typeof GROUPS)[number]>("All");
	const [query, setQuery] = useState("");
	const navigate = useNavigate();
	const [seoPath, setSeoPath] = useState<string | null>(null);
	const seoPage = pages.data?.find((p) => p.path === seoPath);
	const open = (p: PageRow) => (pageParts(p).editable ? navigate({ to: "/admin/pages/edit", search: { path: p.path } }) : setSeoPath(p.path));

	const rows = useMemo(() => {
		const q = query.trim().toLowerCase();
		// Las páginas de ciudad viven en CMS › Cities.
		return (pages.data ?? []).filter(
			(p) => !pageParts(p).city && (group === "All" || p.group === group) && (!q || [p.name, p.path, p.seoTitle || p.title].some((v) => v.toLowerCase().includes(q))),
		);
	}, [pages.data, group, query]);

	const columns = useMemo<ColumnDef<PageRow>[]>(
		() => [
			{
				id: "page",
				header: "Page",
				cell: ({ row: { original: p } }) => (
					<div className="grid max-w-72 leading-tight">
						<button type="button" className="truncate text-left font-medium hover:text-primary" onClick={() => open(p)}>
							{p.name}
						</button>
						<a href={p.path} target="_blank" rel="noreferrer" className="inline-flex min-w-0 items-center gap-1 text-xs text-muted-foreground hover:text-primary">
							<span className="truncate">{p.path}</span> <ExternalLink className="size-3" />
						</a>
					</div>
				),
			},
			{
				id: "edits",
				header: "What you can edit",
				cell: ({ row: { original: p } }) => {
					const { city, questions, sections } = pageParts(p);
					return <span className="text-xs text-muted-foreground">{[sections && "Sections", city && "Content", questions && "Questions", "SEO"].filter(Boolean).join(" · ")}</span>;
				},
			},
			{
				id: "title",
				header: "Title on Google",
				cell: ({ row: { original: p } }) => (
					<div className="grid w-64 leading-tight">
						<span className="truncate" title={p.seoTitle || p.title}>{p.seoTitle || p.title}</span>
						<span className="text-xs text-muted-foreground">{p.seoTitle ? "Custom" : "Default from the site"}</span>
					</div>
				),
			},
			{
				id: "status",
				header: "Google",
				cell: ({ row: { original: p } }) =>
					p.noindex ? <Badge className="border-0 bg-amber-50 text-amber-800">Hidden</Badge> : <Badge className="border-0 bg-emerald-50 text-emerald-800">Indexed</Badge>,
			},
			{
				id: "actions",
				cell: ({ row: { original: p } }) => (
					<div className="text-right">
						<div className="inline-flex gap-2">
							{/* Dos trabajos distintos, como en bison: lo que ve la gente y cómo sale en Google. */}
							{pageParts(p).editable && (
								<Button asChild variant="outline" size="sm">
									<Link to="/admin/pages/edit" search={{ path: p.path }}>
										<FileText /> {canEdit ? "Edit page" : "View page"}
									</Link>
								</Button>
							)}
							<Button variant="outline" size="sm" onClick={() => setSeoPath(p.path)}>
								<Search /> {canEdit ? "Edit SEO" : "View SEO"}
							</Button>
						</div>
					</div>
				),
			},
		],
		[canEdit],
	);

	const custom = (pages.data ?? []).filter(customized).length;

	return (
		<div className="space-y-6">
			<Heading
				title="Pages"
				description="Every page of the website. Open one to edit its content, questions and how it shows up on Google."
				aside={pages.data && <span className="text-sm text-muted-foreground">{custom} customized of {pages.data.length}</span>}
			/>
			<div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
				<Tabs value={group} onValueChange={(v) => setGroup(v as (typeof GROUPS)[number])}>
					<TabsList className="flex-wrap">
						{GROUPS.map((g) => (
							<TabsTrigger key={g} value={g}>
								{g}
							</TabsTrigger>
						))}
					</TabsList>
				</Tabs>
				<div className="relative lg:w-72">
					<Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
					<Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search pages…" className="pl-8" />
				</div>
			</div>
			{pages.isError ? (
				<ErrorBanner error={pages.error.message} />
			) : (
				<DataTable columns={columns} data={rows} searchValue="" isLoading={pages.isPending} getRowId={(p) => p.path} />
			)}
			{seoPage && <PageSeoDialog open={!!seoPage} onOpenChange={(o) => !o && setSeoPath(null)} page={seoPage} />}
		</div>
	);
}
