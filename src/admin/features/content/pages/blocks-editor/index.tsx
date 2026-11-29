import { useBlocker } from "@tanstack/react-router";
import { Loader2, Plus, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/admin/components/ui/button";
import useDialogState from "@/admin/hooks/use-dialog-state";
import { useStaff } from "@/admin/hooks/use-staff";
import { publishDraft } from "@/features/site/preview";
import { blockWithDefaults, defaultBlocks, newBlockId, pageBlocksInput, type BlockType, type BuilderPath, type PageBlock } from "@/lib/page-blocks";
import { ErrorBanner } from "../../components/error-banner";
import { useUpdatePageBlocksMutation } from "../../hooks/use-content";
import type { PageRow } from "../../interfaces/content";
import { AddBlockDialog } from "./components/add-block-dialog";
import { BlockCard } from "./components/block-card";
import { issuesByPath } from "./utils/fields";

const saved = (p: PageRow) => p.blocks ?? defaultBlocks(p.path as BuilderPath);

/**
 * Secciones de una página (patrón de bison): agregar, quitar, reordenar, ocultar y editar.
 * Cada cambio va a la vista previa al instante; "Save and publish" lo lleva al sitio.
 * `onFocus`: sección abierta, para que la vista previa haga scroll hasta ella.
 */
export function SectionsEditor({ page, onFocus }: { page: PageRow; onFocus: (id: string | null) => void }) {
	const canEdit = useStaff().can({ content: ["edit"] });
	const save = useUpdatePageBlocksMutation();
	const [blocks, setBlocks] = useState<PageBlock[]>(() => saved(page));
	const [base, setBase] = useState(() => JSON.stringify(saved(page)));
	const [open, setOpen] = useState<string | null>(null);
	const [insertAt, setInsertAt] = useState(0);
	const [error, setError] = useState<string | null>(null);
	const [showErrors, setShowErrors] = useState(false);
	const add = useDialogState(false);
	const dirty = JSON.stringify(blocks) !== base;
	const disabled = !canEdit || save.isPending;

	// Un restore desde History (datos nuevos del servidor) reemplaza el editor si no hay cambios sin guardar.
	useEffect(() => {
		const s = JSON.stringify(saved(page));
		if (!dirty && s !== base) (setBlocks(JSON.parse(s)), setBase(s));
	}, [page]); // eslint-disable-line react-hooks/exhaustive-deps

	// Vista previa en vivo.
	useEffect(() => {
		const t = setTimeout(() => publishDraft({ blocks: { [page.path]: blocks } }), 200);
		return () => clearTimeout(t);
	}, [blocks, page.path]);
	useEffect(() => onFocus(open), [open]); // eslint-disable-line react-hooks/exhaustive-deps

	useBlocker({ shouldBlockFn: () => dirty && !window.confirm("You have unsaved changes to this page. Leave anyway?"), enableBeforeUnload: () => dirty });

	const check = useMemo(() => pageBlocksInput.safeParse({ blocks }), [blocks]);
	const issues = check.success ? [] : check.error.issues;

	const update = (i: number, b: PageBlock) => setBlocks((bs) => bs.map((x, j) => (j === i ? b : x)));
	const move = (i: number, d: -1 | 1) =>
		setBlocks((bs) => {
			const n = [...bs];
			[n[i], n[i + d]] = [n[i + d]!, n[i]!];
			return n;
		});
	const insert = (t: BlockType) => {
		const b = blockWithDefaults(t);
		setBlocks((bs) => [...bs.slice(0, insertAt), b, ...bs.slice(insertAt)]);
		setOpen(b.id);
		add.handleClose();
	};

	const submit = () => {
		setError(null);
		if (!check.success) {
			setShowErrors(true);
			setOpen(blocks[issues[0]!.path[1] as number]?.id ?? null);
			return setError("Some sections need attention. They are marked in red.");
		}
		save.mutate(
			{ path: page.path, body: { blocks } },
			{
				onSuccess: (row) => {
					setBase(JSON.stringify(row.blocks ?? blocks));
					setShowErrors(false);
					toast.success(`${page.name} published. Live on the site within a minute.`);
				},
				onError: (e) => setError(e.message),
			},
		);
	};

	const AddHere = ({ at }: { at: number }) =>
		canEdit ? (
			<button
				type="button"
				onClick={() => (setInsertAt(at), add.handleOpen())}
				className="group flex w-full items-center gap-2 py-1 text-xs font-medium text-muted-foreground hover:text-primary"
				disabled={disabled}
			>
				<span className="h-px flex-1 bg-border group-hover:bg-primary/40" />
				<Plus className="size-3.5" /> Add section here
				<span className="h-px flex-1 bg-border group-hover:bg-primary/40" />
			</button>
		) : null;

	return (
		<div className="space-y-4">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<p className="text-sm text-muted-foreground">
					{page.blocks ? "Top to bottom, as on the page. Click a section to edit it." : "Showing the original design. Edit any section to start."}
				</p>
				{canEdit && (
					<div className="flex gap-2">
						<Button
							type="button"
							variant="outline"
							size="sm"
							disabled={disabled}
							onClick={() => {
								// No es destructivo: nada se publica hasta Save, e History guarda cada versión.
								if (window.confirm("Replace every section with the original design? Nothing is published until you save.")) (setBlocks(defaultBlocks(page.path as BuilderPath)), setOpen(null));
							}}
						>
							<RotateCcw /> Reset to design
						</Button>
						<Button type="button" size="sm" onClick={submit} disabled={disabled || !dirty}>
							{save.isPending && <Loader2 className="animate-spin" />}
							{save.isPending ? "Publishing..." : dirty ? "Save and publish" : "Published"}
						</Button>
					</div>
				)}
			</div>
			<ErrorBanner error={error} />
			<div className="space-y-1">
				<AddHere at={0} />
				{blocks.map((b, i) => (
					<div key={b.id} className="space-y-1">
						<BlockCard
							block={b}
							index={i}
							count={blocks.length}
							open={open === b.id}
							errors={showErrors ? issuesByPath(issues, i) : {}}
							disabled={disabled}
							onToggle={() => setOpen(open === b.id ? null : b.id)}
							onChange={(nb) => update(i, nb)}
							onMove={(d) => move(i, d)}
							onDuplicate={() => setBlocks((bs) => [...bs.slice(0, i + 1), { ...structuredClone(b), id: newBlockId() }, ...bs.slice(i + 1)])}
							onRemove={() => window.confirm("Remove this section? Nothing is published until you save.") && setBlocks((bs) => bs.filter((x) => x.id !== b.id))}
						/>
						<AddHere at={i + 1} />
					</div>
				))}
			</div>
			<AddBlockDialog open={add.isOpen} onOpenChange={add.onOpenChange} onPick={insert} path={page.path} />
		</div>
	);
}
