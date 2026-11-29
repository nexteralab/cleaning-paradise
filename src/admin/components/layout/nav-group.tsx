import { Link, useLocation } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/admin/components/ui/collapsible'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/admin/components/ui/dropdown-menu'
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from '@/admin/components/ui/sidebar'
import type { SidebarItem, SidebarSubItem } from './types'

export function NavGroup({ title, items }: { title: string; items: SidebarItem[] }) {
  const { state, isMobile } = useSidebar()
  const path = useLocation({ select: (l) => l.pathname })
  const activeUrl = resolveActiveUrl(path, items)

  return (
    <SidebarGroup>
      <SidebarGroupLabel className="text-[11px] font-medium tracking-wider text-muted-foreground/80 uppercase">{title}</SidebarGroupLabel>
      <SidebarMenu className="gap-0.5">
        {items.map((item) => {
          if (item.soon) return <SoonItem key={item.title} item={item} />
          if (item.items) {
            return state === 'collapsed' && !isMobile ? (
              <CollapsedDropdown key={item.title} item={item as NavCollapsible} activeUrl={activeUrl} />
            ) : (
              <CollapsibleItem key={item.title} item={item as NavCollapsible} activeUrl={activeUrl} />
            )
          }
          return <LinkItem key={item.title} item={item as NavLink} activeUrl={activeUrl} />
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}

const ITEM = 'h-8 text-[13px] text-sidebar-foreground data-[active=true]:font-medium data-[active=true]:text-foreground [&>svg]:size-[18px] [&>svg]:text-muted-foreground data-[active=true]:[&>svg]:text-primary'

function LinkItem({ item, activeUrl }: { item: NavLink; activeUrl: string }) {
  const { setOpenMobile } = useSidebar()
  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild isActive={item.url === activeUrl} tooltip={item.title} className={ITEM}>
        <Link to={item.url} onClick={() => setOpenMobile(false)}>
          {item.icon && <item.icon stroke={1.75} />}
          <span>{item.title}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

function SoonItem({ item }: { item: SidebarItem }) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton aria-disabled tooltip={`${item.title} · coming soon`} className={`${ITEM} cursor-default opacity-55 hover:bg-transparent`}>
        {item.icon && <item.icon stroke={1.75} />}
        <span>{item.title}</span>
      </SidebarMenuButton>
      <SidebarMenuBadge className="rounded-full border border-sidebar-border px-1.5 text-[10px] font-medium text-muted-foreground">Soon</SidebarMenuBadge>
    </SidebarMenuItem>
  )
}

function CollapsibleItem({ item, activeUrl }: { item: NavCollapsible; activeUrl: string }) {
  const { setOpenMobile } = useSidebar()
  return (
    <Collapsible asChild defaultOpen={item.items.some((s) => s.url === activeUrl)} className="group/collapsible">
      <SidebarMenuItem>
        <CollapsibleTrigger asChild>
          <SidebarMenuButton tooltip={item.title} className={ITEM}>
            {item.icon && <item.icon stroke={1.75} />}
            <span>{item.title}</span>
            <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenuSub>
            {item.items.map((sub) => (
              <SidebarMenuSubItem key={sub.url}>
                <SidebarMenuSubButton asChild isActive={sub.url === activeUrl}>
                  <Link to={sub.url} onClick={() => setOpenMobile(false)}>
                    <span>{sub.title}</span>
                  </Link>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  )
}

function CollapsedDropdown({ item, activeUrl }: { item: NavCollapsible; activeUrl: string }) {
  return (
    <SidebarMenuItem>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <SidebarMenuButton tooltip={item.title} isActive={item.items.some((s) => s.url === activeUrl)} className={ITEM}>
            {item.icon && <item.icon stroke={1.75} />}
            <span>{item.title}</span>
          </SidebarMenuButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="right" align="start" sideOffset={4}>
          <DropdownMenuLabel>{item.title}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {item.items.map((sub) => (
            <DropdownMenuItem key={sub.url} asChild>
              <Link to={sub.url} className={sub.url === activeUrl ? 'bg-accent' : ''}>
                {sub.title}
              </Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  )
}

// Longest matching prefix wins, so /admin/requests/123 keeps "Requests" active. /admin (Today) matches only itself.
function resolveActiveUrl(path: string, items: SidebarItem[]): string {
  const urls = items.flatMap((it) => [it.url, ...(it.items?.map((s) => s.url) ?? [])]).filter((u): u is string => !!u)
  return urls.filter((u) => path === u || (u !== '/admin' && path.startsWith(`${u}/`))).sort((a, b) => b.length - a.length)[0] ?? ''
}

type NavLink = SidebarItem & { url: string }
type NavCollapsible = SidebarItem & { items: SidebarSubItem[] }
