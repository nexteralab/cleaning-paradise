import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/admin/components/ui/table'
import { Skeleton } from '@/admin/components/ui/skeleton'
import { useAccessLogQuery } from '../hooks/use-team'

// "Chrome on macOS" from a user agent. ponytail: rough heuristic, good enough for an access log.
function device(ua: string | null) {
  if (!ua) return 'Unknown device'
  const browser = /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : ua.split('/')[0]
  const os = /iPhone|iPad/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Mac OS X/.test(ua) ? 'macOS' : /Windows/.test(ua) ? 'Windows' : /Linux/.test(ua) ? 'Linux' : ''
  return os ? `${browser} on ${os}` : browser
}

export function AccessLog() {
  const log = useAccessLogQuery()
  if (log.isPending) return <Skeleton className="h-48" />
  if (log.isError) return <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">{log.error.message}</p>
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>When</TableHead>
            <TableHead>Who</TableHead>
            <TableHead>Device</TableHead>
            <TableHead>IP address</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {log.data.map((r) => (
            <TableRow key={r.id}>
              <TableCell className="whitespace-nowrap">{new Date(r.createdAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}</TableCell>
              <TableCell>
                <div className="grid leading-tight">
                  <span className="font-medium">{r.name}</span>
                  <span className="text-xs text-muted-foreground">{r.email}</span>
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground" title={r.userAgent ?? ''}>
                {device(r.userAgent)}
              </TableCell>
              <TableCell className="font-mono text-xs text-muted-foreground">{r.ipAddress || '—'}</TableCell>
            </TableRow>
          ))}
          {log.data.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="py-8 text-center text-muted-foreground">
                No sign-ins yet.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
