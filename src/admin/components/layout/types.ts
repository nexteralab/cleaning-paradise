import type { Icon } from '@tabler/icons-react'
import type { Permission } from '@/admin/lib/permissions'

export interface SidebarSubItem {
  title: string
  url: string
}

export interface SidebarItem {
  title: string
  url?: string
  icon?: Icon
  /** Planned module: rendered disabled with a "Soon" tag until its route exists. */
  soon?: boolean
  /** Hidden unless the signed-in role has this permission. */
  permission?: Permission
  items?: SidebarSubItem[]
}

export interface SidebarGroup {
  title: string
  items: SidebarItem[]
}
