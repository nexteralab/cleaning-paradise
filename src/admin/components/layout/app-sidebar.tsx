import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail } from '@/admin/components/ui/sidebar'
import { can } from '@/admin/lib/permissions'
import { sidebarGroups } from './data/sidebar-data'
import { NavGroup } from './nav-group'
import { NavUser, type StaffUser } from './nav-user'
import { TeamSwitcher } from './team-switcher'

export function AppSidebar({ user, ...props }: React.ComponentProps<typeof Sidebar> & { user: StaffUser }) {
  return (
    <Sidebar collapsible="icon" variant="inset" {...props}>
      <SidebarHeader className="pb-1">
        <TeamSwitcher />
      </SidebarHeader>
      <SidebarContent className="gap-0">
        {sidebarGroups
          .map((g) => ({ ...g, items: g.items.filter((i) => !i.permission || can(user.role, i.permission)) }))
          .filter((g) => g.items.length > 0)
          .map((g) => (
            <NavGroup key={g.title} {...g} />
          ))}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
