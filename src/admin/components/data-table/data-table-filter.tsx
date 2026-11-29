'use client'

import * as React from 'react'
import { IconChevronRight, IconFilter, IconSearch, IconX } from '@tabler/icons-react'
import type { DateRange } from 'react-day-picker'
import { cn } from '@/admin/lib/utils'
import { useDebouncedCallback } from '@/admin/hooks/use-debounced-callback'
import { Button } from '@/admin/components/ui/button'
import { Calendar } from '@/admin/components/ui/calendar'
import { Checkbox } from '@/admin/components/ui/checkbox'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/admin/components/ui/collapsible'
import { Input } from '@/admin/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/admin/components/ui/popover'
import {
    asArray,
    formatFilterValue,
    fromISODate,
    getFieldOptions,
    isEmptyFilterValue,
    toISODate,
    type DataTableFilterValue,
    type FilterField,
    type FilterOption,
} from './data-table-filter-types'

export type {
    DataTableFilterValue,
    FilterField,
    FilterOption,
    FilterVariant,
} from './data-table-filter-types'

const DEBOUNCE_MS = 400
/** A partir de cuántas opciones se muestra el buscador dentro de la sección. */
const SEARCH_MIN_OPTIONS = 7
/** Opciones que se montan de entrada y cuántas más al llegar al final del scroll.
 * ponytail: paginado simple; si 500 checkboxes sigue pesando, bajar el número o virtualizar. */
const OPTIONS_PAGE = 500

interface DataTableFilterProps {
    fields: FilterField[]
    filters: DataTableFilterValue[]
    onFiltersChange: (filters: DataTableFilterValue[]) => void
    disabled?: boolean
    className?: string
}

/**
 * Botón "Filtros" (primary + contador cuando hay filtros) que abre un panel con:
 * limpiar, tags de lo aplicado y una sección colapsable por campo.
 */
export function DataTableFilter({ fields, filters, onFiltersChange, disabled, className }: DataTableFilterProps) {
    const [open, setOpen] = React.useState(false)
    const activeCount = filters.filter((f) => fields.some((field) => field.id === f.field)).length

    const getValue = (fieldId: string) => filters.find((f) => f.field === fieldId)?.value

    const setValue = (fieldId: string, value: string | string[]) => {
        if (isEmptyFilterValue(value)) {
            onFiltersChange(filters.filter((f) => f.field !== fieldId))
            return
        }
        onFiltersChange(
            filters.some((f) => f.field === fieldId)
                ? filters.map((f) => (f.field === fieldId ? { ...f, value } : f))
                : [...filters, { field: fieldId, value }]
        )
    }

    // ⌘⇧F / Ctrl⇧F abre el panel de filtros.
    React.useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            const target = event.target as HTMLElement | null
            const isTyping = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target?.isContentEditable
            if (isTyping || disabled) return
            if (event.key.toLowerCase() === 'f' && event.shiftKey && (event.metaKey || event.ctrlKey)) {
                event.preventDefault()
                setOpen((prev) => !prev)
            }
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [disabled])

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button variant={activeCount > 0 ? 'default' : 'outline'} className={cn('font-normal', className)} disabled={disabled}>
                    <IconFilter />
                    Filtros
                    {activeCount > 0 && (
                        <span className='bg-primary-foreground text-primary flex size-5 items-center justify-center rounded-full text-xs font-semibold'>
                            {activeCount}
                        </span>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent align='start' className='w-[320px] p-0'>
                <div className='flex items-center justify-between px-4 pt-4 pb-2'>
                    <h3 className='text-lg font-semibold'>Filtros</h3>
                    {activeCount > 0 && (
                        <Button variant='link' size='sm' className='h-auto p-0' onClick={() => onFiltersChange([])}>
                            Limpiar filtros
                        </Button>
                    )}
                </div>

                <ActiveTags fields={fields} filters={filters} onValueChange={setValue} />

                <div className='max-h-[60vh] overflow-y-auto pb-2'>
                    {fields.map((field, index) => (
                        <FieldSection
                            key={field.id}
                            field={field}
                            value={getValue(field.id)}
                            // Abre las secciones con valor; si no hay ninguna, la primera.
                            defaultOpen={getValue(field.id) != null || (activeCount === 0 && index === 0)}
                            onValueChange={(value) => setValue(field.id, value)}
                        />
                    ))}
                </div>
            </PopoverContent>
        </Popover>
    )
}

/** Tags de lo aplicado: uno por opción en select/multiSelect, uno por campo en el resto. */
function ActiveTags({
    fields,
    filters,
    onValueChange,
}: {
    fields: FilterField[]
    filters: DataTableFilterValue[]
    onValueChange: (fieldId: string, value: string | string[]) => void
}) {
    const tags = filters.flatMap((filter) => {
        const field = fields.find((f) => f.id === filter.field)
        if (!field) return []
        if (field.variant === 'select' || field.variant === 'multiSelect') {
            const values = asArray(filter.value)
            return values.map((v) => ({
                key: `${field.id}:${v}`,
                label: field.options.find((o) => o.value === v)?.label ?? v,
                title: field.label,
                onRemove: () => onValueChange(field.id, values.filter((x) => x !== v)),
            }))
        }
        return [{ key: field.id, label: formatFilterValue(field, filter.value), title: field.label, onRemove: () => onValueChange(field.id, '') }]
    })

    if (tags.length === 0) return null

    return (
        <div className='flex flex-wrap gap-1.5 px-4 pb-3'>
            {tags.map((tag) => (
                <span key={tag.key} title={tag.title} className='bg-primary/10 text-primary inline-flex max-w-full items-center gap-1 rounded-full py-0.5 pr-1 pl-2.5 text-xs font-medium'>
                    <span className='truncate'>{tag.label}</span>
                    <button
                        type='button'
                        aria-label={`Quitar ${tag.title}: ${tag.label}`}
                        className='hover:bg-primary/20 rounded-full p-0.5'
                        onClick={tag.onRemove}
                    >
                        <IconX className='size-3' />
                    </button>
                </span>
            ))}
        </div>
    )
}

interface FieldSectionProps {
    field: FilterField
    value: string | string[] | undefined
    defaultOpen: boolean
    onValueChange: (value: string | string[]) => void
}

function FieldSection({ field, value, defaultOpen, onValueChange }: FieldSectionProps) {
    const [open, setOpen] = React.useState(defaultOpen)
    const count = field.variant === 'multiSelect' ? asArray(value).length : value != null ? 1 : 0
    // Opciones disponibles (solo campos con lista); text/number/fechas no tienen un total.
    const available = field.variant === 'boolean' ? 2 : getFieldOptions(field).length

    return (
        <Collapsible open={open} onOpenChange={setOpen}>
            <CollapsibleTrigger className='hover:bg-muted/50 flex w-full items-center gap-2 px-4 py-2.5 text-sm font-semibold'>
                <IconChevronRight className={cn('text-muted-foreground size-4 transition-transform', open && 'rotate-90')} />
                <span className='truncate'>{field.label}</span>
                {available > 0 && (
                    <span className='text-muted-foreground bg-muted rounded-full px-1.5 py-0.5 text-[11px] font-medium tabular-nums'>
                        {available.toLocaleString('es-CO')}
                    </span>
                )}
                {count > 0 && <span className='text-primary ml-auto text-xs font-medium'>{count} seleccionado{count === 1 ? '' : 's'}</span>}
            </CollapsibleTrigger>
            <CollapsibleContent className='bg-muted/50 px-4 py-3'>
                <FieldValue field={field} value={value} onValueChange={onValueChange} />
            </CollapsibleContent>
        </Collapsible>
    )
}

function FieldValue({ field, value, onValueChange }: Omit<FieldSectionProps, 'defaultOpen'>) {
    switch (field.variant) {
        case 'select':
        case 'multiSelect':
            return <OptionsList field={field} options={getFieldOptions(field)} value={value} onValueChange={onValueChange} />

        case 'boolean':
            return (
                <OptionsList
                    field={{ ...field, variant: 'select', options: [] }}
                    options={[
                        { value: 'true', label: field.trueLabel ?? 'Sí' },
                        { value: 'false', label: field.falseLabel ?? 'No' },
                    ]}
                    value={value}
                    onValueChange={onValueChange}
                />
            )

        case 'date':
            return (
                <Calendar
                    mode='single'
                    captionLayout='dropdown'
                    className='bg-background mx-auto rounded-md border'
                    selected={fromISODate(Array.isArray(value) ? value[0] : value)}
                    onSelect={(date) => onValueChange(date ? toISODate(date) : '')}
                />
            )

        case 'dateRange': {
            const [from, to] = asArray(value)
            return (
                <Calendar
                    mode='range'
                    captionLayout='dropdown'
                    className='bg-background mx-auto rounded-md border'
                    selected={{ from: fromISODate(from), to: fromISODate(to) }}
                    onSelect={(range: DateRange | undefined) =>
                        onValueChange([range?.from, range?.to].filter(Boolean).map((date) => toISODate(date as Date)))
                    }
                />
            )
        }

        default:
            return <FreeTextValue field={field} value={value} onValueChange={onValueChange} />
    }
}

function OptionsList({
    field,
    options,
    value,
    onValueChange,
}: Omit<FieldSectionProps, 'defaultOpen'> & { options: FilterOption[] }) {
    const [query, setQuery] = React.useState('')
    const [limit, setLimit] = React.useState(OPTIONS_PAGE)
    const selected = asArray(value)
    const selectedSet = React.useMemo(() => new Set(selected), [selected])
    const isMulti = field.variant === 'multiSelect'

    // Etiquetas en minúscula una sola vez; la búsqueda (diferida) corre sobre todas las opciones,
    // pero solo se montan las primeras `limit`.
    const searchable = React.useMemo(() => options.map((o) => o.label.toLowerCase()), [options])
    const deferredQuery = React.useDeferredValue(query.trim().toLowerCase())
    const matches = React.useMemo(
        () => (deferredQuery ? options.filter((_, i) => searchable[i]!.includes(deferredQuery)) : options),
        [options, searchable, deferredQuery]
    )
    const visible = matches.slice(0, limit)

    // Nueva búsqueda: vuelve a la primera página.
    React.useEffect(() => setLimit(OPTIONS_PAGE), [deferredQuery])

    const onScroll = (event: React.UIEvent<HTMLDivElement>) => {
        const el = event.currentTarget
        if (visible.length < matches.length && el.scrollTop + el.clientHeight >= el.scrollHeight - 40) {
            setLimit((l) => l + OPTIONS_PAGE)
        }
    }

    const toggle = (optionValue: string, checked: boolean) => {
        if (!isMulti) return onValueChange(checked ? optionValue : '')
        onValueChange(checked ? [...selected, optionValue] : selected.filter((v) => v !== optionValue))
    }

    return (
        <div className='space-y-2'>
            {options.length >= SEARCH_MIN_OPTIONS && (
                <div className='relative'>
                    <Input
                        placeholder={`Buscar ${field.label.toLowerCase()}`}
                        className='bg-background pr-8'
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    <IconSearch className='text-muted-foreground pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2' />
                </div>
            )}
            <div className='max-h-56 space-y-0.5 overflow-y-auto' onScroll={onScroll}>
                {visible.length === 0 && <p className='text-muted-foreground py-2 text-sm'>Sin opciones.</p>}
                {visible.map((option) => {
                    const OptionIcon = option.icon
                    return (
                        <label key={option.value} className='hover:bg-muted flex cursor-pointer items-center gap-2.5 rounded-md px-1 py-1.5 text-sm'>
                            <Checkbox checked={selectedSet.has(option.value)} onCheckedChange={(checked) => toggle(option.value, !!checked)} />
                            {OptionIcon && <OptionIcon className='text-muted-foreground size-4' />}
                            <span className='truncate'>{option.label}</span>
                            {option.count !== undefined && (
                                <span className='text-muted-foreground ml-auto font-mono text-xs'>{option.count}</span>
                            )}
                        </label>
                    )
                })}
            </div>
            {visible.length < matches.length && (
                <p className='text-muted-foreground text-xs'>
                    Mostrando {visible.length.toLocaleString('es-CO')} de {matches.length.toLocaleString('es-CO')}. Baja o busca para ver más.
                </p>
            )}
        </div>
    )
}

/** text / number: escribe y filtra con debounce. */
function FreeTextValue({ field, value, onValueChange }: Omit<FieldSectionProps, 'defaultOpen'>) {
    const [draft, setDraft] = React.useState(typeof value === 'string' ? value : '')
    const commit = useDebouncedCallback(onValueChange, DEBOUNCE_MS)
    const isNumber = field.variant === 'number'

    // Si lo quitan desde el tag o "Limpiar", el input se vacía.
    React.useEffect(() => {
        if (value == null) setDraft('')
    }, [value])

    return (
        <Input
            type={isNumber ? 'number' : 'text'}
            inputMode={isNumber ? 'numeric' : undefined}
            placeholder={field.placeholder ?? 'Valor...'}
            className='bg-background'
            value={draft}
            onChange={(event) => {
                setDraft(event.target.value)
                commit(event.target.value)
            }}
        />
    )
}
