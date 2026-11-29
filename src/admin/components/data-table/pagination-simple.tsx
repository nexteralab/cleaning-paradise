import {
    ChevronLeftIcon,
    ChevronRightIcon,
    DoubleArrowLeftIcon,
    DoubleArrowRightIcon,
} from '@radix-ui/react-icons'
import { Table } from '@tanstack/react-table'
import { Button } from '@/admin/components/ui/button'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/admin/components/ui/select'

interface DataTablePaginationSimpleProps<TData> {
    page: number
    pageSize: number
    total: number
    onPageChange: (page: number) => void
    onPageSizeChange: (pageSize: number) => void
}

export function DataTablePaginationSimple<TData>({
    page,
    pageSize,
    total,
    onPageChange,
    onPageSizeChange,
}: DataTablePaginationSimpleProps<TData>) {
    // `total` es el conteo de FILAS; las páginas se derivan aquí.
    const totalPages = Math.max(1, Math.ceil(total / Math.max(1, pageSize)))
    return (
        <div
            className='flex items-center justify-between overflow-clip px-2 md:justify-center'
            style={{ overflowClipMargin: 1 }}
        >
            <div className='flex items-center sm:space-x-6 lg:space-x-8 gap-2 justify-between w-full'>
                <div className='flex items-center space-x-2'>
                    <p className='hidden text-sm font-medium sm:block'>Mostrar</p>
                    <Select
                        value={`${pageSize}`}
                        onValueChange={(value) => {
                            onPageSizeChange(Number(value))
                        }}
                    >
                        <SelectTrigger className='h-8 w-auto'>
                            <SelectValue placeholder={pageSize} />
                        </SelectTrigger>
                        <SelectContent side='top'>
                            {[10, 20, 50, 100].map((pageSize) => (
                                <SelectItem key={pageSize} value={`${pageSize}`}>
                                    {pageSize}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className='flex items-center space-x-2'>
                    <div className='flex w-auto items-center justify-center text-sm font-medium mr-4'>
                        {page} de {totalPages}
                    </div>
                    <Button
                        variant='outline'
                        className='h-8 w-8 p-0 lg:flex'
                        onClick={() => onPageChange(1)}
                        disabled={page === 1}
                    >
                        <span className='sr-only'>Ir a la primera página</span>
                        <DoubleArrowLeftIcon className='h-4 w-4' />
                    </Button>
                    <Button
                        variant='outline'
                        className='h-8 w-8 p-0'
                        onClick={() => onPageChange(page - 1)}
                        disabled={page === 1}
                    >
                        <span className='sr-only'>Ir a la página anterior</span>
                        <ChevronLeftIcon className='h-4 w-4' />
                    </Button>
                    <Button
                        variant='outline'
                        className='h-8 w-8 p-0'
                        onClick={() => onPageChange(page + 1)}
                        disabled={page >= totalPages}
                    >
                        <span className='sr-only'>Ir a la página siguiente</span>
                        <ChevronRightIcon className='h-4 w-4' />
                    </Button>
                    <Button
                        variant='outline'
                        className='h-8 w-8 p-0 lg:flex'
                        onClick={() => onPageChange(totalPages)}
                        disabled={page >= totalPages}
                    >
                        <span className='sr-only'>Ir a la última página</span>
                        <DoubleArrowRightIcon className='h-4 w-4' />
                    </Button>
                </div>
            </div>
        </div>
    )
}
