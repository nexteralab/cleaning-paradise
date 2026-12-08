import { useLayoutEffect, useRef, useState } from "react";
import type { Point } from "@/lib/site-analytics";
import { cn } from "@/admin/lib/utils";
import { WEEKDAYS, fmtInt, hourLabel, pointLabel } from "./format";

// Gráficos del CMS › Analytics en SVG propio (sin librería). Una sola escala Y por gráfico,
// líneas de 2px, grilla tenue y tooltip con crosshair; el texto usa los tokens del CMS.

export type Metric = "visitors" | "sessions" | "pageviews" | "leads" | "calls";

/** Ancho del contenedor (el SVG se dibuja a píxeles reales: trazos nítidos a cualquier ancho). */
function useWidth<T extends HTMLElement>() {
	const ref = useRef<T>(null);
	const [w, setW] = useState(0);
	useLayoutEffect(() => {
		const el = ref.current;
		if (!el) return;
		const ro = new ResizeObserver(([e]) => setW(Math.floor(e!.contentRect.width)));
		ro.observe(el);
		return () => ro.disconnect();
	}, []);
	return [ref, w] as const;
}

/** Máximo "redondo" y 4 divisiones: 0, 25, 50, 75, 100. */
function niceScale(max: number) {
	if (max <= 4) return { top: 4, ticks: [0, 1, 2, 3, 4] };
	const raw = max / 4;
	const mag = 10 ** Math.floor(Math.log10(raw));
	const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw)!;
	return { top: step * 4, ticks: [0, 1, 2, 3, 4].map((i) => i * step) };
}

const H = 260;
const PAD = { top: 12, right: 12, bottom: 28, left: 44 };

export function TrendChart({ series, prev, metric, metricLabel, hourly }: { series: Point[]; prev: Point[]; metric: Metric; metricLabel: string; hourly: boolean }) {
	const [ref, width] = useWidth<HTMLDivElement>();
	const [hover, setHover] = useState<number | null>(null);
	const cur = series.map((p) => p[metric]);
	const old = prev.map((p) => p[metric]);
	const { top, ticks } = niceScale(Math.max(1, ...cur, ...old));
	const iw = Math.max(0, width - PAD.left - PAD.right);
	const ih = H - PAD.top - PAD.bottom;
	const n = series.length;
	const x = (i: number) => PAD.left + (n <= 1 ? iw / 2 : (i / (n - 1)) * iw);
	const y = (v: number) => PAD.top + ih - (v / top) * ih;
	const line = (vals: number[]) => vals.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
	const area = `${line(cur)}L${x(n - 1).toFixed(1)},${y(0)}L${x(0).toFixed(1)},${y(0)}Z`;
	// Etiquetas del eje X sin chocar: ~1 cada 70px.
	const every = Math.max(1, Math.ceil(n / Math.max(1, Math.floor(iw / 70))));

	const pick = (clientX: number, rect: DOMRect) => {
		const i = Math.round(((clientX - rect.left - PAD.left) / Math.max(1, iw)) * (n - 1));
		setHover(Math.min(n - 1, Math.max(0, i)));
	};
	const h = hover;

	return (
		<div ref={ref} className="relative w-full select-none">
			{width > 0 && (
				<svg
					width={width}
					height={H}
					role="img"
					aria-label={`${metricLabel} over time`}
					tabIndex={0}
					className="block outline-none focus-visible:ring-2 focus-visible:ring-ring/50 rounded-md"
					onPointerMove={(e) => pick(e.clientX, e.currentTarget.getBoundingClientRect())}
					onPointerLeave={() => setHover(null)}
					onKeyDown={(e) => {
						if (e.key === "ArrowRight") setHover((v) => Math.min(n - 1, (v ?? -1) + 1));
						else if (e.key === "ArrowLeft") setHover((v) => Math.max(0, (v ?? n) - 1));
						else if (e.key === "Escape") setHover(null);
					}}
					onBlur={() => setHover(null)}
				>
					<defs>
						<linearGradient id="trend-fill" x1="0" x2="0" y1="0" y2="1">
							<stop offset="0%" stopColor="var(--primary)" stopOpacity={0.18} />
							<stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
						</linearGradient>
					</defs>
					{ticks.map((t) => (
						<g key={t}>
							<line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} stroke="var(--border)" strokeDasharray={t ? "2 4" : undefined} />
							<text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-muted-foreground text-[11px] tabular-nums">
								{fmtInt(t)}
							</text>
						</g>
					))}
					{series.map((p, i) =>
						i % every === 0 ? (
							// Las de los extremos se anclan hacia adentro para no salirse del SVG.
							<text key={p.label} x={x(i)} y={H - 8} textAnchor={i === 0 ? "start" : i >= n - every ? "end" : "middle"} className="fill-muted-foreground text-[11px]">
								{pointLabel(p.label)}
							</text>
						) : null,
					)}
					{old.length === n && <path d={line(old)} fill="none" stroke="var(--muted-foreground)" strokeOpacity={0.55} strokeWidth={1.5} strokeDasharray="4 4" />}
					<path d={area} fill="url(#trend-fill)" />
					<path d={line(cur)} fill="none" stroke="var(--primary)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
					{h !== null && (
						<g pointerEvents="none">
							<line x1={x(h)} x2={x(h)} y1={PAD.top} y2={PAD.top + ih} stroke="var(--foreground)" strokeOpacity={0.25} />
							{old.length === n && <circle cx={x(h)} cy={y(old[h]!)} r={4} fill="var(--background)" stroke="var(--muted-foreground)" strokeWidth={2} />}
							<circle cx={x(h)} cy={y(cur[h]!)} r={4.5} fill="var(--primary)" stroke="var(--background)" strokeWidth={2} />
						</g>
					)}
				</svg>
			)}
			{h !== null && width > 0 && (
				<ChartTooltip left={x(h)} top={PAD.top} containerWidth={width}>
					<TooltipRow value={fmtInt(cur[h]!)} label={pointLabel(series[h]!.label, true)} swatch="line" />
					{old.length === n && <TooltipRow value={fmtInt(old[h]!)} label={pointLabel(prev[h]!.label, true)} swatch="dashed" />}
				</ChartTooltip>
			)}
			<div className="mt-1 flex flex-wrap items-center gap-4 pl-11 text-xs text-muted-foreground">
				<LegendKey kind="line" label={hourly ? "This day" : "This period"} />
				{old.length === n && <LegendKey kind="dashed" label={hourly ? "Day before" : "Previous period"} />}
			</div>
		</div>
	);
}

function LegendKey({ kind, label }: { kind: "line" | "dashed"; label: string }) {
	return (
		<span className="inline-flex items-center gap-1.5">
			<svg width="16" height="8" aria-hidden>
				<line x1="0" x2="16" y1="4" y2="4" stroke={kind === "line" ? "var(--primary)" : "var(--muted-foreground)"} strokeWidth={2} strokeDasharray={kind === "dashed" ? "4 3" : undefined} />
			</svg>
			{label}
		</span>
	);
}

/** Tooltip flotante: se voltea hacia la izquierda cerca del borde derecho. */
export function ChartTooltip({ left, top, containerWidth, children }: { left: number; top: number; containerWidth: number; children: React.ReactNode }) {
	const flip = left > containerWidth - 220;
	return (
		<div
			role="status"
			className="pointer-events-none absolute z-10 min-w-40 rounded-md border bg-popover px-3 py-2 text-popover-foreground shadow-md"
			style={{ top, left: flip ? undefined : left + 12, right: flip ? containerWidth - left + 12 : undefined }}
		>
			<div className="space-y-1">{children}</div>
		</div>
	);
}

export function TooltipRow({ value, label, swatch }: { value: string; label: string; swatch?: "line" | "dashed" }) {
	return (
		<div className="flex items-center gap-2 whitespace-nowrap">
			{swatch && (
				<svg width="12" height="8" aria-hidden className="shrink-0">
					<line x1="0" x2="12" y1="4" y2="4" stroke={swatch === "line" ? "var(--primary)" : "var(--muted-foreground)"} strokeWidth={2} strokeDasharray={swatch === "dashed" ? "3 2" : undefined} />
				</svg>
			)}
			<span className="text-sm font-semibold tabular-nums">{value}</span>
			<span className="text-xs text-muted-foreground">{label}</span>
		</div>
	);
}

// ---------- heatmap día × hora ----------

/** Pasos de una sola tinta (el rosa del CMS), de claro a oscuro. 0 = celda vacía. */
const HEAT_STEPS = [0.1, 0.25, 0.45, 0.7, 1];

export function Heatmap({ cells }: { cells: { wd: number; hour: number; pageviews: number }[] }) {
	const [ref, width] = useWidth<HTMLDivElement>();
	const [hover, setHover] = useState<{ wd: number; hour: number } | null>(null);
	const grid = new Map(cells.map((c) => [`${c.wd}-${c.hour}`, c.pageviews]));
	const max = Math.max(0, ...cells.map((c) => c.pageviews));
	const step = (v: number) => (v <= 0 || max === 0 ? -1 : Math.min(HEAT_STEPS.length - 1, Math.floor((v / max) * HEAT_STEPS.length - 1e-9)));
	const labelW = 36;
	const gap = 2;
	const cell = Math.max(8, Math.floor((width - labelW - gap * 23) / 24));
	const rows = [1, 2, 3, 4, 5, 6, 0]; // lunes primero
	const hv = hover ? (grid.get(`${hover.wd}-${hover.hour}`) ?? 0) : 0;

	return (
		<div ref={ref} className="relative w-full">
			{width > 0 && (
				<svg width={width} height={rows.length * (cell + gap) + 20} role="img" aria-label="Page views by weekday and hour" onPointerLeave={() => setHover(null)}>
					{rows.map((wd, r) => (
						<g key={wd}>
							<text x={0} y={r * (cell + gap) + cell / 2} dy="0.32em" className="fill-muted-foreground text-[11px]">
								{WEEKDAYS[wd]}
							</text>
							{Array.from({ length: 24 }, (_, hour) => {
								const v = grid.get(`${wd}-${hour}`) ?? 0;
								const st = step(v);
								const on = hover?.wd === wd && hover.hour === hour;
								return (
									<rect
										key={hour}
										x={labelW + hour * (cell + gap)}
										y={r * (cell + gap)}
										width={cell}
										height={cell}
										rx={3}
										fill={st < 0 ? "var(--muted)" : "var(--primary)"}
										fillOpacity={st < 0 ? 1 : HEAT_STEPS[st]}
										stroke={on ? "var(--foreground)" : "none"}
										strokeWidth={1.5}
										onPointerEnter={() => setHover({ wd, hour })}
									>
										<title>{`${WEEKDAYS[wd]} ${hourLabel(hour)}: ${fmtInt(v)} views`}</title>
									</rect>
								);
							})}
						</g>
					))}
					{[0, 6, 12, 18, 23].map((hour) => (
						<text key={hour} x={labelW + hour * (cell + gap) + cell / 2} y={rows.length * (cell + gap) + 12} textAnchor="middle" className="fill-muted-foreground text-[11px]">
							{hourLabel(hour)}
						</text>
					))}
				</svg>
			)}
			{hover && (
				<ChartTooltip left={labelW + hover.hour * (cell + gap) + cell} top={rows.indexOf(hover.wd) * (cell + gap) - 8} containerWidth={width}>
					<TooltipRow value={`${fmtInt(hv)} views`} label={`${WEEKDAYS[hover.wd]} · ${hourLabel(hover.hour)}–${hourLabel((hover.hour + 1) % 24)}`} />
				</ChartTooltip>
			)}
			<div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
				Fewer
				{HEAT_STEPS.map((o) => (
					<span key={o} className="size-3 rounded-[3px] bg-primary" style={{ opacity: o }} />
				))}
				More
				<span className="ml-auto">Pacific time</span>
			</div>
		</div>
	);
}

/** Barra fina de proporción para las tablas (recesiva: identifica la magnitud, no compite con el número). */
export function ShareBar({ value, max, className }: { value: number; max: number; className?: string }) {
	return (
		<span aria-hidden className={cn("absolute inset-y-1 left-0 rounded-sm bg-primary/[0.09]", className)} style={{ width: `${max > 0 ? Math.max(1.5, (value / max) * 100) : 0}%` }} />
	);
}
