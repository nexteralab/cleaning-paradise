import { X } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '@/admin/components/ui/badge'
import { Input } from '@/admin/components/ui/input'

const MAX = 12

/** Tags as chips: type and press Enter or comma to add, × to remove. */
export function TagsInput({ value, onChange, disabled }: { value: string[]; onChange: (v: string[]) => void; disabled?: boolean }) {
  const [text, setText] = useState('')
  const add = (raw = text) => {
    const parts = raw
      .split(',')
      .map((t) => t.trim().slice(0, 40))
      .filter(Boolean)
    const next = [...value]
    for (const p of parts) if (!next.some((t) => t.toLowerCase() === p.toLowerCase())) next.push(p)
    if (next.length !== value.length) onChange(next.slice(0, MAX))
    setText('')
  }
  return (
    <div className="space-y-2">
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {value.map((t) => (
            <Badge key={t} variant="secondary" className="gap-1 pr-1">
              {t}
              {!disabled && (
                <button type="button" aria-label={`Remove ${t}`} className="rounded-sm hover:bg-foreground/10" onClick={() => onChange(value.filter((x) => x !== t))}>
                  <X className="size-3" />
                </button>
              )}
            </Badge>
          ))}
        </div>
      )}
      <Input
        value={text}
        disabled={disabled || value.length >= MAX}
        placeholder={value.length >= MAX ? `Up to ${MAX} tags` : 'Add a tag and press Enter'}
        onChange={(e) => (e.target.value.includes(',') ? add(e.target.value) : setText(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === 'Enter') (e.preventDefault(), add())
          else if (e.key === 'Backspace' && !text && value.length) onChange(value.slice(0, -1))
        }}
        onBlur={() => add()}
      />
    </div>
  )
}
