import { Plus } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/admin/components/ui/dialog";
import { BLOCKS, NOT_IN_CATALOG, type BlockType } from "@/lib/page-blocks";
import { ABOUT_BLOCKS } from "@/lib/page-blocks/about";
import { CITY_BLOCKS } from "@/lib/page-blocks/city";
import { COMMON_BLOCKS } from "@/lib/page-blocks/common";
import { HOME_BLOCKS } from "@/lib/page-blocks/home";
import { LEGAL_BLOCKS } from "@/lib/page-blocks/legal";
import { SERVICE_BLOCKS } from "@/lib/page-blocks/service";

const GROUPS: { title: string; types: BlockType[] }[] = [
	{ title: "Ready-made components", types: Object.keys(COMMON_BLOCKS) as BlockType[] },
	{ title: "Sections from the home page", types: Object.keys(HOME_BLOCKS) as BlockType[] },
	{ title: "Sections from the service pages", types: Object.keys(SERVICE_BLOCKS) as BlockType[] },
	{ title: "Sections from About and Contact", types: Object.keys(ABOUT_BLOCKS) as BlockType[] },
	{ title: "Sections from the city pages", types: Object.keys(CITY_BLOCKS) as BlockType[] },
	{ title: "Document", types: (Object.keys(LEGAL_BLOCKS) as BlockType[]).filter((t) => !NOT_IN_CATALOG.includes(t)) },
];

/** Catálogo: elegir uno lo inserta con el texto del diseño (después se edita como cualquier sección). */
export function AddBlockDialog({ open, onOpenChange, onPick, path }: { open: boolean; onOpenChange: (o: boolean) => void; onPick: (t: BlockType) => void; path: string }) {
	// Las secciones de ciudad necesitan los datos de una ciudad: solo en /locations/<slug>.
	const groups = path.startsWith("/locations/") ? GROUPS : GROUPS.filter((g) => g.types[0] !== "cityHero");
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
				<DialogHeader>
					<DialogTitle>Add a section</DialogTitle>
					<DialogDescription>It starts with sample text and photos. Change them after adding it; the preview shows it right away.</DialogDescription>
				</DialogHeader>
				{groups.map((g) => (
					<div key={g.title} className="space-y-2">
						<h4 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{g.title}</h4>
						<div className="grid gap-2 sm:grid-cols-2">
							{g.types.map((t) => (
								<button
									key={t}
									type="button"
									onClick={() => onPick(t)}
									className="flex items-start gap-3 rounded-lg border p-3 text-left transition-colors hover:border-primary hover:bg-primary/5"
								>
									<Plus className="mt-0.5 size-4 flex-none text-primary" />
									<span className="grid gap-0.5">
										<span className="text-sm font-semibold">{BLOCKS[t].label}</span>
										<span className="text-xs text-muted-foreground">{BLOCKS[t].description}</span>
									</span>
								</button>
							))}
						</div>
					</div>
				))}
			</DialogContent>
		</Dialog>
	);
}
