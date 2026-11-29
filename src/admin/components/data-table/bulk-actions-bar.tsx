import { type Table } from '@tanstack/react-table'
import { X } from 'lucide-react'
import { cn } from '@/admin/lib/utils'

/**
 * Barra de selección múltiple en línea, encima de la tabla (alternativa a `DataTableBulkActions`,
 * que es la flotante y siguen usando registros/radicaciones). Se monta vía la prop
 * `bulkActions={(table) => ...}` de <DataTable>, que la renderiza justo sobre la tabla.
 *
 * Una sola fila: "N seleccionados" + (si se pasan `totalMatching` y `onSelectAllMatching`)
 * el enlace para seleccionar todas las que coinciden con el filtro / volver a solo esta página,
 * y a la derecha las acciones (children, usar <BulkBarAction>) + Deseleccionar.
 */
export function DataTableBulkActionsBar<TData>({
    table,
    totalMatching,
    allMatchingSelected = false,
    onSelectAllMatching,
    onClearAllMatching,
    children,
    className,
}: {
    table: Table<TData>
    /** Ya no se muestran en la barra; se aceptan para no tocar a los llamadores. */
    entity?: string
    entityPlural?: string
    /** Total que coincide con el filtro actual (meta.total del backend). Habilita "seleccionar todos". */
    totalMatching?: number
    /** El padre marcó "todos los que coinciden": la barra muestra el total y las acciones deben operar por filtro, no por ids. */
    allMatchingSelected?: boolean
    onSelectAllMatching?: () => void
    onClearAllMatching?: () => void
    children?: React.ReactNode
    className?: string
}) {
    const pageSelected = table.getFilteredSelectedRowModel().rows.length
    // Bajo "todos" la barra se queda aunque la página nueva aún no esté marcada (el efecto de
    // <DataTable selectAllRows> la marca al llegar los datos).
    if (pageSelected === 0 && !allMatchingSelected) return null

    const count = allMatchingSelected && totalMatching ? totalMatching : pageSelected
    const canSelectAll = !allMatchingSelected && !!onSelectAllMatching && !!totalMatching && totalMatching > pageSelected

    const clear = () => {
        table.resetRowSelection()
        onClearAllMatching?.()
    }

    // "Todos los que coinciden" incluye la página visible: se marca completa para que el
    // padre pueda verificar `getIsAllPageRowsSelected()` y detectar si luego desmarcan alguna.
    const selectAll = () => {
        table.toggleAllPageRowsSelected(true)
        onSelectAllMatching?.()
    }

    return (
        <div
            role='toolbar'
            aria-label='Selección múltiple'
            className={cn('bg-primary text-primary-foreground flex flex-wrap items-center gap-x-1 rounded-md px-2 py-1.5 text-sm', className)}
        >
            <span className='px-2 font-semibold tabular-nums'>
                {count.toLocaleString('es-CO')} {count === 1 ? 'seleccionado' : 'seleccionados'}
            </span>
            {allMatchingSelected && onClearAllMatching && (
                <BulkBarAction onClick={onClearAllMatching}>Solo los {pageSelected} de esta página</BulkBarAction>
            )}
            {canSelectAll && (
                <BulkBarAction onClick={selectAll}>Seleccionar todos</BulkBarAction>
            )}
            <span className='flex-1' />
            {children}
            <BulkBarAction onClick={clear}>
                <X />
                Deseleccionar
            </BulkBarAction>
        </div>
    )
}

/** Acción de la barra: texto plano, hover suave. */
export function BulkBarAction({ className, ...props }: React.ComponentProps<'button'>) {
    return (
        <button
            type='button'
            className={cn(
                'text-primary-foreground/85 hover:bg-primary-foreground/10 hover:text-primary-foreground inline-flex items-center gap-1.5 rounded px-3 py-1 transition-colors disabled:opacity-50 [&_svg]:size-3.5',
                className
            )}
            {...props}
        />
    )
}
