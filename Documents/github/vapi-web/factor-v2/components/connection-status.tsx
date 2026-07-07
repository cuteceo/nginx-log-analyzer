"use client"

import { cn } from "@/lib/utils"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"
import { useNodes } from "@/hooks/use-nodes"

// No auth layer sits in front of the CP yet (api-spec.md §2), so there's no
// user session to show here — surface CP reachability instead.
export function ConnectionStatus() {
  const { data, error, loading } = useNodes()
  const connected = !loading && !error

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton size="lg" className="cursor-default hover:bg-transparent">
          <span
            className={cn(
              "size-2 shrink-0 rounded-full",
              loading
                ? "bg-muted-foreground/40"
                : connected
                  ? "bg-emerald-500"
                  : "bg-destructive"
            )}
          />
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-medium">
              {loading ? "Connecting…" : connected ? "Factor CP" : "CP unreachable"}
            </span>
            <span className="truncate text-xs text-muted-foreground">
              {connected
                ? `${data?.length ?? 0} node${data?.length === 1 ? "" : "s"} online`
                : (error?.message ?? "")}
            </span>
          </div>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
