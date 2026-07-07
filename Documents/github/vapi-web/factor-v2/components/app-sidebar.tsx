"use client"

import * as React from "react"
import Link from "next/link"
import {
  LayoutDashboardIcon,
  ServerIcon,
  ServerCogIcon,
} from "lucide-react"

import { NavMain } from "@/components/nav-main"
import { ConnectionStatus } from "@/components/connection-status"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

const navMain = [
  { title: "Dashboard", url: "/", icon: <LayoutDashboardIcon /> },
  { title: "Virtual Machines", url: "/vds", icon: <ServerIcon /> },
  { title: "Nodes", url: "/nodes", icon: <ServerCogIcon /> },
]

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:p-1.5!"
            >
              <Link href="/">
                <ServerCogIcon className="size-5!" />
                <span className="text-base font-semibold">Factor</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
      </SidebarContent>
      <SidebarFooter>
        <ConnectionStatus />
      </SidebarFooter>
    </Sidebar>
  )
}
