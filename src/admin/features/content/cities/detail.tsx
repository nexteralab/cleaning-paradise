import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useBlocker } from "@tanstack/react-router";
import { ArrowDown, ArrowLeft, ArrowUp, ExternalLink, Loader2, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";
import { useFieldArray, useForm, useWatch, type Control, type FieldPath } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/admin/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/admin/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/admin/components/ui/form";
import { Input } from "@/admin/components/ui/input";
import { Textarea } from "@/admin/components/ui/textarea";
import { useStaff } from "@/admin/hooks/use-staff";
import { CITY_SERVICES, cityInput, type CityInput } from "@/lib/content";
import { ErrorBanner } from "../components/error-banner";
import { ImageField } from "../components/image-field";
import { RevisionHistory } from "../components/revision-history";
import { useCityQuery, usePagesQuery, useSaveCityMutation } from "../hooks/use-content";
import type { CityDetail, PageRow } from "../interfaces/content";
import { PageSeoPanel } from "../pages/components/page-seo-panel";
import { cityWithOverrides } from "@/features/locations/city";
import type { Location } from "@/features/locations/locations-data";
import { cityJsonLd } from "@/features/locations/city-schema";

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

const NAV = [
	["hero", "Headline & intro"],
	["photos", "Before & after"],
	["card", "Locations card"],
	["services", "Services"],
	["why", "Why us"],
	["local", "Local section"],
	["reviews", "Reviews"],
	["faqs", "Questions"],
	["seo", "SEO"],
	["history", "History"],
] as const;

/** CMS › Cities › editor de una ciudad (/locations/<slug>): todo su contenido en una página, como en bison. */
export default function CityDetailPage({ slug }: { slug: string }) {
	const city = useCityQuery(slug);
	const pages = usePagesQuery();
	if (city.isPending || pages.isPending) return <div className="flex justify-center py-24"><Loader2 className="animate-spin text-muted-foreground" /></div>;
	if (city.isError || pages.isError) return <ErrorBanner error={(city.error ?? pages.error)!.message} />;
	const page = pages.data.find((p) => p.path === `/locations/${slug}`);
	if (!page) return <ErrorBanner error={`There is no city at /locations/${slug}.`} />;
	return <CityForm key={city.data.updatedAt ?? "original"} city={city.data} page={page} />;
}

function CityForm({ city, page }: { city: CityDetail; page: PageRow }) {
	const canEdit = useStaff().can({ content: ["edit"] });
	const save = useSaveCityMutation();
	const [error, setError] = useState<string | null>(null);
	const form = useForm<CityInput>({ resolver: zodResolver(cityInput), defaultValues: city.value, mode: "onTouched" });
	const dirty = form.formState.isDirty;
	useBlocker({ shouldBlockFn: () => dirty && !save.isPending && !window.confirm("You have unsaved changes. Leave anyway?"), enableBeforeUnload: () => dirty });
	const busy = !canEdit || save.isPending;
	const live = useWatch({ control: form.control }); // el schema de abajo sigue lo que se escribe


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
		<div className="space-y-6 pb-16">
			<div className="flex flex-wrap items-end justify-between gap-4">
				<div className="space-y-1">
					<Link to="/admin/cities" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
						<ArrowLeft className="size-4" /> Cities
					</Link>
					<div className="flex flex-wrap items-center gap-3">
						<h2 className="text-2xl font-bold tracking-tight">{city.name}</h2>
						{dirty && <span className="text-sm text-amber-600">Unsaved changes</span>}
					</div>
					<p className="text-sm text-muted-foreground">
						cleaningparadisellc.com/locations/{city.slug}
						{city.updatedAt && ` · Last edit ${new Date(city.updatedAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}${city.updatedBy ? ` by ${city.updatedBy}` : ""}`}
					</p>
				</div>
				<div className="flex flex-wrap gap-2">
					<Button asChild variant="outline">
						<a href={`/locations/${city.slug}`} target="_blank" rel="noreferrer"><ExternalLink /> View on site</a>
					</Button>
					{canEdit && (
						<Button type="submit" form="city-form" disabled={save.isPending || !dirty}>
							{save.isPending && <Loader2 className="animate-spin" />} {save.isPending ? "Saving…" : "Save changes"}
						</Button>
					)}
				</div>
			</div>
			<ErrorBanner error={error} />

			<div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
				<div className="min-w-0 space-y-6">
					<Form {...form}>
						<form id="city-form" onSubmit={form.handleSubmit(submit, () => setError("Some fields need attention (marked in red)."))} className="space-y-6">
							<Card id="hero" className="scroll-mt-20">
								<CardHeader><CardTitle>Headline & intro</CardTitle></CardHeader>
								<CardContent className="space-y-4">
									{field("heroLead", "Headline", { help: "The full title. {city} is replaced by the city name, so you can put it anywhere (e.g. “House Cleaning {city} & Maid Service”)." })}
									{field("intro", "Intro paragraph", { rows: 4 })}
									{field("hoods", "Neighborhoods", { help: "Separated by “ · ” (e.g. Capitol Hill · Ballard)." })}
									<div className="grid gap-4 sm:grid-cols-3">
										{field("rating", "Google rating")}
										{field("resp", "Response time")}
										{field("homes", "Homes cleaned", { number: true })}
									</div>
								</CardContent>
							</Card>
							<Card id="photos" className="scroll-mt-20">
								<CardHeader>
									<CardTitle>Before & after photos</CardTitle>
									<CardDescription>The slider at the top of the page. Use two photos of the same room.</CardDescription>
								</CardHeader>
								<CardContent className="grid gap-6">
									<div className="space-y-3">{image("before", "Before", "")}{field("beforeAlt", "Before photo description")}</div>
									<div className="space-y-3">{image("after", "After", "")}{field("afterAlt", "After photo description")}</div>
								</CardContent>
							</Card>
							<Card id="card" className="scroll-mt-20">
								<CardHeader>
									<CardTitle>Card on the Locations page</CardTitle>
								</CardHeader>
								<CardContent className="space-y-4">
									{image("img", "Photo", "Shown on /locations.")}
									{field("blurb", "Short description", { rows: 2 })}
								</CardContent>
							</Card>
							<Card id="services" className="scroll-mt-20">
								<CardHeader><CardTitle>Services in {city.name}</CardTitle></CardHeader>
								<CardContent className="space-y-4">
									{field("servicesIntro", "Section intro", { rows: 3 })}
									{CITY_SERVICES.map((s) => <div key={s}>{field(`serviceNotes.${s}`, SERVICE_LABELS[s], { rows: 2 })}</div>)}
								</CardContent>
							</Card>
							<Card id="why" className="scroll-mt-20">
								<CardHeader><CardTitle>Why choose us</CardTitle></CardHeader>
								<CardContent className="space-y-4">
									{field("whyIntro", "Section intro", { rows: 3 })}
									{WHY_LABELS.map((l, i) => <div key={l}>{field(`whyNotes.${i}`, l, { rows: 2 })}</div>)}
								</CardContent>
							</Card>
							<Card id="local" className="scroll-mt-20">
								<CardHeader>
									<CardTitle>About {city.name}</CardTitle>
									<CardDescription>What makes cleaning here different: housing, weather, neighborhoods. Unique text per city helps Google.</CardDescription>
								</CardHeader>
								<CardContent className="space-y-4">
									{field("localHeading", "Heading")}
									<Paragraphs control={form.control} disabled={busy} />
								</CardContent>
							</Card>
							<Card id="reviews" className="scroll-mt-20">
								<CardHeader>
									<CardTitle>Reviews from {city.name}</CardTitle>
									<CardDescription>Shown in the reviews row of this city page. Up to 8. With none, the page shows the general reviews from Reviews.</CardDescription>
								</CardHeader>
								<CardContent className="space-y-4">
									{field("reviewsTitle", "Section title", { help: "{city} is replaced by the city name." })}
									<CityReviews control={form.control} disabled={busy} />
								</CardContent>
							</Card>
							<Card id="faqs" className="scroll-mt-20">
								<CardHeader>
									<CardTitle>Questions about {city.name}</CardTitle>
									<CardDescription>Shown at the bottom of the page and sent to Google as FAQ schema.</CardDescription>
								</CardHeader>
								<CardContent>
									<CityFaqs control={form.control} disabled={busy} />
								</CardContent>
							</Card>
						</form>
					</Form>
					<Card id="seo" className="scroll-mt-20">
						<CardHeader>
							<CardTitle>SEO</CardTitle>
							<CardDescription>How the page shows up on Google and when shared. Saved on its own.</CardDescription>
						</CardHeader>
						<CardContent>
							<PageSeoPanel key={page.updatedAt ?? "new"} page={page} inline autoSchema={<SchemaSummary slug={city.slug} loc={cityWithOverrides(city.slug, live as never)!} />} />
						</CardContent>
					</Card>
					<Card id="history" className="scroll-mt-20">
						<CardHeader>
							<CardTitle>History</CardTitle>
							<CardDescription>Every saved version of this city's text. Restoring saves it as a new version.</CardDescription>
						</CardHeader>
						<CardContent>
							<RevisionHistory entity="city" entityId={city.slug} />
						</CardContent>
					</Card>
				</div>

				<aside className="hidden space-y-4 lg:sticky lg:top-20 lg:block">
					{canEdit && (
						<Button type="submit" form="city-form" className="w-full" disabled={save.isPending || !dirty}>
							{save.isPending && <Loader2 className="animate-spin" />} {dirty ? "Save changes" : "No unsaved changes"}
						</Button>
					)}
					<Card>
						<CardHeader>
							<CardTitle className="text-sm">On this page</CardTitle>
						</CardHeader>
						<CardContent>
							<nav className="grid text-sm">
								{NAV.map(([k, label]) => (
									<a key={k} href={`#${k}`} className="rounded px-2 py-1 text-muted-foreground hover:bg-muted hover:text-foreground">
										{label}
									</a>
								))}
							</nav>
						</CardContent>
					</Card>
				</aside>
			</div>
		</div>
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

function CityReviews({ control, disabled }: { control: Control<CityInput>; disabled: boolean }) {
	const { fields, append, remove, move } = useFieldArray({ control, name: "reviews" });
	return (
		<div className="space-y-3">
			{fields.map((f, i) => (
				<div key={f.id} className="space-y-2 rounded-md border p-3">
					<div className="flex items-center justify-between">
						<span className="text-xs font-medium text-muted-foreground">Review {i + 1}</span>
						<div className="flex">
							<Button type="button" variant="ghost" size="icon" className="size-8" aria-label="Move up" disabled={disabled || i === 0} onClick={() => move(i, i - 1)}><ArrowUp /></Button>
							<Button type="button" variant="ghost" size="icon" className="size-8" aria-label="Move down" disabled={disabled || i === fields.length - 1} onClick={() => move(i, i + 1)}><ArrowDown /></Button>
							<Button type="button" variant="ghost" size="icon" className="size-8 text-destructive" aria-label="Remove review" disabled={disabled} onClick={() => remove(i)}><Trash2 /></Button>
						</div>
					</div>
					<FormField control={control} name={`reviews.${i}.text`} render={({ field }) => (
						<FormItem><FormControl><Textarea rows={4} placeholder="The review, as written on Google" disabled={disabled} {...field} /></FormControl><FormMessage /></FormItem>
					)} />
					<div className="grid gap-2 sm:grid-cols-2">
						<FormField control={control} name={`reviews.${i}.name`} render={({ field }) => (
							<FormItem><FormControl><Input placeholder="Name (e.g. Sarah M.)" disabled={disabled} {...field} /></FormControl><FormMessage /></FormItem>
						)} />
						<FormField control={control} name={`reviews.${i}.location`} render={({ field }) => (
							<FormItem><FormControl><Input placeholder="Neighborhood (optional, e.g. Ballard)" disabled={disabled} {...field} /></FormControl><FormMessage /></FormItem>
						)} />
					</div>
				</div>
			))}
			<Button type="button" variant="outline" size="sm" disabled={disabled || fields.length >= 8} onClick={() => append({ text: "", name: "", location: "" })}>
				<Plus /> Add review
			</Button>
		</div>
	);
}

/** Lo que la página de la ciudad ya le envía a Google (cityJsonLd), en palabras. El código, plegado. */
function SchemaSummary({ slug, loc }: { slug: string; loc: Location }) {
	const hoods = loc.hoods.split("·").map((h) => h.trim()).filter(Boolean);
	const rows: [string, string][] = [
		["Page", loc.metaTitle],
		["Breadcrumbs", `Locations › ${loc.name}`],
		["Service", `House Cleaning in ${loc.name}, WA`],
		["Areas served", [`${loc.name}, WA`, ...hoods].join(" · ")],
		["Services offered", Object.values(SERVICE_LABELS).join(" · ")],
		["Photos", "Before and after, with their descriptions"],
		["Questions", `${loc.faqs.length} from the Questions section`],
		["Business", "Name, address, phone, hours and rating, from Business info (every page)"],
	];
	return (
		<div className="space-y-2 rounded-md border p-3">
			<div className="text-sm font-medium">Schema the page already sends</div>
			<p className="text-sm text-muted-foreground">Built from this city's text, nothing to fill in. It updates when you edit the fields above.</p>
			<dl className="grid gap-x-4 gap-y-1.5 text-sm sm:grid-cols-[140px_minmax(0,1fr)]">
				{rows.map(([k, v]) => (
					<div key={k} className="contents">
						<dt className="text-muted-foreground">{k}</dt>
						<dd className="min-w-0">{v}</dd>
					</div>
				))}
			</dl>
			<details>
				<summary className="cursor-pointer text-xs text-primary">View code</summary>
				<pre className="mt-2 max-h-80 overflow-y-auto rounded bg-muted p-3 font-mono text-xs break-all whitespace-pre-wrap">{JSON.stringify(cityJsonLd(slug, loc, true), null, 2)}</pre>
			</details>
		</div>
	);
}
