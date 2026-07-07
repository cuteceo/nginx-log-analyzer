import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import type { PowerState } from "@/lib/factor/types"

export function PowerBadge({
  power,
  label,
}: {
  power: PowerState
  label?: string
}) {
  const isOn = power === "on"
  return (
    <Badge
      variant="outline"
      className={cn(
        "border-transparent",
        isOn
          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          : "bg-muted text-muted-foreground"
      )}
    >
      <span
        className={cn(
          "size-1.5 rounded-full",
          isOn ? "bg-emerald-500" : "bg-muted-foreground/50"
        )}
      />
      {label ?? (isOn ? "On" : "Off")}
    </Badge>
  )
}
