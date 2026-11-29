import React from 'react'
import { cn } from '@/admin/lib/utils'

interface MainProps extends React.HTMLAttributes<HTMLDivElement> {
  fixed?: boolean
  ref?: React.Ref<HTMLDivElement>
}

export const Main = ({ fixed, className, ...props }: MainProps) => {
  return (
    // div, not main: SidebarInset is already the page's <main>.
    <div
      className={cn(
        'px-4 py-6 md:px-6',
        fixed && 'fixed-main flex grow flex-col overflow-hidden',
        className
      )}
      {...props}
    />
  )
}

Main.displayName = 'Main'
