import { useState } from 'react'
import { IconDownload, IconLoader } from '@tabler/icons-react'
import { toast } from 'sonner'
import { Button } from '@/admin/components/ui/button'

/**
 * Botón "Exportar" de la toolbar. Recibe la función que descarga (normalmente un GET con
 * responseType blob + `downloadBlob`). Muestra spinner y toast de error; el éxito es la descarga.
 */
export function DataTableExportButton({ onExport, label = 'Exportar', disabled }: { onExport: () => Promise<void>; label?: string; disabled?: boolean }) {
    const [busy, setBusy] = useState(false)
    const run = async () => {
        setBusy(true)
        try {
            await onExport()
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'No se pudo exportar')
        } finally {
            setBusy(false)
        }
    }
    return (
        <Button variant='outline' className='h-10 gap-2' onClick={run} disabled={busy || disabled}>
            {busy ? <IconLoader className='size-4 animate-spin' /> : <IconDownload className='size-4' />}
            {label}
        </Button>
    )
}

/** Dispara la descarga de un blob en el navegador con el nombre dado. */
export function downloadBlob(data: Blob, filename: string) {
    const url = URL.createObjectURL(data)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
}
