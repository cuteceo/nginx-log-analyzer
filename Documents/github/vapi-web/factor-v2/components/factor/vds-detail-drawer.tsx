"use client"

import { AlertTriangleIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { Skeleton } from "@/components/ui/skeleton"

import { LockedBadge } from "@/components/factor/locked-badge"
import { OperationBanner } from "@/components/factor/operation-banner"
import { PowerBadge } from "@/components/factor/power-badge"
import { PowerControls } from "@/components/factor/power-controls"
import { SecretField } from "@/components/factor/secret-field"
import { StatusBadge } from "@/components/factor/status-badge"
import { useIsMobile } from "@/hooks/use-mobile"
import { useVdsDetail } from "@/hooks/use-vds-detail"
import { FactorApiError } from "@/lib/factor/client"
import { formatGiB, formatMiB, formatTimestamp } from "@/lib/factor/format"

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm">{value}</span>
    </div>
  )
}

function VdsDetailBody({ id }: { id: number }) {
  const { data: vds, error, loading, refresh } = useVdsDetail(id)

  if (error instanceof FactorApiError && error.status === 404) {
    return (
      <Alert variant="destructive" className="mx-4">
        <AlertTriangleIcon />
        <AlertTitle>VM not found</AlertTitle>
        <AlertDescription>
          No VM with id {id} exists (or it has been deleted).
        </AlertDescription>
      </Alert>
    )
  }

  if (loading || !vds) {
    return (
      <div className="space-y-3 px-4">
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4 overflow-y-auto px-4 pb-4 text-sm">
      <OperationBanner vds={vds} />

      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={vds.status} />
        <PowerBadge power={vds.power_state} label={`Desired: ${vds.power_state}`} />
        {vds.locked && <LockedBadge />}
      </div>

      <PowerControls vds={vds} onIssued={refresh} />

      <div className="grid grid-cols-2 gap-4 border-t pt-4 sm:grid-cols-3">
        <Field label="Customer" value={vds.customer} />
        <Field label="Node" value={vds.node ?? "unscheduled"} />
        <Field label="Location" value={vds.location} />
        <Field label="Image" value={vds.image ?? "—"} />
        <Field label="Boot mode" value={vds.boot_mode} />
        <Field label="vCPU" value={vds.vcpu} />
        <Field label="RAM" value={formatMiB(vds.ram)} />
        <Field label="Disk" value={formatGiB(vds.disk)} />
        <Field
          label="Root password"
          value={vds.root_pass ? <SecretField value={vds.root_pass} /> : "—"}
        />
        <Field label="Comment" value={vds.comment ?? "—"} />
        <Field label="Created" value={formatTimestamp(vds.created_at)} />
        <Field label="Updated" value={formatTimestamp(vds.updated_at)} />
      </div>

      {vds.operation && (
        <div className="grid grid-cols-2 gap-4 border-t pt-4 sm:grid-cols-3">
          <Field label="Last op type" value={vds.operation.type} />
          <Field label="Last op state" value={vds.operation.state} />
          <Field label="Reason" value={vds.operation.reason ?? "—"} />
          <Field label="Step" value={vds.operation.step ?? "—"} />
          <Field label="Error" value={vds.operation.error ?? "—"} />
        </div>
      )}
    </div>
  )
}

export function VdsDetailDrawer({
  vdsId,
  title,
  open,
  onOpenChange,
}: {
  vdsId: number | null
  title: string
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const isMobile = useIsMobile()

  return (
    <Drawer open={open} onOpenChange={onOpenChange} direction={isMobile ? "bottom" : "right"}>
      <DrawerContent>
        <DrawerHeader className="gap-1">
          <DrawerTitle>{title}</DrawerTitle>
          <DrawerDescription>VM #{vdsId}</DrawerDescription>
        </DrawerHeader>
        {open && vdsId !== null && <VdsDetailBody id={vdsId} />}
      </DrawerContent>
    </Drawer>
  )
}
