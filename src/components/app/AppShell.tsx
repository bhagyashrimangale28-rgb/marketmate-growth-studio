import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, Store, Package, PenLine, Megaphone, Users, BadgePercent, BarChart3, Lightbulb, Briefcase, Sprout, FlaskConical } from "lucide-react";
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { Switch } from "@/components/ui/switch";
import { update, useAppData } from "@/lib/store";

export const NAV = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Business Profile", url: "/profile", icon: Store },
  { title: "Products & Services", url: "/products", icon: Package },
  { title: "AI Content Generator", url: "/content", icon: PenLine },
  { title: "Campaign Planner", url: "/campaigns", icon: Megaphone },
  { title: "Customer Segmentation", url: "/segments", icon: Users },
  { title: "Offers & Discounts", url: "/offers", icon: BadgePercent },
  { title: "Marketing Analytics", url: "/analytics", icon: BarChart3 },
  { title: "AI Recommendations", url: "/recommendations", icon: Lightbulb },
  { title: "Business Insights", url: "/insights", icon: Briefcase },
] as const;

function AppSidebar() {
  const path = useRouterState({ select: (r) => r.location.pathname });
  const { setOpenMobile } = useSidebar();
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <Link to="/" className="flex items-center gap-2 px-1 py-2" onClick={() => setOpenMobile(false)}>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground"><Sprout className="size-5" /></span>
          <span className="min-w-0 group-data-[collapsible=icon]:hidden">
            <span className="block truncate font-bold text-sidebar-accent-foreground">MarketMate AI</span>
            <span className="block truncate text-[11px] text-sidebar-foreground/70">Smart Marketing. Simple Growth.</span>
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild isActive={path === item.url} tooltip={item.title}>
                    <Link to={item.url} onClick={() => setOpenMobile(false)}>
                      <item.icon className="size-4" /> <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

function TopBar() {
  const data = useAppData();
  const path = useRouterState({ select: (r) => r.location.pathname });
  const current = NAV.find((n) => n.url === path)?.title ?? "MarketMate AI";
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-background/85 px-3 backdrop-blur sm:px-5">
      <SidebarTrigger aria-label="Toggle navigation" />
      <span className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">{current}</span>
      <label className="flex shrink-0 items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium">
        <FlaskConical className="size-3.5 text-warning-foreground" />
        <span className="hidden sm:inline">Demo Mode</span>
        <Switch aria-label="Demo Mode" checked={data?.demoMode ?? false} disabled={!data} onCheckedChange={(v) => update((d) => ({ ...d, demoMode: v }))} />
      </label>
    </header>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar />
          <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
