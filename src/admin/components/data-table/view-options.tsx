import type { ColumnDef, VisibilityState } from '@tanstack/react-table'
import { IconLayoutColumns } from '@tabler/icons-react'
import { Button } from '@/admin/components/ui/button'
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/admin/components/ui/dropdown-menu'

// Etiqueta legible de la columna para este menú (el header es una función y no se puede leer).
declare module '@tanstack/react-table' {
    interface ColumnMeta<TData, TValue> {
        label?: string
    }
}

interface DataTableViewOptionsProps<TData, TValue> {
    columns: ColumnDef<TData, TValue>[]
    columnVisibility: VisibilityState
    onColumnVisibilityChange: (next: VisibilityState) => void
}

/**
 * Botón "Columnas": muestra/oculta columnas. Trabaja sobre las definiciones y el estado
 * controlado, no sobre la instancia de TanStack, para poder vivir fuera de <DataTable>
 * (al lado de los botones primarios). Requiere pasar `columnVisibility` y
 * `onColumnVisibilityChange` a <DataTable>.
 */
export function DataTableViewOptions<TData, TValue>({ columns, columnVisibility, onColumnVisibilityChange }: DataTableViewOptionsProps<TData, TValue>) {
    const hideable = columns.filter((c) => c.id && c.enableHiding !== false)
    const hiddenCount = hideable.filter((c) => columnVisibility[c.id!] === false).length

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant='outline' size='sm' className='h-10 gap-2'>
                    <IconLayoutColumns className='size-4' />
                    {hiddenCount > 0 && <span className='text-muted-foreground text-xs'>({hideable.length - hiddenCount}/{hideable.length})</span>}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-48'>
                <DropdownMenuLabel>Mostrar columnas</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {hideable.map((c) => {
                    const id = c.id!
                    return (
                        <DropdownMenuCheckboxItem
                            key={id}
                            checked={columnVisibility[id] !== false}
                            onCheckedChange={(checked) => onColumnVisibilityChange({ ...columnVisibility, [id]: !!checked })}
                            onSelect={(e) => e.preventDefault()} // el menú queda abierto para marcar varias
                        >
                            {c.meta?.label ?? id}
                        </DropdownMenuCheckboxItem>
                    )
                })}
                {hiddenCount > 0 && (
                    <>
                        <DropdownMenuSeparator />
                        <DropdownMenuCheckboxItem checked={false} onSelect={() => onColumnVisibilityChange({})}>
                            Mostrar todas
                        </DropdownMenuCheckboxItem>
                    </>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
