'use client';

import { Input } from '@/admin/components/ui/input';
import { IconSearch, IconX } from '@tabler/icons-react';

interface DataTableSearchProps {
    searchKey: string;
    searchQuery: string;
    // Solo se invoca con string; el setter de nuqs (que acepta más) también encaja aquí.
    setSearchQuery: (value: string) => unknown;
}

export function DataTableSearch({
    searchKey,
    searchQuery,
    setSearchQuery,
}: DataTableSearchProps) {

    const handleSearch = (value: string) => {
        setSearchQuery(value);
    };

    return (
        // h-9 = alto del Input: sin altura propia el wrapper se estira a la fila flex (align-items:
        // stretch) cuando los filtros ocupan dos líneas, y el icono se centra fuera del input.
        <div className="relative h-10 w-full sm:w-[360px] w-auto">
            <IconSearch className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            {/* controlado (no defaultValue): así el botón de borrar y un reset externo también vacían el input */}
            <Input
                type="text"
                placeholder={`${searchKey}`}
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full pr-9 pl-10"
            />
            {searchQuery.length > 0 && (
                <button
                    type="button"
                    onClick={() => handleSearch('')}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground opacity-60 hover:bg-accent hover:opacity-100"
                >
                    <IconX className="size-4" />
                </button>
            )}
        </div>
    );
}
