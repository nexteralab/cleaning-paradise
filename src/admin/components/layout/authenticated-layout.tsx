import { Outlet } from '@tanstack/react-router'
import { SidebarInset, SidebarProvider } from '@/admin/components/ui/sidebar'
import { AppSidebar } from './app-sidebar'
import { Header } from './header'
import type { StaffUser } from './nav-user'

// defaultOpen comes from the `sidebar_state` cookie, read on the server → no collapse flash on SSR.
export function AuthenticatedLayout({ user, defaultOpen }: { user: StaffUser; defaultOpen: boolean }) {
  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppSidebar user={user} />
      {/* min-w-0: wide content (tables) scrolls inside the page instead of widening it */}
      <SidebarInset className="min-w-0">
        <Header />
        <Outlet />
      </SidebarInset>
    </SidebarProvider>
  )
}
