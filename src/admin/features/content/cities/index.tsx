import type { ColumnDef } from "@tanstack/react-table";
import { Link } from "@tanstack/react-router";
import { ExternalLink, Pencil } from "lucide-react";
import { useMemo } from "react";
import { DataTable } from "@/admin/components/data-table/data-table";
import { Heading } from "@/admin/components/layout/heading";
import { Badge } from "@/admin/components/ui/badge";
import { Button } from "@/admin/components/ui/button";
import { useStaff } from "@/admin/hooks/use-staff";
import { ErrorBanner } from "../components/error-banner";
import { useCitiesQuery } from "../hooks/use-content";
import type { CityListRow } from "../interfaces/content";

/** CMS › Cities: las 9 páginas /locations/<ciudad>. Cada una se edita en su propio editor. */
export default function CitiesPage() {
	const cities = useCitiesQuery();
	const canEdit = useStaff().can({ content: ["edit"] });

	const columns = useMemo<ColumnDef<CityListRow>[]>(
		() => [
			{
				id: "city",
				header: "City",
				cell: ({ row: { original: c } }) => (
					<div className="flex items-center gap-3">
						<img src={c.img} alt="" className="size-10 rounded-md object-cover" />
						<div className="grid leading-tight">
							<Link to="/admin/cities/$slug" params={{ slug: c.slug }} className="font-medium hover:text-primary">
								{c.name}
							</Link>
							<a href={`/locations/${c.slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary">
								/locations/{c.slug} <ExternalLink className="size-3" />
							</a>
						</div>
					</div>
				),
			},
			{
				id: "edited",
				header: "Text",
				cell: ({ row: { original: c } }) =>
					c.edited ? <Badge className="border-0 bg-pink-50 text-pink-700">{c.edited} edited</Badge> : <span className="text-xs text-muted-foreground">Original</span>,
			},
			{
				id: "updated",
				header: "Last edit",
				cell: ({ row: { original: c } }) =>
					c.updatedAt ? (
						<div className="grid leading-tight">
							<span className="whitespace-nowrap">{new Date(c.updatedAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}</span>
							{c.updatedBy && <span className="text-xs text-muted-foreground">{c.updatedBy}</span>}
						</div>
					) : (
						<span className="text-muted-foreground">—</span>
					),
			},
			{
				id: "actions",
				cell: ({ row: { original: c } }) => (
					<div className="text-right">
						<Button asChild variant="ghost" size="sm">
							<Link to="/admin/cities/$slug" params={{ slug: c.slug }}>
								<Pencil /> {canEdit ? "Edit" : "View"}
							</Link>
						</Button>
					</div>
				),
			},
		],
		[canEdit],
	);

	return (
		<div className="space-y-6">
			<Heading title="Cities" description="The city pages at /locations/<city>. Open one to edit its text, photos, reviews, questions and SEO." />
			{cities.isError ? (
				<ErrorBanner error={cities.error.message} />
			) : (
				<DataTable columns={columns} data={cities.data ?? []} searchValue="" isLoading={cities.isPending} getRowId={(c) => c.slug} />
			)}
		</div>
	);
}
