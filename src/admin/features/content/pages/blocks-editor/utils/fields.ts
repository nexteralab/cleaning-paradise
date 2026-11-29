import { z } from 'zod'
import { fieldMeta } from '@/lib/page-blocks/fields'
import type { Json } from '@/lib/page-blocks'

/** Value for a new list item when the list is empty (otherwise the editor copies the last item). */
export function emptyValue(s: z.ZodType): Json {
  const kind = fieldMeta(s)?.kind
  if (kind === 'image') return { src: '', alt: '' }
  if (kind === 'link') return { label: '', href: '' }
  if (kind === 'list') return []
  if (kind === 'toggle') return false
  if (kind === 'number') return 0
  if (kind === 'select') return (s as z.ZodEnum).options[0] as string
  if (s instanceof z.ZodObject) return Object.fromEntries(Object.entries(s.shape).map(([k, v]) => [k, emptyValue(v as z.ZodType)]))
  return ''
}

/** zod issues → { "props.cards.0.title": message } for one block (paths relative to the block). */
export const issuesByPath = (issues: z.core.$ZodIssue[], blockIndex: number) =>
  Object.fromEntries(
    issues
      .filter((i) => i.path[0] === 'blocks' && i.path[1] === blockIndex)
      .map((i) => [i.path.slice(3).join('.'), i.message] as const),
  )

/** Short text to recognize a block in the list: its title / first text field. */
export function summary(props: Record<string, Json>): string {
  for (const k of ['title', 'eyebrow', 'lead', 'sub', 'subtitle', 'text']) {
    const v = props[k]
    // Sin marcas de formato: *énfasis*, ## títulos, [links](url), **negrita**.
    if (typeof v === 'string' && v.trim()) return v.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/(^|\n)(##|-|>) /g, ' ').replace(/[*\n]/g, ' ').replace(/\s+/g, ' ').trim()
  }
  return ''
}
