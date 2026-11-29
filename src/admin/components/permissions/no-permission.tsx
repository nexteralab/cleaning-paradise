import { IconLock } from '@tabler/icons-react'

export function NoPermission({ description = "You don't have access to this page." }: { description?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed py-20 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <IconLock className="size-6" />
      </span>
      <p className="font-medium">Restricted</p>
      <p className="max-w-sm text-sm text-muted-foreground">{description} Ask an admin if you need it.</p>
    </div>
  )
}
