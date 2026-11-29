import { Inbox, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Heading } from "@/admin/components/layout/heading";
import { Card, CardContent } from "@/admin/components/ui/card";
import { Input } from "@/admin/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/admin/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/admin/components/ui/tabs";
import { useIsMobile } from "@/admin/hooks/use-mobile";
import { cn } from "@/admin/lib/utils";
import { LeadDetail, LeadSheet } from "./components/lead-detail";
import { LEAD_STATUSES, SOURCES, STATUS_INFO, ago, fullName, initials, servicesOf, useLeadsQuery, type Lead, type LeadStatus } from "./leads";

/** CMS › Leads: lo que llega de los formularios del sitio y del chatbot. */
export default function LeadsPage() {
	const leads = useLeadsQuery();
	const all = leads.data ?? [];
	const [status, setStatus] = useState<LeadStatus | "all">("all");
	const [source, setSource] = useState("all");
	const [query, setQuery] = useState("");
	const [openId, setOpenId] = useState<number | null>(null);
	// Se busca en los datos frescos: tras cambiar el status, el panel muestra el valor nuevo.
	const opened = all.find((l) => l.id === openId) ?? null;

	const counts = useMemo(() => Object.fromEntries(LEAD_STATUSES.map((s) => [s, all.filter((l) => l.status === s).length])), [all]);
	const thisWeek = all.filter((l) => Date.now() - new Date(l.createdAt).getTime() < 7 * 86400_000).length;
	const closed = (counts.won ?? 0) + (counts.lost ?? 0);
	const winRate = closed ? `${Math.round(((counts.won ?? 0) / closed) * 100)}%` : "—";
	const sources = [...new Set(all.map((l) => l.source))];

	const rows = useMemo(() => {
		const q = query.trim().toLowerCase();
		return all.filter(
			(l) =>
				(status === "all" || l.status === status) &&
				(source === "all" || l.source === source) &&
				(!q || [fullName(l), l.email, l.phone, l.city, servicesOf(l)].some((v) => v?.toLowerCase().includes(q))),
		);
	}, [all, status, source, query]);

	// Debajo de lg (1024) no hay panel de detalle al lado: se abre en un panel lateral.
	const isMobile = useIsMobile(1024);
	// Escritorio: siempre hay un lead a la vista (el elegido o el primero del filtro).
	const selected = opened ?? (isMobile ? null : rows[0] ?? null);
	useEffect(() => {
		if (openId != null && !all.some((l) => l.id === openId)) setOpenId(null); // borrado
	}, [all, openId]);

	// Las tarjetas con `filter` son atajos: un clic filtra la lista por ese estado (otro clic lo quita).
	const stats: { label: string; value: string | number; filter?: LeadStatus }[] = [
		{ label: "New", value: counts.new ?? 0, filter: "new" },
		{ label: "This week", value: thisWeek },
		{ label: "Won", value: counts.won ?? 0, filter: "won" },
		{ label: "Win rate", value: winRate },
	];

	return (
		<div className="space-y-6">
			<Heading title="Leads" description="Quote requests from the website forms and the chatbot. You also get each one by email." />

			<div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
				{stats.map(({ label, value, filter }) => {
					const on = !!filter && status === filter;
					const body = (
						<CardContent className="px-4">
							<div className="text-xs text-muted-foreground">{label}</div>
							<div className="text-2xl font-semibold tabular-nums">{leads.isPending ? "…" : value}</div>
						</CardContent>
					);
					return filter ? (
						<button key={label} type="button" aria-pressed={on} onClick={() => setStatus(on ? "all" : filter)} className="text-left">
							<Card className={cn("py-4 transition-colors hover:border-primary/40", on && "border-primary ring-1 ring-primary/30")}>{body}</Card>
						</button>
					) : (
						<Card key={label} className="py-4">
							{body}
						</Card>
					);
				})}
			</div>

			<div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
				<Tabs value={status} onValueChange={(v) => setStatus(v as LeadStatus | "all")}>
					<TabsList>
						<TabsTrigger value="all">All</TabsTrigger>
						{LEAD_STATUSES.map((s) => (
							<TabsTrigger key={s} value={s}>
								{STATUS_INFO[s].label}
								{!!counts[s] && <span className="ml-1 text-xs text-muted-foreground tabular-nums">{counts[s]}</span>}
							</TabsTrigger>
						))}
					</TabsList>
				</Tabs>
				<div className="flex gap-2">
					<div className="relative flex-1 lg:w-64">
						<Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
						<Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, email, city…" className="pl-8" />
					</div>
					<Select value={source} onValueChange={(v) => v && setSource(v)}>
						<SelectTrigger className="w-40">
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="all">All sources</SelectItem>
							{sources.map((s) => (
								<SelectItem key={s} value={s}>
									{SOURCES[s] ?? s}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>
			</div>

			{leads.isError ? (
				<p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">{leads.error.message}</p>
			) : (
				<div className="grid gap-4 lg:grid-cols-[minmax(300px,380px)_minmax(0,1fr)]">
					<div className="overflow-hidden rounded-xl border bg-card lg:h-[calc(100svh-17rem)]">
						<div className="border-b px-4 py-2.5 text-sm text-muted-foreground">
							{leads.isPending ? "Loading…" : `${rows.length} ${rows.length === 1 ? "lead" : "leads"}`}
						</div>
						<ul className="divide-y overflow-y-auto lg:h-[calc(100%-41px)]">
							{rows.map((l) => (
								<LeadRow key={l.id} lead={l} active={selected?.id === l.id} onClick={() => setOpenId(l.id)} />
							))}
							{!leads.isPending && !rows.length && (
								<li className="flex flex-col items-center gap-2 px-6 py-16 text-center text-sm text-muted-foreground">
									<Inbox className="size-5" /> No leads match these filters.
								</li>
							)}
						</ul>
					</div>
					<div className="hidden overflow-y-auto rounded-xl border bg-card p-6 lg:block lg:h-[calc(100svh-17rem)]">
						{selected ? <LeadDetail key={selected.id} lead={selected} onDeleted={() => setOpenId(null)} /> : <p className="py-24 text-center text-sm text-muted-foreground">Select a lead to see the details.</p>}
					</div>
				</div>
			)}

			<LeadSheet lead={opened} open={isMobile && !!opened} onOpenChange={(o) => !o && setOpenId(null)} />
		</div>
	);
}

function LeadRow({ lead: l, active, onClick }: { lead: Lead; active: boolean; onClick: () => void }) {
	return (
		<li>
			<button
				type="button"
				onClick={onClick}
				aria-current={active || undefined}
				className={cn(
					"flex w-full gap-3 border-l-2 px-4 py-3.5 text-left transition-colors",
					active ? "border-l-primary bg-accent" : "border-l-transparent hover:bg-muted/50",
				)}
			>
				<span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">{initials(l)}</span>
				<span className="grid min-w-0 flex-1 gap-0.5">
					<span className="flex items-baseline justify-between gap-2">
						<span className={cn("truncate", l.status === "new" ? "font-semibold" : "font-medium")}>{fullName(l)}</span>
						<span className="shrink-0 text-xs text-muted-foreground">{ago(l.createdAt)}</span>
					</span>
					<span className="truncate text-sm text-muted-foreground">{servicesOf(l) || l.email}</span>
					<span className="flex items-center gap-1.5 text-xs text-muted-foreground">
						<span className={cn("size-1.5 rounded-full", STATUS_INFO[l.status].dot)} />
						{STATUS_INFO[l.status].label}
						<span aria-hidden>·</span>
						{SOURCES[l.source] ?? l.source}
						{l.smsConsent && (
							<>
								<span aria-hidden>·</span>Text OK
							</>
						)}
					</span>
				</span>
			</button>
		</li>
	);
}
