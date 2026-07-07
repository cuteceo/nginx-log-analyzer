"use client"

import * as React from "react"
import { toast } from "sonner"
import {
  PowerIcon,
  PowerOffIcon,
  RotateCcwIcon,
  RefreshCwIcon,
  ZapOffIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { powerVds } from "@/lib/factor/client"
import type { PowerCommand, VdsDetail } from "@/lib/factor/types"

// api-spec.md §4.3: only offer the commands whose precondition currently
// holds, and disable everything while the VM is locked.
const ACTIONS: Record<
  PowerCommand,
  { label: string; icon: React.ElementType; destructive?: boolean; confirm?: string }
> = {
  on: { label: "Power on", icon: PowerIcon },
  off: { label: "Shut down", icon: PowerOffIcon },
  reboot: { label: "Reboot", icon: RotateCcwIcon },
  hard_off: {
    label: "Force off",
    icon: ZapOffIcon,
    destructive: true,
    confirm:
      "This force-kills the VM immediately instead of a graceful shutdown. Unsaved data may be lost.",
  },
  reset: {
    label: "Hard reset",
    icon: RefreshCwIcon,
    destructive: true,
    confirm:
      "This force-kills the VM and powers it back on. It stays locked across both operations.",
  },
}

export function PowerControls({
  vds,
  onIssued,
}: {
  vds: VdsDetail
  onIssued: () => void
}) {
  const [pending, setPending] = React.useState<PowerCommand | null>(null)
  const [confirmCommand, setConfirmCommand] = React.useState<PowerCommand | null>(null)

  const available: PowerCommand[] =
    vds.power_state === "on" ? ["off", "hard_off", "reboot", "reset"] : ["on"]

  async function run(command: PowerCommand) {
    setPending(command)
    try {
      await toast.promise(powerVds(vds.id, command), {
        loading: `Sending "${ACTIONS[command].label}"…`,
        success: () => {
          onIssued()
          return `${ACTIONS[command].label} issued.`
        },
        error: (err) => (err instanceof Error ? err.message : "Power command failed"),
      })
    } finally {
      setPending(null)
      setConfirmCommand(null)
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {available.map((command) => {
        const action = ACTIONS[command]
        const Icon = action.icon
        return (
          <Button
            key={command}
            variant={action.destructive ? "destructive" : "outline"}
            disabled={vds.locked || pending !== null}
            onClick={() =>
              action.confirm ? setConfirmCommand(command) : run(command)
            }
          >
            <Icon />
            {action.label}
          </Button>
        )
      })}

      <Dialog
        open={confirmCommand !== null}
        onOpenChange={(open) => !open && setConfirmCommand(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {confirmCommand ? ACTIONS[confirmCommand].label : ""}?
            </DialogTitle>
            <DialogDescription>
              {confirmCommand ? ACTIONS[confirmCommand].confirm : ""}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmCommand(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={pending !== null}
              onClick={() => confirmCommand && run(confirmCommand)}
            >
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
