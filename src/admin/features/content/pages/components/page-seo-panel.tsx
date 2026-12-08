import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { toast } from "sonner";
import { Badge } from "@/admin/components/ui/badge";
import { Button } from "@/admin/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/admin/components/ui/form";
import { Textarea } from "@/admin/components/ui/textarea";
import { useStaff } from "@/admin/hooks/use-staff";
import { pageSeo } from "@/lib/content";
import { ErrorBanner } from "../../components/error-banner";
import { SeoFields } from "../../components/seo-fields";
import { useUpdatePageMutation } from "../../hooks/use-content";
import type { PageRow } from "../../interfaces/content";

type FormIn = z.input<typeof pageSeo>;
type FormOut = z.output<typeof pageSeo>;

const values = (p: PageRow): FormIn => ({
	seoTitle: p.seoTitle,
	seoDescription: p.seoDescription,
	ogImage: p.ogImage,
	noindex: p.noindex,
	jsonLd: p.jsonLd.length ? JSON.stringify(p.jsonLd, null, 2) : "",
});

const JSONLD_EXAMPLE = `[
  {
    "@type": "Service",
    "name": "Deep cleaning",
    "provider": { "@id": "https://cleaningparadisellc.com/#business" }
  }
]`;

/** Formulario SEO de una página (va dentro de PageSeoDialog): Google y redes; el admin además ve noindex y JSON-LD. */
/** `inline`: dentro de una tarjeta (CMS › Cities) en vez del diálogo. `autoSchema`: lo que la página ya envía, arriba de "Extra schema". */
export function PageSeoPanel({ page, onSaved, inline, autoSchema }: { page: PageRow; onSaved?: () => void; inline?: boolean; autoSchema?: React.ReactNode }) {
	const { can } = useStaff();
	const canEdit = can({ content: ["edit"] });
	const technical = can({ seo: ["technical"] });
	const save = useUpdatePageMutation();
	const [error, setError] = useState<string | null>(null);
	const form = useForm<FormIn, unknown, FormOut>({ resolver: zodResolver(pageSeo), defaultValues: values(page), mode: "onTouched" });
	const busy = !canEdit || save.isPending;

	const submit = (body: FormOut) => {
		setError(null);
		save.mutate(
			{ path: page.path, body },
			{
				onSuccess: () => {
					form.reset(form.getValues());
					toast.success("SEO saved. Live on the site within a minute.");
					onSaved?.();
				},
				onError: (e) => setError(e.message),
			},
		);
	};

	return (
		<Form {...form}>
			<form onSubmit={form.handleSubmit(submit)} className="space-y-4">
				<SeoFields path={page.path} defaultTitle={page.title} defaultDescription={page.description} disabled={busy} technical={technical} />
				{autoSchema}
				{technical && (
					<div className="space-y-2 rounded-md border p-3">
						<div className="flex items-center gap-2 text-sm font-medium">
							Extra schema (JSON-LD) <Badge variant="outline" className="font-normal">Admin only</Badge>
						</div>
						<p className="text-sm text-muted-foreground">
								The page already ships its own schema (business, breadcrumbs, FAQs, services). Add nodes here only when Google needs something the page
								doesn't describe. <code>@context</code> is added for you.
						</p>
							<FormField
								control={form.control}
								name="jsonLd"
								render={({ field }) => (
									<FormItem>
										<FormControl>
											<Textarea rows={10} spellCheck={false} className="font-mono text-xs" placeholder={JSONLD_EXAMPLE} disabled={busy} {...field} />
										</FormControl>
										<FormDescription>An object or an array of objects, each with an "@type". Test it at search.google.com/test/rich-results.</FormDescription>
										<FormMessage />
									</FormItem>
								)}
							/>
					</div>
				)}
				<ErrorBanner error={error} />
				{canEdit && (
					// En el diálogo, fijo abajo: Guardar siempre a la vista.
					<div className={inline ? "flex justify-end" : "sticky bottom-0 -mx-6 flex justify-end border-t bg-background px-6 py-4"}>
						<Button type="submit" disabled={save.isPending || !form.formState.isDirty}>
							{save.isPending && <Loader2 className="animate-spin" />} Save SEO
						</Button>
					</div>
				)}
			</form>
		</Form>
	);
}
