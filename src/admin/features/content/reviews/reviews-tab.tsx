import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { ConfirmDialog } from "@/admin/components/confirm-dialog";
import { Badge } from "@/admin/components/ui/badge";
import { Button } from "@/admin/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/admin/components/ui/dialog";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/admin/components/ui/form";
import { Input } from "@/admin/components/ui/input";
import { Skeleton } from "@/admin/components/ui/skeleton";
import { Switch } from "@/admin/components/ui/switch";
import { Textarea } from "@/admin/components/ui/textarea";
import { useStaff } from "@/admin/hooks/use-staff";
import { reviewInput } from "@/lib/content";
import { ErrorBanner } from "../components/error-banner";
import { useDeleteReviewMutation, useReorderReviewsMutation, useReviewsQuery, useSaveReviewMutation } from "../hooks/use-content";
import type { Review } from "../interfaces/content";
import { moved, RowControls } from "../components/list-controls";

/** Reseñas del carrusel que sale en home, servicios, ciudades, about y contacto. */
export function ReviewsTab() {
	const list = useReviewsQuery();
	const canEdit = useStaff().can({ content: ["edit"] });
	const reorder = useReorderReviewsMutation();
	const del = useDeleteReviewMutation();
	const [editing, setEditing] = useState<Review | "new" | null>(null);
	const [deleting, setDeleting] = useState<Review | null>(null);
	const rows = list.data ?? [];

	return (
		<div className="space-y-4">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<p className="text-sm text-muted-foreground">
					Shown as a scrolling row of cards. Copy them word for word from Google so they stay real. {rows.filter((r) => r.published).length} visible.
				</p>
				{canEdit && (
					<Button onClick={() => setEditing("new")}>
						<Plus /> Add review
					</Button>
				)}
			</div>
			{list.isError ? (
				<ErrorBanner error={list.error.message} />
			) : list.isPending ? (
				<Skeleton className="h-64" />
			) : (
				<div className="divide-y rounded-md border">
					{rows.map((r, i) => (
						<div key={r.id} className="flex items-start gap-3 p-3">
							<div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{r.initials}</div>
							<div className="min-w-0 flex-1">
								<div className="flex flex-wrap items-center gap-2">
									<span className="font-medium">{r.name}</span>
									<span className="text-xs text-muted-foreground">{r.location}</span>
									{!r.published && <Badge className="border-0 bg-muted text-muted-foreground">Hidden</Badge>}
								</div>
								<p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{r.text}</p>
							</div>
							{canEdit && (
								<RowControls
									index={i}
									count={rows.length}
									disabled={reorder.isPending}
									onMove={(from, to) => reorder.mutate(moved(rows, from, to).map((x) => x.id))}
									onEdit={() => setEditing(r)}
									onDelete={() => setDeleting(r)}
								/>
							)}
						</div>
					))}
					{!rows.length && <p className="p-8 text-center text-sm text-muted-foreground">No reviews yet. The carousel is hidden until you add one.</p>}
				</div>
			)}
			<ReviewDialog review={editing} onClose={() => setEditing(null)} />
			<ConfirmDialog
				open={!!deleting}
				onOpenChange={(o) => !o && setDeleting(null)}
				destructive
				title={`Delete ${deleting?.name}'s review?`}
				desc="It disappears from the site. To keep it but stop showing it, edit it and turn off “Show on the site”."
				confirmText="Delete review"
				isLoading={del.isPending}
				handleConfirm={() => deleting && del.mutate(deleting.id, { onSuccess: () => (toast.success("Review deleted"), setDeleting(null)), onError: (e) => toast.error(e.message) })}
			/>
		</div>
	);
}

type FormIn = z.input<typeof reviewInput>;
type FormOut = z.output<typeof reviewInput>;

function ReviewDialog({ review, onClose }: { review: Review | "new" | null; onClose: () => void }) {
	const save = useSaveReviewMutation();
	const [error, setError] = useState<string | null>(null);
	const form = useForm<FormIn, unknown, FormOut>({ resolver: zodResolver(reviewInput), mode: "onTouched" });
	const editing = review && review !== "new" ? review : null;

	useEffect(() => {
		if (!review) return;
		setError(null);
		form.reset(editing ? { name: editing.name, initials: editing.initials, location: editing.location, text: editing.text, published: editing.published } : { name: "", initials: "", location: "Greater Seattle, WA", text: "", published: true });
	}, [review]); // eslint-disable-line react-hooks/exhaustive-deps

	const submit = (body: FormOut) =>
		save.mutate(
			{ id: editing?.id, body },
			{ onSuccess: () => (toast.success(editing ? "Review saved" : "Review added"), onClose()), onError: (e) => setError(e.message) },
		);

	return (
		<Dialog open={!!review} onOpenChange={(o) => !o && !save.isPending && onClose()}>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle>{editing ? "Edit review" : "Add review"}</DialogTitle>
					<DialogDescription className="flex items-center gap-1">
						<Star className="size-3.5 fill-amber-400 text-amber-400" /> Shown with 5 stars and the Google logo.
					</DialogDescription>
				</DialogHeader>
				<Form {...form}>
					<form onSubmit={form.handleSubmit(submit)} className="space-y-4">
						<div className="grid grid-cols-[1fr_88px] gap-3">
							<FormField control={form.control} name="name" render={({ field }) => (
								<FormItem><FormLabel>Customer</FormLabel><FormControl><Input placeholder="Melissa H." {...field} /></FormControl><FormMessage /></FormItem>
							)} />
							<FormField control={form.control} name="initials" render={({ field }) => (
								<FormItem><FormLabel>Initials</FormLabel><FormControl><Input placeholder="Auto" maxLength={4} {...field} /></FormControl></FormItem>
							)} />
						</div>
						<FormField control={form.control} name="location" render={({ field }) => (
							<FormItem><FormLabel>City</FormLabel><FormControl><Input placeholder="Bellevue, WA" {...field} /></FormControl><FormMessage /></FormItem>
						)} />
						<FormField control={form.control} name="text" render={({ field }) => (
							<FormItem><FormLabel>Review</FormLabel><FormControl><Textarea rows={6} {...field} /></FormControl><FormDescription>Paste it exactly as written on Google.</FormDescription><FormMessage /></FormItem>
						)} />
						<FormField control={form.control} name="published" render={({ field }) => (
							<FormItem className="flex items-center justify-between rounded-md border p-3">
								<FormLabel>Show on the site</FormLabel>
								<FormControl><Switch checked={!!field.value} onCheckedChange={field.onChange} /></FormControl>
							</FormItem>
						)} />
						<ErrorBanner error={error} />
						<DialogFooter>
							<Button type="button" variant="outline" onClick={onClose} disabled={save.isPending}>Cancel</Button>
							<Button type="submit" disabled={save.isPending}>{save.isPending && <Loader2 className="animate-spin" />} Save</Button>
						</DialogFooter>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	);
}
