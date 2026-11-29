import { ArrowDown, ArrowUp, ChevronDown, Copy, Eye, EyeOff, Lock, Trash2 } from 'lucide-react'
import { Badge } from '@/admin/components/ui/badge'
import { Button } from '@/admin/components/ui/button'
import { BLOCKS, type PageBlock } from '@/lib/page-blocks'
import { cn } from '@/admin/lib/utils'
import { summary } from '../utils/fields'
import { FieldForm } from './field-form'

interface Props {
  block: PageBlock
  index: number
  count: number
  open: boolean
  errors: Record<string, string>
  disabled: boolean
  onToggle: () => void
  onChange: (b: PageBlock) => void
  onMove: (d: -1 | 1) => void
  onDuplicate: () => void
  onRemove: () => void
}

/** One block in the page: header (name, first text, actions) + its fields when open. */
export function BlockCard({ block, index, count, open, errors, disabled, onToggle, onChange, onMove, onDuplicate, onRemove }: Props) {
  const def = BLOCKS[block.type] as (typeof BLOCKS)[typeof block.type] & { fixed?: boolean }
  const hasErrors = Object.keys(errors).length > 0
  return (
    <div className={cn('rounded-lg border bg-card', open && 'ring-2 ring-primary/30', hasErrors && 'border-destructive', block.hidden && 'opacity-60')}>
      <div className="flex items-center gap-2 p-2 pl-3">
        <button type="button" onClick={onToggle} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-expanded={open}>
          <span className="flex size-6 flex-none items-center justify-center rounded-full bg-muted text-xs font-semibold">{index + 1}</span>
          <span className="grid min-w-0 leading-tight">
            <span className="flex items-center gap-2 text-sm font-semibold">
              {def.fixed && <Lock className="size-3.5 text-muted-foreground" />}
              {def.label}
              {block.hidden && <Badge variant="secondary">Hidden</Badge>}
              {hasErrors && <Badge variant="destructive">Check fields</Badge>}
            </span>
            <span className="truncate text-xs text-muted-foreground">{summary(block.props) || def.description}</span>
          </span>
          <ChevronDown className={cn('ml-auto size-4 flex-none text-muted-foreground transition-transform', open && 'rotate-180')} />
        </button>
        {!disabled && (
          <div className="flex flex-none gap-0.5">
            <Button type="button" variant="ghost" size="icon" className="size-8" disabled={index === 0} onClick={() => onMove(-1)} aria-label="Move up">
              <ArrowUp />
            </Button>
            <Button type="button" variant="ghost" size="icon" className="size-8" disabled={index === count - 1} onClick={() => onMove(1)} aria-label="Move down">
              <ArrowDown />
            </Button>
            <Button type="button" variant="ghost" size="icon" className="size-8" disabled={def.fixed} onClick={onDuplicate} aria-label="Duplicate">
              <Copy />
            </Button>
            <Button type="button" variant="ghost" size="icon" className="size-8" disabled={def.fixed} onClick={() => onChange({ ...block, hidden: !block.hidden })} aria-label={block.hidden ? 'Show' : 'Hide'}>
              {block.hidden ? <EyeOff /> : <Eye />}
            </Button>
            <Button type="button" variant="ghost" size="icon" className="size-8 text-destructive" disabled={def.fixed} onClick={onRemove} aria-label="Remove">
              <Trash2 />
            </Button>
          </div>
        )}
      </div>
      {open && (
        <div className="border-t p-4">
          {def.fixed ? (
            <p className="flex items-start gap-2 text-sm text-muted-foreground">
              <Lock className="mt-0.5 size-4 shrink-0" />
              This text was approved for the SMS program (Twilio A2P 10DLC). It can be moved, but not edited, hidden or removed. Ask the developer if it needs to change.
            </p>
          ) : (
            <FieldForm schema={def.schema} value={block.props} onChange={(props) => onChange({ ...block, props })} path="" ctx={{ errors, disabled }} />
          )}
        </div>
      )}
    </div>
  )
}
