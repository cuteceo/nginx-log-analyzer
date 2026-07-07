import { LockIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

export function LockedBadge({ className }: { className?: string }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border-transparent bg-amber-500/10 text-amber-600 dark:text-amber-400",
        className
      )}
    >
      <LockIcon className="size-3" />
      Locked
    </Badge>
  )
}
