import { useFormContext, useWatch } from 'react-hook-form'
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/admin/components/ui/form'
import { Input } from '@/admin/components/ui/input'
import { Switch } from '@/admin/components/ui/switch'
import { Textarea } from '@/admin/components/ui/textarea'
import type { SeoFields as SeoValues } from '@/lib/content'
import { cn } from '@/admin/lib/utils'
import { ImageField } from './image-field'

const TITLE_MAX = 70
const DESCRIPTION_MAX = 170
const SITE_HOST = 'cleaningparadisellc.com'

interface SeoFieldsProps {
  /** Public path of the page, for the Google preview (e.g. '/about', '/blog/my-post'). */
  path: string
  /** What the page shows when the SEO title is empty (design / post title). */
  defaultTitle: string
  /** What the page shows when the SEO description is empty. */
  defaultDescription: string
  disabled?: boolean
  /** Muestra el switch de noindex (solo rol admin: sacar una página de Google es delicado). */
  technical?: boolean
}

/**
 * The 4 SEO fields (seoTitle, seoDescription, ogImage, noindex) + a Google result preview.
 * Must be rendered inside a shadcn `<Form {...form}>` whose values include `seoFields` at the root
 * (pageSeo, postInput and locationInput all do). Empty fields fall back to the defaults passed as props.
 */
export function SeoFields({ path, defaultTitle, defaultDescription, disabled, technical }: SeoFieldsProps) {
  const form = useFormContext<SeoValues>()
  const [title, description] = useWatch({ control: form.control, name: ['seoTitle', 'seoDescription'] })

  return (
    <div className="min-w-0 space-y-4">
      <GooglePreview title={title || defaultTitle} description={description || defaultDescription} path={path} />
      <FormField
        control={form.control}
        name="seoTitle"
        render={({ field }) => (
          <FormItem>
            <div className="flex items-center justify-between">
              <FormLabel>SEO title</FormLabel>
              <Counter n={field.value?.length ?? 0} max={TITLE_MAX} />
            </div>
            <FormControl>
              <Input placeholder={defaultTitle} disabled={disabled} {...field} />
            </FormControl>
            <FormDescription>Leave empty to use the page's default title.</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="seoDescription"
        render={({ field }) => (
          <FormItem>
            <div className="flex items-center justify-between">
              <FormLabel>Meta description</FormLabel>
              <Counter n={field.value?.length ?? 0} max={DESCRIPTION_MAX} />
            </div>
            <FormControl>
              <Textarea rows={3} placeholder={defaultDescription} disabled={disabled} {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="ogImage"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Social share image</FormLabel>
            <ImageField value={field.value ?? ''} onChange={field.onChange} disabled={disabled} aspect="aspect-[1200/630]" />
            <FormDescription>Shown when the page is shared on Facebook, iMessage, etc. Best at 1200×630.</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
      {technical && (
      <FormField
          control={form.control}
          name="noindex"
          render={({ field }) => (
            <FormItem className="flex items-center justify-between gap-4 rounded-md border p-3">
              <div className="space-y-0.5">
                <FormLabel>Hide from search engines</FormLabel>
                <FormDescription>Adds “noindex”. Google stops showing this page in results.</FormDescription>
              </div>
              <FormControl>
                <Switch checked={!!field.value} onCheckedChange={field.onChange} disabled={disabled} />
              </FormControl>
            </FormItem>
          )}
        />
      )}
    </div>
  )
}

function Counter({ n, max }: { n: number; max: number }) {
  return <span className={cn('text-xs tabular-nums', n > max ? 'font-medium text-destructive' : n > max * 0.9 ? 'text-amber-600' : 'text-muted-foreground')}>{n}/{max}</span>
}

/** Approximation of a Google search result for the page. */
export function GooglePreview({ title, description, path }: { title: string; description: string; path: string }) {
  const crumbs = path.split('/').filter(Boolean)
  return (
    <div className="min-w-0 overflow-hidden rounded-md border bg-white p-4 font-[arial,sans-serif] text-left">
      <p className="mb-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Google preview</p>
      <div className="flex items-center gap-2">
        <span className="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F1F3F4]">
          <img src="/favicon.png" alt="" className="size-[18px]" />
        </span>
        <div className="min-w-0 leading-tight">
          <p className="text-[14px] text-[#202124]">Cleaning Paradise</p>
          <p className="truncate text-[12px] text-[#4D5156]">
            https://{SITE_HOST}
            {crumbs.map((c) => ` › ${c}`)}
          </p>
        </div>
      </div>
      <p className="mt-1.5 truncate text-[20px] leading-[1.3] text-[#1A0DAB]">{title}</p>
      <p className="line-clamp-2 text-[14px] leading-[1.58] text-[#4D5156]">{description}</p>
    </div>
  )
}
