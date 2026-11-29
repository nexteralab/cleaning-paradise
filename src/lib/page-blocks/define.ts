import type { z } from 'zod'

/** A page-builder block: what the CMS shows in "Add block" + its props (zod with field meta) + the design's copy as defaults. */
export interface BlockDef<S extends z.ZodObject = z.ZodObject> {
  label: string
  description: string
  schema: S
  defaults: z.input<S>
  /** Bloque fijo (texto legal aprobado): no se edita, oculta, duplica ni borra. */
  fixed?: boolean
}
export const defineBlock = <S extends z.ZodObject>(d: BlockDef<S>) => d

/** A page's default composition before type-checking against the registry (checked by page-blocks.test.ts). */
export type LayoutDraft = { type: string; props?: Record<string, unknown> }[]
