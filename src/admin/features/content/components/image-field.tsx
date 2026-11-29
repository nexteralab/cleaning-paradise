import { ImageIcon, ImagePlus, Library, Loader2, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/admin/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/admin/components/ui/dialog'
import { Input } from '@/admin/components/ui/input'
import { Skeleton } from '@/admin/components/ui/skeleton'
import useDialogState from '@/admin/hooks/use-dialog-state'
import { useStaff } from '@/admin/hooks/use-staff'
import { cn } from '@/admin/lib/utils'
import { useMediaListQuery, useUploadMediaMutation } from '../hooks/use-content'
import type { Media } from '../interfaces/content'

const ACCEPT = 'image/jpeg,image/png,image/webp,image/avif,image/gif'

interface ImageFieldProps {
  /** Image src: '/blog-img/…', '/img/…' or an absolute URL. '' = none. */
  value: string
  onChange: (src: string) => void
  /** Alt text stored with an upload (optional). */
  alt?: string
  disabled?: boolean
  /** Preview box ratio class, e.g. 'aspect-[1200/630]' for OG images (default 16/9). */
  aspect?: string
  className?: string
}

/**
 * Image picker for CMS forms. Works as a react-hook-form controlled field:
 * `<FormField name="coverImage" render={({ field }) => <ImageField value={field.value} onChange={field.onChange} />} />`.
 * "Upload" shrinks to ≤ 2000px in the browser and POSTs to the media library; "Choose from library" picks an existing
 * upload; the URL input accepts any path (e.g. the site's own /img/* images).
 */
export function ImageField({ value, onChange, alt, disabled, aspect = 'aspect-video', className }: ImageFieldProps) {
  const canEdit = useStaff().can({ content: ['edit'] })
  const upload = useUploadMediaMutation()
  const library = useDialogState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [broken, setBroken] = useState(false)
  const busy = disabled || upload.isPending

  const pick = (file?: File) => {
    if (!file) return
    setError(null)
    upload.mutate(
      { file, alt },
      {
        onSuccess: (m) => (setBroken(false), onChange(m.url)),
        onError: (e) => setError(e.message),
      },
    )
  }

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className={cn('relative w-full shrink-0 overflow-hidden rounded-md border bg-muted sm:w-48', aspect)}>
          {value && !broken ? (
            <img src={value} alt="" className="size-full object-cover" onError={() => setBroken(true)} onLoad={() => setBroken(false)} />
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-1 text-xs text-muted-foreground">
              <ImageIcon className="size-5" />
              {value ? "Can't load this image" : 'No image'}
            </div>
          )}
          {upload.isPending && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/70">
              <Loader2 className="size-5 animate-spin" />
            </div>
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            {canEdit && (
              <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => fileRef.current?.click()}>
                <ImagePlus /> {upload.isPending ? 'Uploading...' : 'Upload'}
              </Button>
            )}
            <Button type="button" variant="outline" size="sm" disabled={busy} onClick={library.handleOpen}>
              <Library /> Choose from library
            </Button>
            {value && (
              <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => onChange('')}>
                <X /> Remove
              </Button>
            )}
          </div>
          <Input
            value={value}
            disabled={busy}
            placeholder="/img/photo.jpg or https://…"
            onChange={(e) => (setBroken(false), onChange(e.target.value))}
            aria-label="Image URL"
          />
          <p className="text-xs text-muted-foreground">JPG, PNG, WebP, AVIF or GIF. Large photos are shrunk to 2000px.</p>
        </div>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <input
        ref={fileRef}
        type="file"
        accept={ACCEPT}
        hidden
        onChange={(e) => {
          pick(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      <MediaLibraryDialog open={library.isOpen} onOpenChange={library.onOpenChange} selected={value} onSelect={(m) => (setBroken(false), onChange(m.url), library.handleClose())} />
    </div>
  )
}

/** Grid of uploaded images (GET /media). Click one to select it. */
export function MediaLibraryDialog({ open, onOpenChange, selected, onSelect }: { open: boolean; onOpenChange: (o: boolean) => void; selected?: string; onSelect: (m: Media) => void }) {
  const media = useMediaListQuery(open)
  const upload = useUploadMediaMutation()
  const fileRef = useRef<HTMLInputElement>(null)
  // Subir desde aquí mismo: la imagen nueva queda elegida.
  const pick = (file?: File) =>
    file && upload.mutate({ file }, { onSuccess: (m) => onSelect(m), onError: (e) => toast.error(e.message) })
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Media library</DialogTitle>
          <DialogDescription>Images uploaded to the website. Pick one, or upload a new one.</DialogDescription>
        </DialogHeader>
        <div>
          <Button type="button" variant="outline" size="sm" disabled={upload.isPending} onClick={() => fileRef.current?.click()}>
            {upload.isPending ? <Loader2 className="animate-spin" /> : <ImagePlus />} {upload.isPending ? 'Uploading…' : 'Upload image'}
          </Button>
          <input ref={fileRef} type="file" accept={ACCEPT} hidden onChange={(e) => (pick(e.target.files?.[0]), (e.target.value = ''))} />
        </div>
        {media.isError ? (
          <p className="text-sm text-destructive">{media.error.message}</p>
        ) : media.isPending ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="aspect-square" />
            ))}
          </div>
        ) : media.data.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">No images yet. Upload the first one.</p>
        ) : (
          <div className="grid max-h-[60vh] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-4">
            {media.data.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelect(m)}
                title={m.alt || m.key}
                className={cn(
                  'group overflow-hidden rounded-md border text-left transition hover:ring-2 hover:ring-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none',
                  selected === m.url && 'ring-2 ring-primary',
                )}
              >
                <img src={m.url} alt={m.alt} loading="lazy" className="aspect-square w-full bg-muted object-cover" />
                <span className="block truncate px-2 py-1 text-xs text-muted-foreground">
                  {m.width && m.height ? `${m.width}×${m.height} · ` : ''}
                  {m.size ? `${Math.round(m.size / 1024)} KB` : m.alt || 'Image'}
                </span>
              </button>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
