import type { Revision, RevisionEntity } from '../interfaces/content'
import { sitePages } from '@/lib/site-pages'

/** Human labels for content_revisions.entity. */
export const ENTITY_LABELS: Record<RevisionEntity, string> = {
  page: 'Page SEO',
  post: 'Blog post',
  redirect: 'Redirect',
  media: 'Image',
  settings: 'Business info',
  review: 'Review',
  faq: 'FAQ',
  city: 'City page',
}
export const ACTION_LABELS: Record<Revision['action'], string> = { create: 'Created', update: 'Edited', delete: 'Deleted', restore: 'Restored' }

/** Entities whose revisions can be restored (POST /revisions/:id/restore). */
export const RESTORABLE: readonly RevisionEntity[] = ['post', 'page', 'settings', 'city']

// Bookkeeping columns that change on every save: not worth showing in a diff.
const SKIP = new Set(['createdAt', 'updatedAt', 'updatedBy', 'createdBy', 'id'])

/** Nested snapshot → flat { 'data.pickups.0.title': value } so a diff names the exact field that changed. */
export function flatten(v: unknown, prefix = '', out: Record<string, unknown> = {}): Record<string, unknown> {
  if (v && typeof v === 'object' && !(Array.isArray(v) && v.every((x) => typeof x !== 'object'))) {
    for (const [k, x] of Object.entries(v)) flatten(x, prefix ? `${prefix}.${k}` : k, out)
  } else if (prefix && !SKIP.has(prefix)) out[prefix] = v
  return out
}

export const showValue = (v: unknown, max = 280): string => {
  if (v === undefined || v === null || v === '') return '—'
  const s = Array.isArray(v) ? v.join(', ') || '—' : typeof v === 'boolean' ? (v ? 'Yes' : 'No') : String(v)
  return s.length > max ? `${s.slice(0, max)}…` : s
}

const blank = (v: unknown) => (v === undefined || v === '' ? null : v)

export type FieldChange = { field: string; before: unknown; after: unknown }

/** Key-by-key comparison of two snapshots (`prev` null = everything is new). */
export function diffSnapshots(prev: unknown, next: unknown): FieldChange[] {
  const a = prev ? flatten(prev) : {}
  const b = next ? flatten(next) : {}
  return [...new Set([...Object.keys(a), ...Object.keys(b)])]
    .filter((k) => JSON.stringify(blank(a[k])) !== JSON.stringify(blank(b[k])))
    .map((field) => ({ field, before: a[field], after: b[field] }))
}

/** "Nov 14, 2026, 3:05 PM" from the DB's ISO timestamp. */
export const formatWhen = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '—'

/** Short name of the thing a revision is about, from its snapshot (title, name, path…). */
export function revisionLabel(r: Revision): string {
  if (r.entity === 'page') return sitePages().find((p) => p.path === r.entityId)?.name ?? r.entityId
  if (r.entity === 'settings') return 'Business info'
  if (r.entity === 'city') return `${r.entityId.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())} city page`
  const d = (r.data ?? {}) as Record<string, unknown>
  const pick = d.title ?? d.name ?? d.question ?? d.fromPath ?? d.key ?? d.alt
  return typeof pick === 'string' && pick ? pick : `#${r.entityId}`
}

/**
 * CMS editor where a revision's entity can be opened, or null if there is none (yet).
 * Blog/Cities/Reviews modules: add your entity here when your route exists.
 */
export function editorHref(r: Revision): string | null {
  if (r.action === 'delete' && r.entity !== 'page') return null
  switch (r.entity) {
    case 'page':
      return '/admin/pages'
    case 'redirect':
      return '/admin/redirects'
    case 'post':
      return `/admin/blog/${r.entityId}`
    case 'media':
      return '/admin/media'
    case 'settings':
      return '/admin/business'
    case 'review':
      return '/admin/reviews'
    case 'faq': {
      const page = (r.data as { page?: string } | null)?.page
      return page ? `/admin/pages/edit?path=${encodeURIComponent(page)}` : null
    }
    case 'city':
      return `/admin/pages/edit?path=${encodeURIComponent(`/locations/${r.entityId}`)}`
    default:
      return null
  }
}
