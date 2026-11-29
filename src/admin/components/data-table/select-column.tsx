import type { ColumnDef } from '@tanstack/react-table'
import { cn } from '@/admin/lib/utils'
import { Checkbox } from '@/admin/components/ui/checkbox'

/** Columna de checkboxes para selección de filas (acciones masivas). Va primera en las columnas. */
export function getSelectColumn<TData>(): ColumnDef<TData> {
    return {
        id: 'select',
        size: 40,
        header: ({ table }) => (
            <Checkbox
                checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && 'indeterminate')}
                onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                aria-label='Seleccionar todos'
                className='ml-2'
            />
        ),
        cell: ({ row, table }) => {
            // En modo selección (hay alguna marcada), las no marcadas oscurecen el borde para
            // insinuar que también se pueden marcar; sin selección quedan como siempre.
            const selecting = table.getIsSomeRowsSelected() || table.getIsAllPageRowsSelected()
            return (
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(value) => row.toggleSelected(!!value)}
                    aria-label='Seleccionar fila'
                    className={cn('ml-2 transition-colors', selecting && !row.getIsSelected() && 'border-muted-foreground/60 bg-muted/40')}
                />
            )
        },
        enableSorting: false,
        enableHiding: false,
    }
}
