import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { z } from 'zod'
import { Button } from '@/admin/components/ui/button'
import { Input } from '@/admin/components/ui/input'
import { Label } from '@/admin/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/admin/components/ui/select'
import { Switch } from '@/admin/components/ui/switch'
import { Textarea } from '@/admin/components/ui/textarea'
import type { Json } from '@/lib/page-blocks'
import { fieldMeta } from '@/lib/page-blocks/fields'
import { cn } from '@/admin/lib/utils'
import { ImageField } from '../../../components/image-field'
import { emptyValue } from '../utils/fields'

type Obj = { [k: string]: Json }
interface Ctx {
  errors: Record<string, string>
  disabled?: boolean
}

/** Form for a block's props (or a list item): one control per field, drawn from the zod schema's field meta. */
export function FieldForm({ schema, value, onChange, path, ctx }: { schema: z.ZodObject; value: Obj; onChange: (v: Obj) => void; path: string; ctx: Ctx }) {
  return (
    <div className="space-y-4">
      {Object.entries(schema.shape).map(([key, s]) => (
        <Field key={key} schema={s as z.ZodType} value={value[key] ?? null} onChange={(v) => onChange({ ...value, [key]: v })} path={path ? `${path}.${key}` : key} ctx={ctx} />
      ))}
    </div>
  )
}

function Field({ schema, value, onChange, path, ctx }: { schema: z.ZodType; value: Json; onChange: (v: Json) => void; path: string; ctx: Ctx }) {
  const m = fieldMeta(schema)
  if (!m) return null
  const err = ctx.errors[path] ?? Object.entries(ctx.errors).find(([k]) => k.startsWith(`${path}.`) && m.kind !== 'list')?.[1]
  const id = `f-${path}`
  const str = typeof value === 'string' ? value : ''
  const o = (value ?? {}) as Obj

  const control = (() => {
    switch (m.kind) {
      case 'text':
        return <Input id={id} value={str} disabled={ctx.disabled} onChange={(e) => onChange(e.target.value)} />
      case 'textarea':
        return <Textarea id={id} rows={3} value={str} disabled={ctx.disabled} onChange={(e) => onChange(e.target.value)} />
      case 'title':
        return <Textarea id={id} rows={2} value={str} disabled={ctx.disabled} onChange={(e) => onChange(e.target.value)} className="font-semibold" />
      case 'number':
        return <Input id={id} type="number" value={typeof value === 'number' ? value : 0} disabled={ctx.disabled} onChange={(e) => onChange(Number(e.target.value))} className="w-32" />
      case 'toggle':
        return <Switch id={id} checked={value === true} disabled={ctx.disabled} onCheckedChange={(v) => onChange(v)} />
      case 'select':
        return (
          <Select value={str} disabled={ctx.disabled} onValueChange={(v) => v && onChange(v)}>
            <SelectTrigger id={id} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(schema as z.ZodEnum).options.map((opt) => (
                <SelectItem key={String(opt)} value={String(opt)}>
                  {m.optionLabels?.[String(opt)] ?? String(opt)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )
      case 'image':
        return (
          // Apilado: la columna del editor es angosta (la vista previa ocupa la otra mitad).
          <div className="space-y-2">
            <ImageField value={String(o.src ?? '')} onChange={(src) => onChange({ ...o, src })} alt={String(o.alt ?? '')} disabled={ctx.disabled} aspect="aspect-[4/3]" />
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-alt`} className="text-xs text-muted-foreground">
                Description for Google and screen readers
              </Label>
              <Input id={`${id}-alt`} value={String(o.alt ?? '')} disabled={ctx.disabled} onChange={(e) => onChange({ ...o, alt: e.target.value })} />
            </div>
          </div>
        )
      case 'link':
        return (
          <div className="grid gap-2 sm:grid-cols-2">
            <Input aria-label={`${m.label} text`} placeholder="Button text" value={String(o.label ?? '')} disabled={ctx.disabled} onChange={(e) => onChange({ ...o, label: e.target.value })} />
            <Input aria-label={`${m.label} link`} placeholder="/quote, #section, https://, tel:" value={String(o.href ?? '')} disabled={ctx.disabled} onChange={(e) => onChange({ ...o, href: e.target.value })} />
          </div>
        )
      case 'list':
        return <ListField schema={schema as z.ZodArray<z.ZodObject>} value={Array.isArray(value) ? (value as Obj[]) : []} onChange={onChange} path={path} ctx={ctx} itemLabel={m.itemLabel ?? 'Item'} />
    }
  })()

  return (
    <div className={cn('space-y-1.5', m.kind === 'toggle' && 'flex flex-row-reverse items-center justify-end gap-3 space-y-0')}>
      <Label htmlFor={id} className={cn(m.kind === 'list' && 'text-sm font-semibold')}>
        {m.label}
      </Label>
      {control}
      {m.help && m.kind !== 'toggle' && <p className="text-xs text-muted-foreground">{m.help}</p>}
      {err && <p className="text-xs font-medium text-destructive">{err}</p>}
    </div>
  )
}

function ListField({ schema, value, onChange, path, ctx, itemLabel }: { schema: z.ZodArray<z.ZodObject>; value: Obj[]; onChange: (v: Json) => void; path: string; ctx: Ctx; itemLabel: string }) {
  const item = schema.element
  const max = schema._zod.bag.maximum as number | undefined
  const min = (schema._zod.bag.minimum as number | undefined) ?? 0
  const set = (i: number, v: Obj) => onChange(value.map((x, j) => (j === i ? v : x)))
  const move = (i: number, d: number) => {
    const next = [...value]
    ;[next[i], next[i + d]] = [next[i + d]!, next[i]!]
    onChange(next)
  }
  return (
    <div className="space-y-2">
      {value.map((v, i) => (
        <details key={i} className="group rounded-md border bg-muted/20">
          <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 text-sm">
            <span className="font-medium">
              {itemLabel} {i + 1}
            </span>
            <span className="min-w-0 flex-1 truncate text-muted-foreground">{itemTitle(v)}</span>
            {!ctx.disabled && (
              <span className="flex gap-0.5" onClick={(e) => e.preventDefault()}>
                <Button type="button" variant="ghost" size="icon" className="size-7" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up">
                  <ArrowUp />
                </Button>
                <Button type="button" variant="ghost" size="icon" className="size-7" disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label="Move down">
                  <ArrowDown />
                </Button>
                <Button type="button" variant="ghost" size="icon" className="size-7 text-destructive" disabled={value.length <= min} onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="Remove">
                  <Trash2 />
                </Button>
              </span>
            )}
          </summary>
          <div className="border-t px-3 py-3">
            {/* An item can be one field (a badge = an image) or a group of fields (a card). */}
            {fieldMeta(item) ? (
              <Field schema={item} value={v} onChange={(nv) => set(i, nv as Obj)} path={`${path}.${i}`} ctx={ctx} />
            ) : (
              <FieldForm schema={item} value={v} onChange={(nv) => set(i, nv)} path={`${path}.${i}`} ctx={ctx} />
            )}
          </div>
        </details>
      ))}
      {!ctx.disabled && (max == null || value.length < max) && (
        <Button type="button" variant="outline" size="sm" onClick={() => onChange([...value, value.length ? structuredClone(value[value.length - 1]!) : (emptyValue(item) as Obj)])}>
          <Plus /> Add {itemLabel.toLowerCase()}
        </Button>
      )}
    </div>
  )
}

const itemTitle = (v: Obj) => {
  for (const k of ['title', 'label', 'name', 'q']) if (typeof v[k] === 'string' && v[k]) return (v[k] as string).replace(/[*\n]/g, ' ')
  const img = (v.image ?? v) as Obj | undefined
  return typeof img?.alt === 'string' ? img.alt : ''
}
