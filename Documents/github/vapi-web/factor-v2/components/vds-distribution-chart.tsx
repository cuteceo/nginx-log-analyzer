"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import type { Vds } from "@/lib/factor/types"

const chartConfig = {
  count: {
    label: "Virtual machines",
    color: "var(--primary)",
  },
} satisfies ChartConfig

export function VdsDistributionChart({
  vds,
  loading,
}: {
  vds: Vds[] | null
  loading: boolean
}) {
  const counts = new Map<string, number>()
  for (const v of vds ?? []) {
    const key = v.node ?? "unscheduled"
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  const data = Array.from(counts, ([node, count]) => ({ node, count })).sort(
    (a, b) => b.count - a.count
  )

  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle>Virtual machines by node</CardTitle>
        <CardDescription>Current distribution across hypervisors</CardDescription>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        {loading ? (
          <Skeleton className="h-[250px] w-full" />
        ) : data.length === 0 ? (
          <p className="text-sm text-muted-foreground">No VMs yet.</p>
        ) : (
          <ChartContainer config={chartConfig} className="aspect-auto h-[250px] w-full">
            <BarChart data={data}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="node" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={28} />
              <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
              <Bar dataKey="count" fill="var(--color-count)" radius={4} />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}
