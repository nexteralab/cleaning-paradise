import { ArrowDown, ArrowUp, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/admin/components/ui/button";

/** Subir/bajar/editar/borrar de una fila. Mover = la lista de ids en el orden nuevo. */
export function RowControls({
	index,
	count,
	onMove,
	onEdit,
	onDelete,
	disabled,
}: {
	index: number;
	count: number;
	onMove: (from: number, to: number) => void;
	onEdit: () => void;
	onDelete: () => void;
	disabled?: boolean;
}) {
	return (
		<div className="flex shrink-0 items-center gap-0.5">
			<Button variant="ghost" size="icon" className="size-8" aria-label="Move up" disabled={disabled || index === 0} onClick={() => onMove(index, index - 1)}>
				<ArrowUp />
			</Button>
			<Button variant="ghost" size="icon" className="size-8" aria-label="Move down" disabled={disabled || index === count - 1} onClick={() => onMove(index, index + 1)}>
				<ArrowDown />
			</Button>
			<Button variant="ghost" size="icon" className="size-8" aria-label="Edit" disabled={disabled} onClick={onEdit}>
				<Pencil />
			</Button>
			<Button variant="ghost" size="icon" className="size-8 text-destructive hover:text-destructive" aria-label="Delete" disabled={disabled} onClick={onDelete}>
				<Trash2 />
			</Button>
		</div>
	);
}

export const moved = <T,>(list: T[], from: number, to: number) => {
	const next = [...list];
	const [item] = next.splice(from, 1);
	next.splice(to, 0, item!);
	return next;
};
