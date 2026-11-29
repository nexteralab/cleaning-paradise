import type * as React from 'react'
import { format, isValid, parse } from 'date-fns'
import { es } from 'date-fns/locale'
import {
    IconAlignLeft,
    IconCalendar,
    IconCalendarWeek,
    IconCircleDashed,
    IconHash,
    IconList,
    IconToggleLeft,
} from '@tabler/icons-react'

export type FilterIcon = React.ComponentType<{ className?: string }>

export type FilterVariant =
    | 'text'
    | 'number'
    | 'select'
    | 'multiSelect'
    | 'boolean'
    | 'date'
    | 'dateRange'

export interface FilterOption {
    value: string
    label: string
    /** Conteo de resultados (facet). Se muestra a la derecha de la opción. */
    count?: number
    icon?: FilterIcon
}

interface FilterFieldBase {
    id: string
    label: string
    icon?: FilterIcon
    placeholder?: string
}

export type FilterField =
    | (FilterFieldBase & { variant: 'text' | 'number' })
    | (FilterFieldBase & { variant: 'select' | 'multiSelect'; options: FilterOption[] })
    | (FilterFieldBase & { variant: 'boolean'; trueLabel?: string; falseLabel?: string })
    | (FilterFieldBase & { variant: 'date' | 'dateRange' })

/**
 * Valor del filtro, siempre serializable para la URL / el backend:
 * string en text, number, select, boolean ('true' | 'false') y date ('yyyy-MM-dd');
 * string[] en multiSelect y dateRange (['desde', 'hasta']).
 */
export interface DataTableFilterValue {
    field: string
    value: string | string[]
}

export const DATE_FORMAT = 'yyyy-MM-dd'

export const toISODate = (date: Date) => format(date, DATE_FORMAT)

export function fromISODate(value?: string) {
    if (!value) return undefined
    const date = parse(value, DATE_FORMAT, new Date())
    return isValid(date) ? date : undefined
}

const VARIANT_ICON: Record<FilterVariant, FilterIcon> = {
    text: IconAlignLeft,
    number: IconHash,
    select: IconCircleDashed,
    multiSelect: IconList,
    boolean: IconToggleLeft,
    date: IconCalendar,
    dateRange: IconCalendarWeek,
}

export const getFieldIcon = (field: FilterField) => field.icon ?? VARIANT_ICON[field.variant]

export const getFieldOptions = (field: FilterField): FilterOption[] =>
    'options' in field ? field.options : []

export const isEmptyFilterValue = (value: string | string[] | null | undefined) =>
    value == null || value.length === 0

export const asArray = (value: string | string[] | undefined) =>
    value == null ? [] : Array.isArray(value) ? value : [value]

/** Texto que se muestra en el chip del filtro activo. */
export function formatFilterValue(field: FilterField, value: string | string[]): string {
    switch (field.variant) {
        case 'boolean':
            return value === 'true' ? (field.trueLabel ?? 'Sí') : (field.falseLabel ?? 'No')

        case 'select':
        case 'multiSelect': {
            const values = asArray(value)
            if (values.length > 1) return `${values.length} seleccionados`
            const [first] = values
            return field.options.find((o) => o.value === first)?.label ?? first ?? ''
        }

        case 'date':
            return formatDay(Array.isArray(value) ? value[0] : value)

        case 'dateRange': {
            const [from, to] = asArray(value)
            if (from && to && from !== to) {
                return `${formatDay(from, 'd MMM')} - ${formatDay(to)}`
            }
            return formatDay(from ?? to)
        }

        default:
            return String(value)
    }
}

function formatDay(value?: string, pattern = 'd MMM yyyy') {
    const date = fromISODate(value)
    return date ? format(date, pattern, { locale: es }) : (value ?? '')
}
