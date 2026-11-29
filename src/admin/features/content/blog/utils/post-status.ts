import type { Post } from '../../interfaces/content'

export type PostState = 'draft' | 'scheduled' | 'published'

/** Borrador / Programado (publicado con fecha futura) / Publicado. */
export function postState(p: Pick<Post, 'published' | 'publishedAt'>, now = Date.now()): PostState {
  if (!p.published) return 'draft'
  return p.publishedAt && Date.parse(p.publishedAt) > now ? 'scheduled' : 'published'
}

export const STATE_LABELS: Record<PostState, string> = { draft: 'Draft', scheduled: 'Scheduled', published: 'Published' }
export const STATE_CLASSES: Record<PostState, string> = {
  draft: 'border-0 bg-muted text-muted-foreground',
  scheduled: 'border-0 bg-amber-50 text-amber-800',
  published: 'border-0 bg-emerald-50 text-emerald-800',
}

/** ISO → value for <input type="datetime-local"> (local time). */
export function toLocalInput(iso: string | null | undefined): string {
  const d = iso ? new Date(iso) : new Date(Date.now() + 24 * 3600_000)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}
