import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { ArrowDownRight, ArrowUpRight, CircleAlert, CircleCheck, CircleX, Filter, Loader2, Minus, RefreshCw, X } from "lucide-react";
import { useState } from "react";
import { Heading } from "@/admin/components/layout/heading";
import { Badge } from "@/admin/components/ui/badge";
import { Button } from "@/admin/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/admin/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/admin/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/admin/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/admin/components/ui/tabs";
import { api } from "@/admin/lib/api";
import { cn } from "@/admin/lib/utils";
import { ErrorBanner } from "@/admin/features/content/components/error-banner";
import {
	DIMENSIONS,
	DIMENSION_KEYS,
	RANGES,
	type Dimension,
	type PageRow,
	type RangeKey,
	type Realtime,
	type Report,
	type ReportQuery,
	type ReportResponse,
	type SessionRow,
	type Totals,
} from "@/lib/site-analytics";
import { Heatmap, ShareBar, TrendChart, type Metric } from "./charts";
import { LEAD_FORMS, countryName, delta, derived, flag, fmtDuration, fmtInt, fmtPct, langName, pointLabel, ratio, shortTitle } from "./format";

// CMS › Analytics: una sola vista. Filtros arriba (rango + los que se agregan haciendo clic en
// cualquier fila); todo lo de abajo responde al mismo recorte. Los filtros viven en la URL.

const NONE = "(none)";

export default function AnalyticsPage({ search }: { search: ReportQuery }) {
	const navigate = useNavigate({ from: "/admin/analytics" });
	const setSearch = (patch: Partial<ReportQuery>) => navigate({ search: (s) => ({ ...s, ...patch }), replace: true });
	const addFilter = (dim: Dimension, value: string) => setSearch({ [dim]: value || NONE });

	const report = useQuery({
		queryKey: ["analytics", search],
		queryFn: () => api<ReportResponse>("/admin/analytics", { query: search }),
		placeholderData: keepPreviousData,
		staleTime: 60_000,
	});

	const filters = DIMENSION_KEYS.filter((k) => search[k] !== undefined);
	const data = report.data;

	return (
		<div className="space-y-6">
			<div className="flex flex-wrap items-end justify-between gap-4">
				<Heading
					title="Analytics"
					description="Visits, where they come from and what turns into leads. No cookies: a visitor is one device per day, a visit is one stay on the site."
				/>
				{data?.configured && <RealtimePill />}
			</div>

			{/* Filtros: una fila, arriba de todo. */}
			<div className="flex flex-wrap items-center gap-2">
				<Select value={search.range} onValueChange={(v) => setSearch({ range: v as RangeKey })}>
					<SelectTrigger className="w-44" aria-label="Date range">
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						{(Object.keys(RANGES) as RangeKey[]).map((k) => (
							<SelectItem key={k} value={k}>
								{RANGES[k].label}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
				{data?.configured && (
					<span className="text-sm text-muted-foreground">
						{data.range.start === data.range.end ? pointLabel(data.range.end, true) : `${pointLabel(data.range.start)} – ${pointLabel(data.range.end, true)}`}
						{data.range.hasPrev && <> · vs. {data.range.prevStart === data.range.prevEnd ? pointLabel(data.range.prevEnd) : `${pointLabel(data.range.prevStart)} – ${pointLabel(data.range.prevEnd)}`}</>}
					</span>
				)}
				{filters.map((k) => (
					<Badge key={k} variant="secondary" className="h-7 gap-1 pr-1 text-xs font-normal">
						<Filter className="size-3" />
						<span className="text-muted-foreground">{DIMENSIONS[k]}:</span>
						<span className="max-w-56 truncate font-medium">{filterLabel(k, search[k]!)}</span>
						<button type="button" aria-label={`Remove ${DIMENSIONS[k]} filter`} className="rounded-sm p-0.5 hover:bg-background" onClick={() => setSearch({ [k]: undefined })}>
							<X className="size-3.5" />
						</button>
					</Badge>
				))}
				{filters.length > 1 && (
					<Button variant="ghost" size="sm" onClick={() => setSearch(Object.fromEntries(filters.map((k) => [k, undefined])))}>
						Clear filters
					</Button>
				)}
				<Button variant="ghost" size="icon" className="ml-auto size-8" aria-label="Refresh" disabled={report.isFetching} onClick={() => report.refetch()}>
					<RefreshCw className={cn("size-4", report.isFetching && "animate-spin")} />
				</Button>
			</div>

			{report.isPending ? (
				<div className="flex justify-center py-24">
					<Loader2 className="animate-spin text-muted-foreground" />
				</div>
			) : report.isError ? (
				<ErrorBanner error={report.error.message} />
			) : !data!.configured ? (
				<SetupCard missing={data!.missing} />
			) : (
				// Al recargar se queda el reporte anterior, atenuado: sin saltos ni esqueletos.
				<div className={cn("space-y-6 transition-opacity", report.isPlaceholderData && "opacity-60")}>
					<Dashboard r={data!} onFilter={addFilter} filtered={filters.length > 0} />
				</div>
			)}
		</div>
	);
}

function filterLabel(dim: Dimension, v: string) {
	if (v === NONE) return dim === "referrer" ? "Direct / none" : "(not set)";
	if (dim === "country") return `${flag(v)} ${countryName(v)}`;
	if (dim === "lang") return langName(v);
	return v;
}

// ---------- tablero ----------

const METRICS: { key: Metric; label: string; hint: string }[] = [
	{ key: "visitors", label: "Visitors", hint: "Unique devices per day" },
	{ key: "sessions", label: "Visits", hint: "Each time someone lands on the site" },
	{ key: "pageviews", label: "Page views", hint: "Every page opened" },
	{ key: "leads", label: "Leads", hint: "Quote forms and chatbot sent" },
	{ key: "calls", label: "Phone clicks", hint: "Taps on a phone number" },
];

function Dashboard({ r, onFilter, filtered }: { r: Report; onFilter: (d: Dimension, v: string) => void; filtered: boolean }) {
	const [metric, setMetric] = useState<Metric>("visitors");
	const t = r.totals;
	const p = r.prevTotals;
	const d = derived(t);
	const dp = p ? derived(p) : null;
	const empty = t.sessions === 0;

	return (
		<>
			{/* KPI: las 5 primeras eligen qué muestra el gráfico. */}
			<div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
				{METRICS.map((m) => (
					<KpiTile
						key={m.key}
						label={m.label}
						hint={m.hint}
						value={fmtInt(t[m.key])}
						change={delta(t[m.key], p?.[m.key])}
						selected={metric === m.key}
						onSelect={() => setMetric(m.key)}
					/>
				))}
			</div>
			<div className="grid grid-cols-2 gap-3 md:grid-cols-4">
				<KpiTile label="Conversion rate" hint="Visits with a lead or a phone click" value={fmtPct(d.conversion)} change={dp ? d.conversion - dp.conversion : null} absolute />
				<KpiTile label="Bounce rate" hint="Visits that saw one page for under 10 seconds" value={fmtPct(d.bounce)} change={dp ? d.bounce - dp.bounce : null} absolute lowerIsBetter />
				<KpiTile label="Time per visit" hint="Average time with the page visible" value={fmtDuration(d.timePerVisit)} change={delta(d.timePerVisit, dp?.timePerVisit)} />
				<KpiTile label="Pages per visit" hint="Average pages opened in a visit" value={d.pagesPerVisit.toFixed(1)} change={delta(d.pagesPerVisit, dp?.pagesPerVisit)} />
			</div>

			<Card>
				<CardHeader>
					<CardTitle>{METRICS.find((m) => m.key === metric)!.label}</CardTitle>
					<CardDescription>
						{r.range.hourly ? "By hour, Pacific time." : "By day, Pacific time."} {r.range.hasPrev ? "The dashed line is the previous period." : "No comparison: older data than 90 days isn't kept."}
					</CardDescription>
				</CardHeader>
				<CardContent>
					{empty ? (
						<EmptyState filtered={filtered} />
					) : (
						<>
							<TrendChart series={r.series} prev={r.prevSeries} metric={metric} metricLabel={METRICS.find((m) => m.key === metric)!.label} hourly={r.range.hourly} />
							<details className="mt-3">
								<summary className="cursor-pointer text-xs text-primary">View as table</summary>
								<SeriesTable r={r} />
							</details>
						</>
					)}
				</CardContent>
			</Card>

			{!empty && (
				<>
					<PagesCard r={r} onFilter={onFilter} />
					<div className="grid items-start gap-6 xl:grid-cols-2">
						<TabbedCard
							title="Acquisition"
							description="Where visits come from. Click a row to filter the whole page."
							tabs={[
								{ key: "channels", label: "Channels", content: <SessionTable rows={r.channels} dim="channel" onFilter={onFilter} label={(x) => x.key} /> },
								{ key: "referrers", label: "Referrers", content: <SessionTable rows={r.referrers} dim="referrer" onFilter={onFilter} label={(x) => (x.key ? <Favicon host={x.key} /> : <span className="text-muted-foreground">Direct / none</span>)} /> },
								{
									key: "campaigns",
									label: "Campaigns",
									content: (
										<SessionTable
											rows={r.campaigns}
											dim="source"
											onFilter={onFilter}
											emptyText="No UTM-tagged visits. Add ?utm_source=…&utm_medium=…&utm_campaign=… to the links you share (Google Business Profile, ads, emails)."
											label={(x) => (
												<span className="min-w-0">
													<span className="block truncate">{x.key || "(no source)"}</span>
													<span className="block truncate text-xs text-muted-foreground">
														{x.key2 || "(no medium)"} · {x.key3 || "(no campaign)"}
													</span>
												</span>
											)}
										/>
									),
								},
							]}
						/>
						<TabbedCard
							title="Locations"
							description="From the visitor's connection, approximate. Click to filter."
							tabs={[
								{
									key: "cities",
									label: "Cities",
									content: (
										<SessionTable
											rows={r.cities}
											dim="city"
											onFilter={onFilter}
											label={(x) => (
												<span className="min-w-0 truncate">
													{x.key || "Unknown"}
													<span className="text-muted-foreground">{x.key2 ? `, ${x.key2}` : ""}{x.key3 && x.key3 !== "US" ? ` · ${countryName(x.key3)}` : ""}</span>
												</span>
											)}
										/>
									),
								},
								{
									key: "regions",
									label: "States",
									content: <SessionTable rows={r.regions} dim="region" onFilter={onFilter} label={(x) => <span className="truncate">{x.key || "Unknown"}<span className="text-muted-foreground">{x.key2 ? ` · ${countryName(x.key2)}` : ""}</span></span>} />,
								},
								{ key: "countries", label: "Countries", content: <SessionTable rows={r.countries} dim="country" onFilter={onFilter} label={(x) => `${flag(x.key)} ${countryName(x.key)}`} /> },
							]}
						/>
						<TabbedCard
							title="Technology"
							description="What people browse with. Click to filter."
							tabs={[
								{ key: "devices", label: "Devices", content: <SessionTable rows={r.devices} dim="device" onFilter={onFilter} label={(x) => x.key} /> },
								{ key: "browsers", label: "Browsers", content: <SessionTable rows={r.browsers} dim="browser" onFilter={onFilter} label={(x) => x.key} /> },
								{ key: "os", label: "OS", content: <SessionTable rows={r.os} dim="os" onFilter={onFilter} label={(x) => x.key} /> },
								{ key: "langs", label: "Language", content: <SessionTable rows={r.langs} dim="lang" onFilter={onFilter} label={(x) => langName(x.key)} /> },
							]}
						/>
						<Card>
							<CardHeader>
								<CardTitle>When people visit</CardTitle>
								<CardDescription>Page views by weekday and hour. Useful to time posts, ads and phone coverage.</CardDescription>
							</CardHeader>
							<CardContent>
								<Heatmap cells={r.heatmap} />
							</CardContent>
						</Card>
						<ConversionsCard r={r} />
						<VitalsCard r={r} />
					</div>
				</>
			)}
			<p className="text-xs text-muted-foreground">
				Updated {new Date(r.generatedAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}. Visits by the CMS team and bots aren't counted. Data is kept for 90 days.
			</p>
		</>
	);
}

// ---------- KPI ----------

function KpiTile({
	label,
	hint,
	value,
	change,
	selected,
	onSelect,
	absolute,
	lowerIsBetter,
}: {
	label: string;
	hint: string;
	value: string;
	change: number | null;
	selected?: boolean;
	onSelect?: () => void;
	/** change es una diferencia en puntos (tasas), no un %. */
	absolute?: boolean;
	lowerIsBetter?: boolean;
}) {
	const Tag = onSelect ? "button" : "div";
	return (
		<Tag
			type={onSelect ? "button" : undefined}
			onClick={onSelect}
			aria-pressed={onSelect ? selected : undefined}
			title={hint}
			className={cn(
				"rounded-xl border bg-card p-4 text-left shadow-xs transition-colors",
				onSelect && "cursor-pointer hover:border-primary/40",
				selected && "border-primary ring-1 ring-primary",
			)}
		>
			<div className="text-sm text-muted-foreground">{label}</div>
			<div className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">{value}</div>
			<Change value={change} absolute={absolute} lowerIsBetter={lowerIsBetter} />
		</Tag>
	);
}

function Change({ value, absolute, lowerIsBetter }: { value: number | null; absolute?: boolean; lowerIsBetter?: boolean }) {
	if (value === null) return <div className="mt-1 text-xs text-muted-foreground">No comparison</div>;
	if (value === Infinity) return <div className="mt-1 text-xs text-muted-foreground">New this period</div>;
	const flat = Math.abs(value) < 0.005;
	const up = value > 0;
	const good = flat ? null : up !== !!lowerIsBetter;
	const Icon = flat ? Minus : up ? ArrowUpRight : ArrowDownRight;
	const text = absolute ? `${up ? "+" : ""}${(value * 100).toFixed(1)} pts` : `${up ? "+" : ""}${Math.round(value * 100)}%`;
	return (
		<div className={cn("mt-1 inline-flex items-center gap-0.5 text-xs font-medium", good === null ? "text-muted-foreground" : good ? "text-emerald-700" : "text-red-700")}>
			<Icon className="size-3.5" aria-hidden />
			{flat ? "No change" : text}
			<span className="sr-only">{good === null ? "" : good ? "(better)" : "(worse)"}</span>
			<span className="ml-1 font-normal text-muted-foreground">vs. before</span>
		</div>
	);
}

// ---------- tablas ----------

type Col<T> = { label: string; title?: string; get: (r: T) => string; className?: string };

const SESSION_COLS: Col<SessionRow>[] = [
	{ label: "Visits", get: (x) => fmtInt(x.sessions) },
	{ label: "Visitors", get: (x) => fmtInt(x.visitors), className: "hidden md:table-cell" },
	{ label: "Bounce", title: "One page, under 10 seconds", get: (x) => fmtPct(ratio(x.bounced, x.sessions)), className: "hidden sm:table-cell" },
	{ label: "Time", title: "Time per visit", get: (x) => fmtDuration(ratio(x.engagedMs, x.sessions)), className: "hidden lg:table-cell" },
	{ label: "Leads", title: "Forms sent + phone clicks", get: (x) => fmtInt(x.leads + x.calls) },
	{ label: "Conv.", title: "Visits with a lead or a phone click", get: (x) => fmtPct(ratio(x.converted, x.sessions)) },
];

const LIMIT = 10;

function DataTable<T>({
	rows,
	cols,
	label,
	bar,
	onRow,
	rowTitle,
	emptyText = "Nothing in this period.",
}: {
	rows: T[];
	cols: Col<T>[];
	label: (r: T) => React.ReactNode;
	bar: (r: T) => number;
	onRow?: (r: T) => void;
	rowTitle?: string;
	emptyText?: string;
}) {
	const [all, setAll] = useState(false);
	if (!rows.length) return <p className="py-6 text-center text-sm text-muted-foreground">{emptyText}</p>;
	const shown = all ? rows : rows.slice(0, LIMIT);
	const max = Math.max(...rows.map(bar));
	return (
		<div>
			<table className="w-full table-fixed text-sm">
				<thead>
					<tr className="border-b text-xs text-muted-foreground">
						<th className="py-2 pr-2 text-left font-medium" />
						{cols.map((c) => (
							<th key={c.label} title={c.title} className={cn("w-[4.5rem] py-2 pl-2 text-right font-medium", c.className)}>
								{c.label}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{shown.map((r, i) => (
						<tr
							key={i}
							onClick={onRow ? () => onRow(r) : undefined}
							onKeyDown={onRow ? (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onRow(r)) : undefined}
							tabIndex={onRow ? 0 : undefined}
							title={rowTitle}
							className={cn("group border-b last:border-0", onRow && "cursor-pointer hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none")}
						>
							<td className="relative py-2 pr-2">
								<ShareBar value={bar(r)} max={max} />
								<span className="relative flex min-w-0 items-center gap-1.5 pl-1.5">
									{label(r)}
									{onRow && <Filter className="ml-auto size-3 shrink-0 text-muted-foreground opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden />}
								</span>
							</td>
							{cols.map((c) => (
								<td key={c.label} className={cn("py-2 pl-2 text-right tabular-nums", c.className)}>
									{c.get(r)}
								</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
			{rows.length > LIMIT && (
				<Button variant="ghost" size="sm" className="mt-2" onClick={() => setAll(!all)}>
					{all ? "Show top 10" : `Show all ${rows.length}`}
				</Button>
			)}
		</div>
	);
}

function SessionTable({ rows, dim, onFilter, label, emptyText }: { rows: SessionRow[]; dim: Dimension; onFilter: (d: Dimension, v: string) => void; label: (r: SessionRow) => React.ReactNode; emptyText?: string }) {
	return <DataTable rows={rows} cols={SESSION_COLS} label={label} bar={(x) => x.sessions} onRow={(x) => onFilter(dim, x.key)} rowTitle={`Filter by this ${DIMENSIONS[dim].toLowerCase()}`} emptyText={emptyText} />;
}

function Favicon({ host }: { host: string }) {
	return (
		<span className="flex min-w-0 items-center gap-1.5">
			<img src={`https://icons.duckduckgo.com/ip3/${host}.ico`} alt="" className="size-4 shrink-0 rounded-sm" loading="lazy" onError={(e) => (e.currentTarget.style.visibility = "hidden")} />
			<span className="truncate">{host}</span>
		</span>
	);
}

function TabbedCard({ title, description, tabs }: { title: string; description: string; tabs: { key: string; label: string; content: React.ReactNode }[] }) {
	return (
		<Card>
			<Tabs defaultValue={tabs[0]!.key} className="gap-0">
				<CardHeader>
					<CardTitle>{title}</CardTitle>
					<CardDescription>{description}</CardDescription>
					<CardAction>
						<TabsList>
							{tabs.map((t) => (
								<TabsTrigger key={t.key} value={t.key}>
									{t.label}
								</TabsTrigger>
							))}
						</TabsList>
					</CardAction>
				</CardHeader>
				<CardContent className="pt-4">
					{tabs.map((t) => (
						<TabsContent key={t.key} value={t.key}>
							{t.content}
						</TabsContent>
					))}
				</CardContent>
			</Tabs>
		</Card>
	);
}

// ---------- páginas ----------

function PageLabel({ path, title }: { path: string; title?: string }) {
	const t = title ? shortTitle(title) : "";
	return (
		<span className="min-w-0">
			<span className="block truncate">{t || path}</span>
			{t && <span className="block truncate text-xs text-muted-foreground">{path}</span>}
		</span>
	);
}

function PagesCard({ r, onFilter }: { r: Report; onFilter: (d: Dimension, v: string) => void }) {
	const titles = new Map(r.pages.map((x) => [x.key, x.title]));
	const pageCols: Col<PageRow>[] = [
		{ label: "Views", get: (x) => fmtInt(x.pageviews) },
		{ label: "Visitors", get: (x) => fmtInt(x.visitors), className: "hidden sm:table-cell" },
		{ label: "Time", title: "Average time on the page", get: (x) => fmtDuration(ratio(x.engagedMs, x.pageviews)), className: "hidden md:table-cell" },
		{ label: "Scroll", title: "Average scroll depth", get: (x) => (x.scroll ? `${Math.round(x.scroll)}%` : "–"), className: "hidden md:table-cell" },
		{ label: "Entries", title: "Visits that started here", get: (x) => fmtInt(x.entries), className: "hidden lg:table-cell" },
		{ label: "Leads", title: "Forms sent on this page", get: (x) => fmtInt(x.leads) },
		{ label: "Calls", title: "Phone clicks on this page", get: (x) => fmtInt(x.calls), className: "hidden sm:table-cell" },
	];
	return (
		<TabbedCard
			title="Pages"
			description="Which pages people read, where visits start and where they leave. Click to see one page."
			tabs={[
				{
					key: "top",
					label: "Top pages",
					content: <DataTable rows={r.pages} cols={pageCols} label={(x) => <PageLabel path={x.key} title={x.title} />} bar={(x) => x.pageviews} onRow={(x) => onFilter("page", x.key)} rowTitle="Filter by this page" />,
				},
				{
					key: "entries",
					label: "Landing pages",
					content: <DataTable rows={r.entries} cols={SESSION_COLS} label={(x) => <PageLabel path={x.key} title={titles.get(x.key)} />} bar={(x) => x.sessions} onRow={(x) => onFilter("page", x.key)} rowTitle="Filter by this page" />,
				},
				{
					key: "exits",
					label: "Exit pages",
					content: (
						<DataTable
							rows={r.exits}
							cols={[
								{ label: "Exits", get: (x) => fmtInt(x.exits) },
								{ label: "Exit rate", title: "Exits / views of the page", get: (x) => fmtPct(ratio(x.exits, r.pages.find((p) => p.key === x.key)?.pageviews ?? 0)) },
							]}
							label={(x) => <PageLabel path={x.key} title={titles.get(x.key)} />}
							bar={(x) => x.exits}
							onRow={(x) => onFilter("page", x.key)}
							rowTitle="Filter by this page"
						/>
					),
				},
			]}
		/>
	);
}

// ---------- conversiones ----------

function ConversionsCard({ r }: { r: Report }) {
	const t = r.totals;
	const tracked = r.leadForms.reduce((a, x) => a + x.leads, 0);
	const max = Math.max(1, ...r.leadForms.map((x) => x.leads), t.calls);
	const rows = [...r.leadForms.map((x) => ({ label: LEAD_FORMS[x.key] ?? (x.key || "Other form"), value: x.leads })), { label: "Phone number clicks", value: t.calls }].sort((a, b) => b.value - a.value);
	return (
		<Card>
			<CardHeader>
				<CardTitle>Conversions</CardTitle>
				<CardDescription>What visits end up doing. Phone clicks are taps on the number, not completed calls.</CardDescription>
			</CardHeader>
			<CardContent className="space-y-4">
				<ul className="space-y-1.5">
					{rows.map((x) => (
						<li key={x.label} className="relative flex items-center justify-between rounded-sm px-1.5 py-1.5 text-sm">
							<ShareBar value={x.value} max={max} className="inset-y-0" />
							<span className="relative">{x.label}</span>
							<span className="relative font-medium tabular-nums">{fmtInt(x.value)}</span>
						</li>
					))}
				</ul>
				<div className="rounded-md border bg-muted/40 p-3 text-sm">
					<div className="flex items-baseline justify-between gap-4">
						<span className="text-muted-foreground">Leads in the inbox (Leads page)</span>
						<span className="font-semibold tabular-nums">{fmtInt(r.inbox.leads)}</span>
					</div>
					<p className="mt-1 text-xs text-muted-foreground">
						{r.inbox.prevLeads !== null && <>Previous period: {fmtInt(r.inbox.prevLeads)}. </>}
						The inbox counts every lead saved; the {fmtInt(tracked)} above are the ones the site could tie to a visit (filters apply to these only).
					</p>
				</div>
			</CardContent>
		</Card>
	);
}

// ---------- velocidad (Core Web Vitals) ----------

const VITALS = [
	{ key: "lcp", label: "Largest Contentful Paint", short: "LCP", good: 2500, poor: 4000, fmt: (v: number) => `${(v / 1000).toFixed(1)} s`, help: "How fast the main content shows up" },
	{ key: "inp", label: "Interaction to Next Paint", short: "INP", good: 200, poor: 500, fmt: (v: number) => `${Math.round(v)} ms`, help: "How fast the page reacts to taps and clicks" },
	{ key: "cls", label: "Cumulative Layout Shift", short: "CLS", good: 0.1, poor: 0.25, fmt: (v: number) => v.toFixed(2), help: "How much the layout jumps while loading" },
] as const;

function status(v: number, good: number, poor: number) {
	if (v <= good) return { label: "Good", Icon: CircleCheck, className: "text-emerald-700" };
	if (v <= poor) return { label: "Needs work", Icon: CircleAlert, className: "text-amber-700" };
	return { label: "Poor", Icon: CircleX, className: "text-red-700" };
}

function VitalsCard({ r }: { r: Report }) {
	const v = r.vitals;
	return (
		<Card>
			<CardHeader>
				<CardTitle>Site speed</CardTitle>
				<CardDescription>Core Web Vitals from real visits (75th percentile, the number Google uses for rankings). {fmtInt(v.samples)} page loads measured.</CardDescription>
			</CardHeader>
			<CardContent className="space-y-4">
				<div className="grid gap-3 sm:grid-cols-3">
					{VITALS.map((m) => {
						const val = v[m.key];
						const st = val === null ? null : status(val, m.good, m.poor);
						return (
							<div key={m.key} className="rounded-lg border p-3" title={m.help}>
								<div className="text-xs text-muted-foreground">
									{m.label} <span className="font-medium">({m.short})</span>
								</div>
								<div className="mt-1 text-xl font-semibold tabular-nums">{val === null ? "–" : m.fmt(val)}</div>
								{st ? (
									<div className={cn("mt-0.5 inline-flex items-center gap-1 text-xs font-medium", st.className)}>
										<st.Icon className="size-3.5" aria-hidden /> {st.label}
									</div>
								) : (
									<div className="mt-0.5 text-xs text-muted-foreground">Not enough data</div>
								)}
							</div>
						);
					})}
				</div>
				{v.byDevice.length > 1 && (
					<table className="w-full text-sm">
						<thead>
							<tr className="border-b text-xs text-muted-foreground">
								<th className="py-1.5 text-left font-medium">LCP by device</th>
								<th className="py-1.5 text-right font-medium">p75</th>
								<th className="py-1.5 text-right font-medium">Loads</th>
							</tr>
						</thead>
						<tbody>
							{v.byDevice.map((x) => {
								const st = x.lcp === null ? null : status(x.lcp, 2500, 4000);
								return (
									<tr key={x.key} className="border-b last:border-0">
										<td className="py-1.5">{x.key}</td>
										<td className="py-1.5 text-right tabular-nums">
											{x.lcp === null ? "–" : `${(x.lcp / 1000).toFixed(1)} s`}
											{st && <st.Icon className={cn("ml-1 inline size-3.5 align-[-2px]", st.className)} aria-label={st.label} />}
										</td>
										<td className="py-1.5 text-right tabular-nums">{fmtInt(x.samples)}</td>
									</tr>
								);
							})}
						</tbody>
					</table>
				)}
			</CardContent>
		</Card>
	);
}

// ---------- tabla de la serie, tiempo real, vacíos, configuración ----------

function SeriesTable({ r }: { r: Report }) {
	return (
		<div className="mt-2 max-h-72 overflow-y-auto">
			<table className="w-full text-sm">
				<thead className="sticky top-0 bg-card">
					<tr className="border-b text-xs text-muted-foreground">
						<th className="py-1.5 text-left font-medium">{r.range.hourly ? "Hour" : "Day"}</th>
						{METRICS.map((m) => (
							<th key={m.key} className="py-1.5 text-right font-medium">
								{m.label}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{r.series.map((p) => (
						<tr key={p.label} className="border-b last:border-0">
							<td className="py-1.5">{pointLabel(p.label, true)}</td>
							{METRICS.map((m) => (
								<td key={m.key} className="py-1.5 text-right tabular-nums">
									{fmtInt(p[m.key])}
								</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}

function RealtimePill() {
	const q = useQuery({ queryKey: ["analytics", "realtime"], queryFn: () => api<Realtime | null>("/admin/analytics/realtime"), refetchInterval: 30_000 });
	const rt = q.data;
	if (!rt) return null;
	return (
		<Popover>
			<PopoverTrigger asChild>
				<Button variant="outline" size="sm" className="gap-2">
					<span className="relative flex size-2">
						{rt.visitors > 0 && <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-75" />}
						<span className={cn("relative inline-flex size-2 rounded-full", rt.visitors > 0 ? "bg-emerald-500" : "bg-muted-foreground/40")} />
					</span>
					<span className="tabular-nums">{fmtInt(rt.visitors)}</span> on the site now
				</Button>
			</PopoverTrigger>
			<PopoverContent align="end" className="w-80">
				<div className="text-sm font-medium">Last 5 minutes</div>
				<p className="text-xs text-muted-foreground">
					{fmtInt(rt.visitors)} visitors · {fmtInt(rt.pageviews)} page views. Refreshes every 30 seconds.
				</p>
				{rt.pages.length > 0 && (
					<ul className="mt-3 space-y-1 text-sm">
						{rt.pages.map((x) => (
							<li key={x.key} className="flex justify-between gap-3">
								<span className="truncate">{shortTitle(x.title) || x.key}</span>
								<span className="tabular-nums text-muted-foreground">{x.visitors}</span>
							</li>
						))}
					</ul>
				)}
				{rt.cities.some((c) => c.key) && <p className="mt-3 text-xs text-muted-foreground">From {rt.cities.filter((c) => c.key).map((c) => c.key).join(", ")}</p>}
			</PopoverContent>
		</Popover>
	);
}

function EmptyState({ filtered }: { filtered: boolean }) {
	return (
		<div className="py-16 text-center">
			<p className="font-medium">No visits {filtered ? "match these filters" : "in this period yet"}</p>
			<p className="mt-1 text-sm text-muted-foreground">{filtered ? "Remove a filter or pick a longer range." : "Visits show up here about a minute after they happen."}</p>
		</div>
	);
}

function SetupCard({ missing }: { missing: string[] }) {
	return (
		<Card className="max-w-2xl">
			<CardHeader>
				<CardTitle>Connect analytics</CardTitle>
				<CardDescription>The site is already recording visits. To read them here, the Worker needs a Cloudflare API token.</CardDescription>
			</CardHeader>
			<CardContent className="space-y-3 text-sm">
				<ol className="list-decimal space-y-2 pl-5">
					<li>
						In Cloudflare › My Profile › API Tokens, create a custom token with the permission <strong>Account › Account Analytics › Read</strong>.
					</li>
					<li>
						Add it to the Worker as secrets: <code className="rounded bg-muted px-1">CF_ACCOUNT_ID</code> and <code className="rounded bg-muted px-1">CF_ANALYTICS_TOKEN</code>.
					</li>
				</ol>
				<p className="text-muted-foreground">Missing: {missing.join(", ")}</p>
			</CardContent>
		</Card>
	);
}
