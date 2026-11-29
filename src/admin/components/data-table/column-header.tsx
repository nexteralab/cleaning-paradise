import { ArrowDownIcon, ArrowUpIcon, CaretSortIcon } from '@radix-ui/react-icons'
import { Column } from '@tanstack/react-table'
import { cn } from '@/admin/lib/utils'
import { Button } from '@/admin/components/ui/button'

interface DataTableColumnHeaderProps<TData, TValue>
    extends React.HTMLAttributes<HTMLDivElement> {
    column: Column<TData, TValue>
    title: string
}

// Clic en el header: asc → desc → sin orden (sortDescFirst en la columna invierte el primero).
export function DataTableColumnHeader<TData, TValue>({
    column,
    title,
    className,
}: DataTableColumnHeaderProps<TData, TValue>) {
    if (!column.getCanSort()) {
        return <div className={cn(className)}>{title}</div>
    }

    const sorted = column.getIsSorted()
    const Icon = sorted === 'desc' ? ArrowDownIcon : sorted === 'asc' ? ArrowUpIcon : CaretSortIcon

    return (
        <div className={cn('flex items-center', className)}>
            <Button variant='ghost' size='sm' className='-ml-3 h-8' onClick={column.getToggleSortingHandler()}>
                <span>{title}</span>
                <Icon className={cn('ml-2 h-4 w-4', !sorted && 'text-muted-foreground/60')} />
            </Button>
        </div>
    )
}
