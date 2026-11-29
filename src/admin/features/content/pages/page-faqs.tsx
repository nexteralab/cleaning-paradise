import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { publishDraft } from "@/features/site/preview";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { RichText } from "@/components/RichText";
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
import { faqInput } from "@/lib/content";
import { ErrorBanner } from "../components/error-banner";
import { useDeleteFaqMutation, useFaqsQuery, useReorderFaqsMutation, useSaveFaqMutation } from "../hooks/use-content";
import type { Faq } from "../interfaces/content";
import { moved, RowControls } from "../components/list-controls";

const LINK = "font-semibold text-pink-600 underline-offset-2 hover:underline";

/** Pestaña Questions del editor de página. Las respuestas también alimentan el schema FAQPage que lee Google. */
export function PageFaqs({ page }: { page: string }) {
	const data = useFaqsQuery();
	const canEdit = useStaff().can({ content: ["edit"] });
	const reorder = useReorderFaqsMutation();
	const del = useDeleteFaqMutation();
	const [editing, setEditing] = useState<Faq | "new" | null>(null);
	const [deleting, setDeleting] = useState<Faq | null>(null);
	const rows = (data.data?.faqs ?? []).filter((f) => f.page === page);
	// Vista previa: lo de la base se ve en el sitio con hasta 1 min de caché; el preview lo muestra ya.
	const visible = JSON.stringify(rows.filter((f) => f.published).map((f) => ({ q: f.question, a: f.answer })));
	useEffect(() => {
		if (data.data) publishDraft({ faqs: { [page]: JSON.parse(visible) } });
	}, [visible, page, !!data.data]); // eslint-disable-line react-hooks/exhaustive-deps

	return (
		<div className="space-y-4">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<p className="text-sm text-muted-foreground">Shown in the FAQ section of this page, in this order. Google can show them in search results.</p>
				{canEdit && (
					<Button onClick={() => setEditing("new")}>
						<Plus /> Add question
					</Button>
				)}
			</div>
			{data.isError ? (
				<ErrorBanner error={data.error.message} />
			) : data.isPending ? (
				<Skeleton className="h-64" />
			) : (
				<div className="divide-y rounded-md border">
					{rows.map((f, i) => (
						<div key={f.id} className="flex items-start gap-3 p-3">
							<div className="min-w-0 flex-1">
								<div className="flex flex-wrap items-center gap-2">
									<span className="font-medium">{f.question}</span>
									{!f.published && <Badge className="border-0 bg-muted text-muted-foreground">Hidden</Badge>}
								</div>
								<p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">
									<RichText md={f.answer} linkClassName={LINK} />
								</p>
							</div>
							{canEdit && (
								<RowControls
									index={i}
									count={rows.length}
									disabled={reorder.isPending}
									onMove={(from, to) => reorder.mutate(moved(rows, from, to).map((x) => x.id))}
									onEdit={() => setEditing(f)}
									onDelete={() => setDeleting(f)}
								/>
							)}
						</div>
					))}
					{!rows.length && <p className="p-8 text-center text-sm text-muted-foreground">No questions on this page. The FAQ section is hidden until you add one.</p>}
				</div>
			)}
			<FaqDialog faq={editing} page={page} onClose={() => setEditing(null)} />
			<ConfirmDialog
				open={!!deleting}
				onOpenChange={(o) => !o && setDeleting(null)}
				destructive
				title="Delete this question?"
				desc={deleting?.question ?? ""}
				confirmText="Delete"
				isLoading={del.isPending}
				handleConfirm={() => deleting && del.mutate(deleting.id, { onSuccess: () => (toast.success("Question deleted"), setDeleting(null)), onError: (e) => toast.error(e.message) })}
			/>
		</div>
	);
}

type FormIn = z.input<typeof faqInput>;
type FormOut = z.output<typeof faqInput>;

function FaqDialog({ faq, page, onClose }: { faq: Faq | "new" | null; page: string; onClose: () => void }) {
	const save = useSaveFaqMutation();
	const [error, setError] = useState<string | null>(null);
	const form = useForm<FormIn, unknown, FormOut>({ resolver: zodResolver(faqInput), mode: "onTouched" });
	const editing = faq && faq !== "new" ? faq : null;
	const answer = useWatch({ control: form.control, name: "answer" });

	useEffect(() => {
		if (!faq) return;
		setError(null);
		form.reset(editing ? { page: editing.page, question: editing.question, answer: editing.answer, published: editing.published } : { page, question: "", answer: "", published: true });
	}, [faq]); // eslint-disable-line react-hooks/exhaustive-deps

	const submit = (body: FormOut) =>
		save.mutate({ id: editing?.id, body }, { onSuccess: () => (toast.success("Question saved"), onClose()), onError: (e) => setError(e.message) });

	return (
		<Dialog open={!!faq} onOpenChange={(o) => !o && !save.isPending && onClose()}>
			<DialogContent className="sm:max-w-xl">
				<DialogHeader>
					<DialogTitle>{editing ? "Edit question" : "Add question"}</DialogTitle>
					<DialogDescription>Write it the way customers ask it. Google can show these questions in search results.</DialogDescription>
				</DialogHeader>
				<Form {...form}>
					<form onSubmit={form.handleSubmit(submit)} className="space-y-4">
						<FormField control={form.control} name="question" render={({ field }) => (
							<FormItem><FormLabel>Question</FormLabel><FormControl><Input placeholder="Do you bring your own supplies?" {...field} /></FormControl><FormMessage /></FormItem>
						)} />
						<FormField control={form.control} name="answer" render={({ field }) => (
							<FormItem>
								<FormLabel>Answer</FormLabel>
								<FormControl><Textarea rows={6} {...field} /></FormControl>
								<FormDescription>
									Link to a page: <code>[get a free quote](/contact)</code>. Bold: <code>**text**</code>.
								</FormDescription>
								<FormMessage />
							</FormItem>
						)} />
						{answer && (
							<div className="rounded-md border bg-muted/30 p-3 text-sm leading-relaxed">
								<div className="mb-1 text-xs font-medium text-muted-foreground">Preview</div>
								<RichText md={answer} linkClassName={LINK} />
							</div>
						)}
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
