import { LoaderIcon, AlertTriangleIcon, ClockIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { formatTimestamp } from "@/lib/factor/format"
import type { VdsDetail } from "@/lib/factor/types"

// api-spec.md §4.2 + §7.4: `locked` covers three distinct situations that a
// support engineer needs to tell apart — explain which one is active instead
// of just showing a generic "locked" flag.
export function OperationBanner({ vds }: { vds: VdsDetail }) {
  if (!vds.locked) return null

  const op = vds.operation

  if (!op) {
    return (
      <Alert>
        <ClockIcon />
        <AlertTitle>Provisioning</AlertTitle>
        <AlertDescription>
          No heartbeat has been received for this VM yet — the agent hasn&apos;t
          reported actual state.
        </AlertDescription>
      </Alert>
    )
  }

  const isActive = op.state === "pending" || op.state === "running"

  if (isActive) {
    return (
      <Alert>
        <LoaderIcon className="animate-spin" />
        <AlertTitle>
          Operation in progress — {op.type} ({op.state})
        </AlertTitle>
        <AlertDescription>
          {op.step && <div>Step: {op.step}</div>}
          {op.reason && <div>Reason: {op.reason}</div>}
          <div>Started {formatTimestamp(op.created_at)}</div>
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <Alert variant="destructive">
      <AlertTriangleIcon />
      <AlertTitle>Drift detected — reconciliation not yet enqueued</AlertTitle>
      <AlertDescription>
        Desired and actual state disagree. The last operation ({op.type}) already
        finished ({op.state}
        {op.error ? `: ${op.error}` : ""}) at {formatTimestamp(op.updated_at)}, but a
        new reconciling operation hasn&apos;t been created yet — it should appear
        within one heartbeat cycle (~10-30s).
      </AlertDescription>
    </Alert>
  )
}
