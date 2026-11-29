import { zodResolver } from "@hookform/resolvers/zod";
import { useBlocker } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, Loader2, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { publishDraft } from "@/features/site/preview";
import { useFieldArray, useForm, useWatch, type Control, type FieldPath } from "react-hook-form";
import { toast } from "sonner";
import { Badge } from "@/admin/components/ui/badge";
import { Button } from "@/admin/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/admin/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/admin/components/ui/form";
import { Input } from "@/admin/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/admin/components/ui/tabs";
import { Textarea } from "@/admin/components/ui/textarea";
import { useStaff } from "@/admin/hooks/use-staff";
import { CITY_SERVICES, cityInput, type CityInput } from "@/lib/content";
import { ErrorBanner } from "../components/error-banner";
import { ImageField } from "../components/image-field";
import { useCityQuery, useSaveCityMutation } from "../hooks/use-content";
import type { CityDetail } from "../interfaces/content";

const SERVICE_LABELS: Record<(typeof CITY_SERVICES)[number], string> = {
	"standard-cleaning": "Standard Cleaning",
	"deep-cleaning": "Deep Cleaning",
	"commercial-cleaning": "Commercial Cleaning",
	"move-in-out": "Move In / Out",
	"packing-unpacking": "Packing & Unpacking",
	"carpet-cleaning": "Carpet Cleaning",
};
// Mismo orden que las tarjetas de src/components/WhyChooseUs.tsx.
const WHY_LABELS = ["Professional Equipment", "5+ Years of Experience", "Clear, Fair Pricing", "Background-Checked Staff", "Eco-Friendly Sanitization", "Flexible Housekeeping"];

const get = (o: unknown, path: string) => path.split(".").reduce<unknown>((v, k) => (v as Record<string, unknown> | undefined)?.[k], o);

/** Pestaña Content del editor de una página de ciudad (/locations/<slug>). */
export function CityContent({ slug }: { slug: string }) {
	const city = useCityQuery(slug);
	if (city.isPending) return <div className="flex justify-center py-24"><Loader2 className="animate-spin text-muted-foreground" /></div>;
	if (city.isError) return <ErrorBanner error={city.error.message} />;
	return <CityForm key={city.data.updatedAt ?? "original"} city={city.data} />;
}

function CityForm({ city }: { city: CityDetail }) {
	const canEdit = useStaff().can({ content: ["edit"] });
	const save = useSaveCityMutation();
	const [error, setError] = useState<string | null>(null);
	const form = useForm<CityInput>({ resolver: zodResolver(cityInput), defaultValues: city.value, mode: "onTouched" });
	const dirty = form.formState.isDirty;
	useBlocker({ shouldBlockFn: () => dirty && !save.isPending && !window.confirm("You have unsaved changes. Leave anyway?"), enableBeforeUnload: () => dirty });
	const busy = !canEdit || save.isPending;

	// Vista previa en vivo: cada cambio (con 250 ms de pausa) va al iframe, sin guardar.
	const live = useWatch({ control: form.control });
	useEffect(() => {
		const t = setTimeout(() => publishDraft({ cities: { [city.slug]: live as never } }), 250);
		return () => clearTimeout(t);
	}, [JSON.stringify(live)]); // eslint-disable-line react-hooks/exhaustive-deps

	const submit = (body: CityInput) => {
		setError(null);
		save.mutate({ slug: city.slug, body }, { onSuccess: () => toast.success(`${city.name} saved. Live within a minute.`), onError: (e) => setError(e.message) });
	};

	/** Campo de texto con marca "Edited" y botón para volver al texto original. */
	const field = (name: FieldPath<CityInput>, label: string, opts: { rows?: number; help?: string; number?: boolean } = {}) => (
		<FormField
			control={form.control}
			name={name}
			render={({ field: f }) => {
				const original = get(city.defaults, name);
				const changed = JSON.stringify(f.value) !== JSON.stringify(original);
				return (
					<FormItem>
						<div className="flex items-center justify-between gap-2">
							<FormLabel>{label}</FormLabel>
							{changed && (
								<button type="button" disabled={busy} onClick={() => form.setValue(name, original as never, { shouldDirty: true })} className="inline-flex items-center gap-1 text-xs text-pink-700 hover:underline">
									<RotateCcw className="size-3" /> Edited · use original
								</button>
							)}
						</div>
						<FormControl>
							{opts.number ? (
								<Input type="number" min={0} disabled={busy} value={(f.value as number) ?? ""} onChange={(e) => f.onChange(e.target.value === "" ? 0 : Number(e.target.value))} />
							) : opts.rows ? (
								<Textarea rows={opts.rows} disabled={busy} {...f} value={(f.value as string) ?? ""} />
							) : (
								<Input disabled={busy} {...f} value={(f.value as string) ?? ""} />
							)}
						</FormControl>
						{opts.help && <FormDescription>{opts.help}</FormDescription>}
						<FormMessage />
					</FormItem>
				);
			}}
		/>
	);
	const image = (name: "img" | "before" | "after", label: string, help: string) => (
		<FormField control={form.control} name={name} render={({ field: f }) => (
			<FormItem>
				<FormLabel>{label}</FormLabel>
				<ImageField value={f.value} onChange={f.onChange} disabled={busy} />
				<FormDescription>{help}</FormDescription>
				<FormMessage />
			</FormItem>
		)} />
	);

	return (
		<Form {...form}>
			<form onSubmit={form.handleSubmit(submit, () => setError("Some fields need attention (marked in red)."))} className="space-y-6">
				<Tabs defaultValue="hero" orientation="vertical">
					<TabsList className="flex-wrap">
						<TabsTrigger value="hero">Top of page</TabsTrigger>
						<TabsTrigger value="services">Services</TabsTrigger>
						<TabsTrigger value="why">Why us</TabsTrigger>
						<TabsTrigger value="local">Local section</TabsTrigger>
						<TabsTrigger value="faqs">Questions</TabsTrigger>
					</TabsList>

					<TabsContent value="hero" className="mt-4 space-y-4">
						<Card>
							<CardHeader><CardTitle>Headline & intro</CardTitle></CardHeader>
							<CardContent className="space-y-4">
								{field("heroLead", "Headline", { help: `Shown as “<headline> ${city.name}, WA”.` })}
								{field("intro", "Intro paragraph", { rows: 4 })}
								{field("hoods", "Neighborhoods", { help: "Separated by “ · ” (e.g. Capitol Hill · Ballard)." })}
								<div className="grid gap-4 sm:grid-cols-3">
									{field("rating", "Google rating")}
									{field("resp", "Response time")}
									{field("homes", "Homes cleaned", { number: true })}
								</div>
							</CardContent>
						</Card>
						<Card>
							<CardHeader>
								<CardTitle>Before & after photos</CardTitle>
								<CardDescription>The slider at the top of the page. Use two photos of the same room.</CardDescription>
							</CardHeader>
							<CardContent className="grid gap-6">
								<div className="space-y-3">{image("before", "Before", "")}{field("beforeAlt", "Before photo description")}</div>
								<div className="space-y-3">{image("after", "After", "")}{field("afterAlt", "After photo description")}</div>
							</CardContent>
						</Card>
						<Card>
							<CardHeader>
								<CardTitle>Card on the Locations page</CardTitle>
							</CardHeader>
							<CardContent className="space-y-4">
								{image("img", "Photo", "Shown on /locations.")}
								{field("blurb", "Short description", { rows: 2 })}
							</CardContent>
						</Card>
					</TabsContent>

					<TabsContent value="services" className="mt-4">
						<Card>
							<CardHeader><CardTitle>Services in {city.name}</CardTitle></CardHeader>
							<CardContent className="space-y-4">
								{field("servicesIntro", "Section intro", { rows: 3 })}
								{CITY_SERVICES.map((s) => <div key={s}>{field(`serviceNotes.${s}`, SERVICE_LABELS[s], { rows: 2 })}</div>)}
							</CardContent>
						</Card>
					</TabsContent>

					<TabsContent value="why" className="mt-4">
						<Card>
							<CardHeader><CardTitle>Why choose us</CardTitle></CardHeader>
							<CardContent className="space-y-4">
								{field("whyIntro", "Section intro", { rows: 3 })}
								{WHY_LABELS.map((l, i) => <div key={l}>{field(`whyNotes.${i}`, l, { rows: 2 })}</div>)}
							</CardContent>
						</Card>
					</TabsContent>

					<TabsContent value="local" className="mt-4">
						<Card>
							<CardHeader>
								<CardTitle>About {city.name}</CardTitle>
								<CardDescription>What makes cleaning here different: housing, weather, neighborhoods. Unique text per city helps Google.</CardDescription>
							</CardHeader>
							<CardContent className="space-y-4">
								{field("localHeading", "Heading")}
								<Paragraphs control={form.control} disabled={busy} />
							</CardContent>
						</Card>
					</TabsContent>

					<TabsContent value="faqs" className="mt-4">
						<Card>
							<CardHeader>
								<CardTitle>Questions about {city.name}</CardTitle>
								<CardDescription>Shown at the bottom of the page and sent to Google as FAQ schema.</CardDescription>
							</CardHeader>
							<CardContent>
								<CityFaqs control={form.control} disabled={busy} />
							</CardContent>
						</Card>
					</TabsContent>

				</Tabs>

				<ErrorBanner error={error} />
				{canEdit && (
					<div className="sticky bottom-4 flex items-center justify-end gap-3">
						{dirty && <Badge className="border-0 bg-amber-50 text-amber-800">Unsaved changes</Badge>}
						<Button type="submit" disabled={save.isPending || !dirty} className="shadow-lg">
							{save.isPending && <Loader2 className="animate-spin" />} Save {city.name}
						</Button>
					</div>
				)}
			</form>
		</Form>
	);
}

function Paragraphs({ control, disabled }: { control: Control<CityInput>; disabled: boolean }) {
	const values = useWatch({ control, name: "local" }) ?? [];
	return (
		<FormField control={control} name="local" render={({ field }) => (
			<FormItem>
				<FormLabel>Paragraphs</FormLabel>
				<div className="space-y-3">
					{values.map((p, i) => (
						<div key={i} className="flex gap-2">
							<Textarea rows={4} disabled={disabled} value={p} onChange={(e) => field.onChange(values.map((x, j) => (j === i ? e.target.value : x)))} />
							<Button type="button" variant="ghost" size="icon" className="text-destructive" aria-label="Remove paragraph" disabled={disabled || values.length <= 1} onClick={() => field.onChange(values.filter((_, j) => j !== i))}>
								<Trash2 />
							</Button>
						</div>
					))}
				</div>
				<Button type="button" variant="outline" size="sm" disabled={disabled || values.length >= 6} onClick={() => field.onChange([...values, ""])}>
					<Plus /> Add paragraph
				</Button>
				<FormMessage />
			</FormItem>
		)} />
	);
}

function CityFaqs({ control, disabled }: { control: Control<CityInput>; disabled: boolean }) {
	const { fields, append, remove, move } = useFieldArray({ control, name: "faqs" });
	return (
		<div className="space-y-3">
			{fields.map((f, i) => (
				<div key={f.id} className="space-y-2 rounded-md border p-3">
					<div className="flex items-center justify-between">
						<span className="text-xs font-medium text-muted-foreground">Question {i + 1}</span>
						<div className="flex">
							<Button type="button" variant="ghost" size="icon" className="size-8" aria-label="Move up" disabled={disabled || i === 0} onClick={() => move(i, i - 1)}><ArrowUp /></Button>
							<Button type="button" variant="ghost" size="icon" className="size-8" aria-label="Move down" disabled={disabled || i === fields.length - 1} onClick={() => move(i, i + 1)}><ArrowDown /></Button>
							<Button type="button" variant="ghost" size="icon" className="size-8 text-destructive" aria-label="Remove question" disabled={disabled} onClick={() => remove(i)}><Trash2 /></Button>
						</div>
					</div>
					<FormField control={control} name={`faqs.${i}.q`} render={({ field }) => (
						<FormItem><FormControl><Input placeholder="Question" disabled={disabled} {...field} /></FormControl><FormMessage /></FormItem>
					)} />
					<FormField control={control} name={`faqs.${i}.a`} render={({ field }) => (
						<FormItem><FormControl><Textarea rows={3} placeholder="Answer" disabled={disabled} {...field} /></FormControl><FormMessage /></FormItem>
					)} />
				</div>
			))}
			<Button type="button" variant="outline" size="sm" disabled={disabled || fields.length >= 12} onClick={() => append({ q: "", a: "" })}>
				<Plus /> Add question
			</Button>
		</div>
	);
}
