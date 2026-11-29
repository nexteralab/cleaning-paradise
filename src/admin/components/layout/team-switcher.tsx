import { Link } from '@tanstack/react-router'
import { BrandMark } from '@/admin/components/brand'
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/admin/components/ui/sidebar'

// Brand block at the top of the sidebar. Single business, so no actual switching.
export function TeamSwitcher() {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton size="lg" asChild className="hover:bg-transparent active:bg-transparent">
          <Link to="/admin">
            <BrandMark />
            <div className="grid flex-1 text-left leading-tight">
              <span className="truncate text-[15px] font-semibold text-foreground">Cleaning Paradise</span>
              <span className="truncate text-xs text-muted-foreground">Website CMS</span>
            </div>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
