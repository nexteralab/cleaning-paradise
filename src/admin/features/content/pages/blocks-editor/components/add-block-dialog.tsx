import { Plus } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/admin/components/ui/dialog";
import { BLOCKS, type BlockType } from "@/lib/page-blocks";
import { COMMON_BLOCKS } from "@/lib/page-blocks/common";
import { HOME_BLOCKS } from "@/lib/page-blocks/home";

const GROUPS: { title: string; types: BlockType[] }[] = [
	{ title: "Ready-made components", types: Object.keys(COMMON_BLOCKS) as BlockType[] },
	{ title: "Sections from the website", types: Object.keys(HOME_BLOCKS) as BlockType[] },
];

/** Catálogo: elegir uno lo inserta con el texto del diseño (después se edita como cualquier sección). */
export function AddBlockDialog({ open, onOpenChange, onPick }: { open: boolean; onOpenChange: (o: boolean) => void; onPick: (t: BlockType) => void }) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
				<DialogHeader>
					<DialogTitle>Add a section</DialogTitle>
					<DialogDescription>It starts with sample text and photos. Change them after adding it; the preview shows it right away.</DialogDescription>
				</DialogHeader>
				{GROUPS.map((g) => (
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
