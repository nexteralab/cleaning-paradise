import * as React from 'react'
import {
    ColumnDef,
    ColumnFiltersState,
    OnChangeFn,
    SortingState,
    TableMeta,
    VisibilityState,
    flexRender,
    getCoreRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getFilteredRowModel,
    getSortedRowModel,
    useReactTable,
} from '@tanstack/react-table'
import { cn } from '@/admin/lib/utils'
import { StickyXScrollbar } from '@/admin/components/data-table/sticky-x-scrollbar'
import type { Table as TableInstance } from '@tanstack/react-table'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/admin/components/ui/table'
import { DataTablePagination } from '@/admin/components/data-table'
import { IconSearch } from '@tabler/icons-react'
import { Skeleton } from '@/admin/components/ui/skeleton'

interface Pagination {
    page: number
    page_size?: number
    limit?: number
    has_next?: boolean
    has_previous?: boolean
    total_pages: number
    total?: number
}

interface DataTableProps<TData, TValue> {
    columns: ColumnDef<TData, TValue>[]
    data: TData[]
    searchValue: string
    pagination?: Pagination
    onPageChange?: (page: number, pageSize?: number) => void // pageSize ahora es opcional
    // Muestra filas skeleton mientras carga la primera página (evita el flash de "sin datos").
    isLoading?: boolean
    // Visibilidad controlada opcional (para el botón "Columnas" fuera de la tabla / persistir en URL).
    columnVisibility?: VisibilityState
    onColumnVisibilityChange?: OnChangeFn<VisibilityState>
    // Orden controlado opcional: si llega, el orden lo hace el backend (manualSorting).
    sorting?: SortingState
    onSortingChange?: OnChangeFn<SortingState>
    // Cada clic en un header suma esa columna al orden (sin shift) en vez de reemplazarlo.
    multiSort?: boolean
    // Estado compartido entre celdas (table.options.meta), p. ej. un hover que cruza columnas.
    meta?: TableMeta<TData>
    // Clase opcional por fila (p. ej. atenuar registros inactivos).
    getRowClassName?: (row: TData) => string
    // Id estable por fila para la selección (por defecto TanStack usa el índice, que cambia al paginar).
    getRowId?: (row: TData) => string
    // Barra de acciones masivas: recibe la instancia de la tabla para leer la selección.
    bulkActions?: (table: TableInstance<TData>) => React.ReactNode
    // Modo "todos los que coinciden con el filtro": cada página que llega se marca completa.
    selectAllRows?: boolean
}

export function DataTable<TData, TValue>({
    columns,
    data,
    searchValue,
    pagination,
    onPageChange,
    isLoading,
    columnVisibility,
    onColumnVisibilityChange,
    sorting,
    onSortingChange,
    multiSort = false,
    meta,
    getRowId,
    bulkActions,
    selectAllRows = false,
    getRowClassName,
}: DataTableProps<TData, TValue>) {
    const [rowSelection, setRowSelection] = React.useState({})
    // Igual que el pinning: si el padre controla la visibilidad, se usa; si no, estado interno.
    const [internalVisibility, setInternalVisibility] = React.useState<VisibilityState>({})
    const visibilityState = columnVisibility ?? internalVisibility
    const handleVisibilityChange = onColumnVisibilityChange ?? setInternalVisibility
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
    // Creamos un estado interno para la paginación para que TanStack Table pueda manejarlo internamente.
    // Aunque la fuente de verdad es 'pagination' de las props, TanStack Table necesita su propio estado.
    const [internalPagination, setInternalPagination] = React.useState({
        pageIndex: (pagination?.page || 1) - 1, // TanStack usa índice 0
        pageSize: pagination?.page_size || 20,
    })

    const [internalSorting, setInternalSorting] = React.useState<SortingState>([])
    const sortingState = sorting ?? internalSorting

    const table = useReactTable({
        data,
        columns,
        getRowId,
        meta,
        state: {
            sorting: sortingState,
            columnVisibility: visibilityState,
            rowSelection,
            columnFilters,
            pagination: internalPagination, // Usamos el estado interno
        },
        pageCount: pagination?.total_pages || 0,
        manualPagination: true, // Muy importante: le dice que la paginación es manual
        enableRowSelection: true,
        onRowSelectionChange: setRowSelection,
        onSortingChange: onSortingChange ?? setInternalSorting,
        manualSorting: !!onSortingChange,
        enableMultiSort: multiSort,
        isMultiSortEvent: () => multiSort,
        onColumnFiltersChange: setColumnFilters,
        onColumnVisibilityChange: handleVisibilityChange,
        onPaginationChange: (updater) => {
            // Siempre aseguramos que updater es una función para obtener el estado actual
            const newPaginationState =
                typeof updater === 'function'
                    ? updater(internalPagination) // Pasamos el estado interno actual
                    : updater

            setInternalPagination(newPaginationState) // Actualizamos el estado interno de TanStack Table

            // Si hay un callback, lo llamamos con los nuevos valores para que el componente padre
            // haga la petición a la API. Asegúrate de pasar el pageIndex + 1 para tu API.
            if (onPageChange) {
                onPageChange(newPaginationState.pageIndex + 1, newPaginationState.pageSize)
            }
        },
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),

        getSortedRowModel: getSortedRowModel(),
        getFacetedRowModel: getFacetedRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
    })

    // Bajo "seleccionar todos", las filas de la página recién cargada se marcan solas.
    // useLayoutEffect: antes del paint, para que no se vea un frame con la página sin marcar.
    React.useLayoutEffect(() => {
        if (selectAllRows) table.toggleAllPageRowsSelected(true)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [data, selectAllRows])

    // El que scrollea en horizontal es el wrapper interno de <Table>, no este div; el ref va ahí.
    const scrollRef = React.useRef<HTMLDivElement>(null)

    return (
        <div className='space-y-4'>
            {/* Acciones masivas justo sobre la tabla (la flotante ignora la posición; la barra en línea la necesita aquí). */}
            {bulkActions?.(table)}
            <div className='rounded-md border'>
                <Table containerRef={scrollRef}>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => {
                                    return (
                                        <TableHead key={header.id} colSpan={header.colSpan}>
                                            {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                                        </TableHead>
                                    )
                                })}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {isLoading && !table.getRowModel().rows?.length ? (
                            Array.from({ length: 8 }).map((_, i) => (
                                <TableRow key={`skeleton-${i}`}>
                                    <TableCell colSpan={columns.length} className='py-3'>
                                        <Skeleton className='h-6 w-full' />
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : table.getRowModel().rows?.length ? (
                            // Resalte claro de las seleccionadas para que se distingan del resto.
                            table.getRowModel().rows.map((row) => (
                                <TableRow
                                    key={row.id}
                                    data-state={row.getIsSelected() && 'selected'}
                                    className={cn(
                                        'transition-colors',
                                        row.getIsSelected() &&
                                            'bg-primary/10 hover:bg-primary/15 data-[state=selected]:bg-primary/10 shadow-[inset_3px_0_0_var(--primary)]',
                                        getRowClassName?.(row.original)
                                    )}
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id}>
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={columns.length} className='text-center py-8'>
                                    <div className='flex flex-col items-center gap-2'>
                                        <IconSearch className='h-8 w-8 text-muted-foreground' />
                                        <p className='text-muted-foreground'>
                                            {searchValue ? `No results for "${searchValue}"` : 'Nothing here yet'}
                                        </p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
                <StickyXScrollbar targetRef={scrollRef} />
            </div>
            <DataTablePagination table={table} />
        </div>
    )
}
