import { ExternalLink, Monitor, RotateCw, Smartphone } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/admin/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/admin/components/ui/toggle-group";
import { PREVIEW_PARAM } from "@/features/site/preview";

const DEVICES = { desktop: 1280, mobile: 390 } as const;

/**
 * La página pública real en un iframe, con el borrador del editor aplicado
 * (src/features/site/preview.ts). Escritorio se dibuja a 1280 px y se escala al ancho
 * disponible: se ve el layout de verdad, no uno apretado.
 */
export function PreviewFrame({ path, anchor, focus }: { path: string; /** Sección a la que salta, ej. "faq". */ anchor?: string; /** id del bloque que se está editando: la vista previa hace scroll hasta él. */ focus?: string | null }) {
	const box = useRef<HTMLDivElement>(null);
	const frame = useRef<HTMLIFrameElement>(null);
	const [device, setDevice] = useState<keyof typeof DEVICES>("desktop");
	const [boxWidth, setBoxWidth] = useState(0);
	useEffect(() => {
		const ro = new ResizeObserver(([e]) => setBoxWidth(e!.contentRect.width));
		if (box.current) ro.observe(box.current);
		return () => ro.disconnect();
	}, []);
	// Mismo origen: se puede tocar el documento del iframe para llevar a la sección abierta.
	useEffect(() => {
		if (!focus) return;
		const t = setTimeout(() => frame.current?.contentDocument?.querySelector(`[data-block="${focus}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 350);
		return () => clearTimeout(t);
	}, [focus]);
	const width = DEVICES[device];
	const scale = boxWidth ? Math.min(1, boxWidth / width) : 1;
	const src = `${path}?${PREVIEW_PARAM}=1${anchor ? `#${anchor}` : ""}`;

	return (
		<div className="flex h-full min-h-0 flex-col overflow-hidden rounded-lg border bg-muted/40">
			<div className="flex items-center justify-between gap-2 border-b bg-background px-3 py-2">
				<span className="text-xs font-medium text-muted-foreground">Live preview · unsaved changes included</span>
				<div className="flex items-center gap-1">
					<ToggleGroup type="single" size="sm" value={device} onValueChange={(v) => v && setDevice(v as keyof typeof DEVICES)}>
						<ToggleGroupItem value="desktop" aria-label="Desktop"><Monitor /></ToggleGroupItem>
						<ToggleGroupItem value="mobile" aria-label="Phone"><Smartphone /></ToggleGroupItem>
					</ToggleGroup>
					<Button variant="ghost" size="icon" className="size-8" aria-label="Reload preview" onClick={() => frame.current?.contentWindow?.location.reload()}>
						<RotateCw />
					</Button>
					<Button asChild variant="ghost" size="icon" className="size-8" aria-label="Open preview in a new tab">
						<a href={src} target="_blank" rel="noreferrer"><ExternalLink /></a>
					</Button>
				</div>
			</div>
			<div ref={box} className="relative min-h-0 flex-1 overflow-hidden">
				<iframe
					ref={frame}
					title="Page preview"
					src={src}
					className="absolute top-0 left-1/2 origin-top border-0 bg-white"
					style={{ width, height: `${100 / scale}%`, transform: `translateX(-50%) scale(${scale})` }}
				/>
			</div>
		</div>
	);
}
