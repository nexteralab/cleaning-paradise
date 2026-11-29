'use client';
import { Button } from '@/admin/components/ui/button';

type DataTableResetFilterProps = {
    isFilterActive: boolean;
    onReset: () => void;
    className?: string;
};

export function DataTableResetFilter({
    isFilterActive,
    onReset,
    className
}: DataTableResetFilterProps) {
    return (
        <>
            {isFilterActive ? (
                <Button variant="outline" onClick={onReset} className={className}>
                    Limpiar filtros
                </Button>
            ) : null}
        </>
    );
}
