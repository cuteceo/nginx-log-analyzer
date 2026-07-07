import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import type { VdsStatus } from "@/lib/factor/types"

// vds.status is free-text (api-spec.md §3) — style known values, fall back
// to a neutral badge for anything unrecognized instead of breaking.
const STATUS_STYLES: Record<string, string> = {
  active: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  pending: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  failed: "bg-destructive/10 text-destructive",
  blocked: "bg-destructive/10 text-destructive",
  unpaid: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
}

export function StatusBadge({ status }: { status: VdsStatus }) {
  const style = STATUS_STYLES[status] ?? "bg-muted text-muted-foreground"
  return (
    <Badge variant="outline" className={cn("border-transparent capitalize", style)}>
      {status}
    </Badge>
  )
}
