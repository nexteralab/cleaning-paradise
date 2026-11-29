import { Link } from "@tanstack/react-router";
import { ArrowLeft, ExternalLink, History, Loader2, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Badge } from "@/admin/components/ui/badge";
import { Button } from "@/admin/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/admin/components/ui/dialog";
import { clearDraft } from "@/features/site/preview";
import { ErrorBanner } from "../components/error-banner";
import { RevisionHistory } from "../components/revision-history";
import { usePagesQuery } from "../hooks/use-content";
import type { PageRow } from "../interfaces/content";
import { CityContent } from "./city-content";
import { PageSeoDialog } from "./components/page-seo-dialog";
import { PreviewFrame } from "./components/preview-frame";
import { PageFaqs } from "./page-faqs";
import { SectionsEditor } from "./blocks-editor";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/admin/components/ui/tabs";

/** Qué contenido tiene cada página (el SEO se edita aparte, en "Edit SEO"). */
export function pageParts(p: Pick<PageRow, "path" | "group" | "builder">) {
	const city = p.group === "Cities" && p.path !== "/locations";
	const questions = p.path === "/" || (p.group === "Services" && p.path !== "/cleaning-services-in-wa");
	return { city, questions, sections: p.builder, editable: p.builder || city || questions };
}

/** CMS › Pages › Edit page: el contenido de una página, con vista previa en vivo al lado. */
export default function PageEditor({ path }: { path: string }) {
	const pages = usePagesQuery();
	const [seo, setSeo] = useState(false);
	const [history, setHistory] = useState(false);
	const [focus, setFocus] = useState<string | null>(null);
	// Al salir del editor, el borrador del preview ya no aplica.
	useEffect(() => clearDraft, []);

	if (pages.isPending) return <div className="flex justify-center py-24"><Loader2 className="animate-spin text-muted-foreground" /></div>;
	if (pages.isError) return <ErrorBanner error={pages.error.message} />;
	const page = pages.data.find((p) => p.path === path);
	if (!page) return <ErrorBanner error={`There is no page at ${path}.`} />;
	const { city, questions, sections } = pageParts(page);
	const slug = page.path.split("/").pop()!;

	return (
		<div className="space-y-4">
			<div className="flex flex-wrap items-start justify-between gap-3">
				<div className="space-y-1">
					<Button asChild variant="ghost" size="sm" className="-ml-3">
						<Link to="/admin/pages"><ArrowLeft /> All pages</Link>
					</Button>
					<div className="flex flex-wrap items-center gap-2">
						<h2 className="text-2xl font-bold tracking-tight">{page.name}</h2>
						<Badge variant="outline" className="font-normal">{page.group}</Badge>
					</div>
					<p className="text-sm text-muted-foreground">cleaningparadisellc.com{page.path === "/" ? "" : page.path}</p>
				</div>
				<div className="flex flex-wrap gap-2">
					{(city || sections) && (
						<Button variant="outline" onClick={() => setHistory(true)}><History /> History</Button>
					)}
					<Button variant="outline" onClick={() => setSeo(true)}><Search /> Edit SEO</Button>
					<Button asChild variant="outline">
						<a href={page.path} target="_blank" rel="noreferrer"><ExternalLink /> View page</a>
					</Button>
				</div>
			</div>

			<div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
				<div className="min-w-0">
					{sections ? (
						<Tabs defaultValue="sections">
							<TabsList>
								<TabsTrigger value="sections">Sections</TabsTrigger>
								{questions && <TabsTrigger value="questions">Questions</TabsTrigger>}
								{city && <TabsTrigger value="city">City text</TabsTrigger>}
							</TabsList>
							<TabsContent value="sections" className="mt-4">
								<SectionsEditor page={page} onFocus={setFocus} />
							</TabsContent>
							{questions && (
								<TabsContent value="questions" className="mt-4">
									<PageFaqs page={page.path} />
								</TabsContent>
							)}
							{city && (
								<TabsContent value="city" className="mt-4">
									<CityContent slug={slug} />
								</TabsContent>
							)}
						</Tabs>
					) : city ? (
						<CityContent slug={slug} />
					) : questions ? (
						<PageFaqs page={page.path} />
					) : (
						<p className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">This page has no editable content yet. Use “Edit SEO”.</p>
					)}
				</div>
				<div className="hidden xl:block">
					<div className="sticky top-4 h-[calc(100svh-6rem)]">
						<PreviewFrame path={page.path} anchor={questions && !sections ? "faq" : undefined} focus={focus} />
					</div>
				</div>
			</div>

			<PageSeoDialog open={seo} onOpenChange={setSeo} page={page} />
			{(city || sections) && (
				<Dialog open={history} onOpenChange={setHistory}>
					<DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
						<DialogHeader>
							<DialogTitle>{page.name} · History</DialogTitle>
							<DialogDescription>Every saved version of this page's content. Restoring saves it as a new version.</DialogDescription>
						</DialogHeader>
						{sections && <RevisionHistory entity="page" entityId={page.path} onRestored={() => setHistory(false)} />}
						{city && (
							<>
								{sections && <h4 className="pt-2 text-sm font-semibold">City text</h4>}
								<RevisionHistory entity="city" entityId={slug} onRestored={() => setHistory(false)} />
							</>
						)}
					</DialogContent>
				</Dialog>
			)}
		</div>
	);
}
