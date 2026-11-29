import type { ColumnDef } from '@tanstack/react-table'
import { ArrowRight, ExternalLink, MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { DataTable } from '@/admin/components/data-table/data-table'
import { Heading } from '@/admin/components/layout/heading'
import { Badge } from '@/admin/components/ui/badge'
import { Button } from '@/admin/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/admin/components/ui/dropdown-menu'
import { Input } from '@/admin/components/ui/input'
import useDialogState from '@/admin/hooks/use-dialog-state'
import { useStaff } from '@/admin/hooks/use-staff'
import { ErrorBanner } from '../components/error-banner'
import { TypeToConfirmDialog } from '../components/type-to-confirm-dialog'
import { useDeleteRedirectMutation, useRedirectsQuery } from '../hooks/use-content'
import type { Redirect } from '../interfaces/content'
import { formatWhen } from '../utils/revisions'
import { RedirectDialog } from './components/redirect-dialog'

/** CMS › Website › Redirects: old URL → new URL (301/302). Slug changes of published posts/cities add them automatically. */
export default function RedirectsPage() {
  const redirects = useRedirectsQuery()
  // Un redirect mal puesto saca páginas de Google: solo el rol admin (seo.technical) los edita.
  const canEdit = useStaff().can({ seo: ['technical'] })
  const editDialog = useDialogState(false)
  const deleteDialog = useDialogState(false)
  const del = useDeleteRedirectMutation()
  const [selected, setSelected] = useState<Redirect | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (redirects.data ?? []).filter((r) => !q || r.fromPath.toLowerCase().includes(q) || r.toPath.toLowerCase().includes(q) || r.note.toLowerCase().includes(q))
  }, [redirects.data, search])

  const columns = useMemo<ColumnDef<Redirect>[]>(
    () => [
      {
        accessorKey: 'fromPath',
        header: 'Redirect',
        cell: ({ row: { original: r } }) => (
          <div className="flex min-w-0 flex-wrap items-center gap-2 font-mono text-[13px]">
            <span className="break-all">{r.fromPath}</span>
            <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" />
            <span className="break-all text-muted-foreground">{r.toPath}</span>
          </div>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Type',
        cell: ({ row }) => <Badge variant="outline">{row.original.status === 302 ? '302 Temporary' : '301 Permanent'}</Badge>,
      },
      {
        accessorKey: 'note',
        header: 'Note',
        cell: ({ row: { original: r } }) =>
          r.note === 'Slug changed' ? (
            <Badge className="border-0 bg-sky-50 text-sky-800">Slug changed</Badge>
          ) : (
            <span className="line-clamp-1 max-w-xs text-muted-foreground">{r.note || '—'}</span>
          ),
      },
      {
        accessorKey: 'updatedAt',
        header: 'Last edit',
        cell: ({ row: { original: r } }) => (
          <div className="grid leading-tight">
            <span className="whitespace-nowrap">{formatWhen(r.updatedAt)}</span>
            {r.updatedBy && <span className="text-xs text-muted-foreground">{r.updatedBy}</span>}
          </div>
        ),
      },
      {
        id: 'actions',
        cell: ({ row: { original: r } }) => (
          <div className="flex items-center justify-end gap-1">
            <Button variant="ghost" size="sm" asChild>
              <a href={r.fromPath} target="_blank" rel="noreferrer" title="Open the old path in a new tab">
                <ExternalLink /> Test
              </a>
            </Button>
            {canEdit && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="size-8" aria-label={`Actions for ${r.fromPath}`}>
                    <MoreHorizontal />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => (setSelected(r), editDialog.handleOpen())}>
                    <Pencil /> Edit
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" onClick={() => (setSelected(r), setDeleteError(null), deleteDialog.handleOpen())}>
                    <Trash2 /> Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        ),
      },
    ],
    [canEdit], // eslint-disable-line react-hooks/exhaustive-deps
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <Heading title="Redirects" description="Old addresses that send visitors to a new page. Changing the URL of a published blog post adds one automatically. The old WordPress URLs are handled separately in public/_redirects." />
        {canEdit && (
          <Button onClick={() => (setSelected(null), editDialog.handleOpen())}>
            <Plus /> Add redirect
          </Button>
        )}
      </div>
      <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search paths or notes" className="max-w-sm" />
      {redirects.isError ? (
        <ErrorBanner error={redirects.error.message} />
      ) : (
        <DataTable columns={columns} data={rows} searchValue={search} isLoading={redirects.isPending} getRowId={(r) => String(r.id)} />
      )}
      <RedirectDialog open={editDialog.isOpen} onOpenChange={editDialog.onOpenChange} redirect={selected} />
      {selected && (
        <TypeToConfirmDialog
          open={deleteDialog.isOpen}
          onOpenChange={deleteDialog.onOpenChange}
          title="Delete redirect"
          description={
            <>
              Visitors to <span className="font-mono text-foreground">{selected.fromPath}</span> will get a “page not found” instead of going to{' '}
              <span className="font-mono text-foreground">{selected.toPath}</span>.
            </>
          }
          confirmValue={selected.fromPath}
          pending={del.isPending}
          error={deleteError}
          onConfirm={() =>
            del.mutate(selected.id, {
              onSuccess: () => (toast.success('Redirect deleted'), deleteDialog.handleClose()),
              onError: (e) => setDeleteError(e.message),
            })
          }
        />
      )}
    </div>
  )
}
