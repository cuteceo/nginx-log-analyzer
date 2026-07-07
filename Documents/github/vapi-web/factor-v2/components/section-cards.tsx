import { AlertTriangleIcon, PowerIcon, ServerCogIcon, ServerIcon } from "lucide-react"

import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import type { FactorNode, Vds } from "@/lib/factor/types"

export function SectionCards({
  vds,
  nodes,
  loading,
}: {
  vds: Vds[] | null
  nodes: FactorNode[] | null
  loading: boolean
}) {
  const total = vds?.length ?? 0
  const poweredOn = vds?.filter((v) => v.power_state === "on").length ?? 0
  const attention =
    vds?.filter((v) => v.status === "failed" || v.status === "blocked").length ?? 0
  const locations = new Set((nodes ?? []).map((n) => n.location)).size

  return (
    <div className="grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 dark:*:data-[slot=card]:bg-card">
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Virtual Machines</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {loading ? <Skeleton className="h-8 w-16" /> : total}
          </CardTitle>
          <CardAction>
            <ServerIcon className="size-4 text-muted-foreground" />
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="text-muted-foreground">Across all nodes and locations</div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Powered On</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {loading ? <Skeleton className="h-8 w-16" /> : poweredOn}
          </CardTitle>
          <CardAction>
            <PowerIcon className="size-4 text-emerald-500" />
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="text-muted-foreground">
            {total > 0 ? `${Math.round((poweredOn / total) * 100)}% of the fleet` : "Desired power state"}
          </div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Needs attention</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {loading ? <Skeleton className="h-8 w-16" /> : attention}
          </CardTitle>
          <CardAction>
            <AlertTriangleIcon className="size-4 text-destructive" />
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="text-muted-foreground">Failed or blocked status</div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Nodes</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {loading ? <Skeleton className="h-8 w-16" /> : (nodes?.length ?? 0)}
          </CardTitle>
          <CardAction>
            <ServerCogIcon className="size-4 text-muted-foreground" />
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="text-muted-foreground">
            {locations > 0 ? `${locations} location${locations === 1 ? "" : "s"}` : "Hypervisor inventory"}
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}
