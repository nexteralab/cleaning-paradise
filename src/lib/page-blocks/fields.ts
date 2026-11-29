import { z } from 'zod'

// Campos del constructor de páginas (CMS › Pages › Edit page). Copiado de bison.
// Page builder fields. Each block's props are a zod object whose fields carry
// `.meta({ kind, label })`: the server validates with it and the editor draws its form from it (fields/field-form.tsx).
export type FieldKind = 'text' | 'textarea' | 'title' | 'image' | 'link' | 'list' | 'select' | 'toggle' | 'number'
export interface FieldMeta {
  kind: FieldKind
  label: string
  help?: string
  /** list: name of one item ("Step", "Card"). */
  itemLabel?: string
  /** select: label per option. */
  optionLabels?: Record<string, string>
}

const meta = (m: FieldMeta) => m as unknown as Record<string, unknown>
const TITLE_HELP = 'Wrap words in *stars* to highlight them in pink. Press Enter for a new line.'

/** Field builders. All values are required: a new block starts from its definition's defaults (the design's copy). */
export const F = {
  text: (label: string, help?: string) => z.string().trim().max(300).meta(meta({ kind: 'text', label, help })),
  textarea: (label: string, help?: string) => z.string().trim().max(4000).meta(meta({ kind: 'textarea', label, help })),
  /** Texto con [links](/ruta) y **negrita** (src/components/RichText.tsx). */
  rich: (label: string, help = 'Link to a page: [text](/contact). Bold: **text**.') => z.string().trim().max(4000).meta(meta({ kind: 'textarea', label, help })),
  /** Heading with *highlighted* words and line breaks (see <Rich> in features/site/page-blocks/rich.tsx). */
  title: (label: string, help = TITLE_HELP) => z.string().trim().min(1, `Add the ${label.toLowerCase()}`).max(300).meta(meta({ kind: 'title', label, help })),
  image: (label: string, help?: string) =>
    z.object({ src: z.string().trim().min(1, 'Pick an image').max(500), alt: z.string().trim().max(200) }).meta(meta({ kind: 'image', label, help })),
  link: (label: string, help?: string) =>
    z
      .object({
        label: z.string().trim().min(1, 'Add the button text').max(80),
        href: z.string().trim().regex(/^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/i, 'Use a site path (/quote), #section, https://, tel: or mailto:').max(500),
      })
      .meta(meta({ kind: 'link', label, help })),
  list: <T extends z.ZodObject>(label: string, item: T, o: { itemLabel: string; min?: number; max: number; help?: string }) =>
    z
      .array(item)
      .min(o.min ?? 0)
      .max(o.max)
      .meta(meta({ kind: 'list', label, itemLabel: o.itemLabel, help: o.help })),
  select: <const O extends readonly [string, ...string[]]>(label: string, options: O, optionLabels: Record<O[number], string>, help?: string) =>
    z.enum(options).meta(meta({ kind: 'select', label, optionLabels, help })),
  toggle: (label: string, help?: string) => z.boolean().meta(meta({ kind: 'toggle', label, help })),
  number: (label: string, min: number, max: number, help?: string) => z.number().int().min(min).max(max).meta(meta({ kind: 'number', label, help })),
}

export const fieldMeta = (s: z.ZodType) => s.meta() as FieldMeta | undefined
