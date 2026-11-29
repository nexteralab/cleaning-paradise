import { ExternalLink } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/admin/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/admin/components/ui/tabs";
import { RevisionHistory } from "../../components/revision-history";
import type { PageRow } from "../../interfaces/content";
import { PageSeoPanel } from "./page-seo-panel";

/** "Edit SEO" de la lista de páginas: cómo sale en Google y al compartir, más su historial. */
export function PageSeoDialog({ open, onOpenChange, page }: { open: boolean; onOpenChange: (o: boolean) => void; page: PageRow }) {
	const [tab, setTab] = useState("seo");
	return (
		<Dialog open={open} onOpenChange={(o) => (onOpenChange(o), o || setTab("seo"))}>
			<DialogContent
				className="max-h-[92vh] overflow-y-auto pb-0 sm:max-w-2xl"
				onInteractOutside={(e) => e.preventDefault()}
				onOpenAutoFocus={(e) => e.preventDefault()} // sin anillo de foco en la primera pestaña al abrir
			>
				<DialogHeader>
					<DialogTitle>{page.name} · SEO</DialogTitle>
					<DialogDescription className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
						<span className="truncate">cleaningparadisellc.com{page.path === "/" ? "" : page.path}</span>
						<a href={page.path} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
							View on site <ExternalLink className="size-3" />
						</a>
					</DialogDescription>
				</DialogHeader>
				<Tabs value={tab} onValueChange={setTab} className="min-w-0">
					<TabsList>
						<TabsTrigger value="seo">SEO</TabsTrigger>
						<TabsTrigger value="history">History</TabsTrigger>
					</TabsList>
					<TabsContent value="seo" className="mt-4">
						<PageSeoPanel key={page.updatedAt ?? "new"} page={page} onSaved={() => onOpenChange(false)} />
					</TabsContent>
					<TabsContent value="history" className="mt-4 pb-6">
						<RevisionHistory entity="page" entityId={page.path} onRestored={() => onOpenChange(false)} />
					</TabsContent>
				</Tabs>
			</DialogContent>
		</Dialog>
	);
}
