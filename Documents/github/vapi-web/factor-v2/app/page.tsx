"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import { AlertTriangleIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

import { DataTable } from "@/components/data-table"
import { SectionCards } from "@/components/section-cards"
import { SiteHeader } from "@/components/site-header"
import { VdsDistributionChart } from "@/components/vds-distribution-chart"
import { useNodes } from "@/hooks/use-nodes"
import { useVdsList } from "@/hooks/use-vds-list"

function DashboardContent() {
  const searchParams = useSearchParams()
  const initialNodeFilter = searchParams.get("node") ?? undefined

  const { data: vds, loading: vdsLoading, error } = useVdsList()
  const { data: nodes, loading: nodesLoading } = useNodes()

  return (
    <>
      <SiteHeader title="Dashboard" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            {error && (
              <div className="px-4 lg:px-6">
                <Alert variant="destructive">
                  <AlertTriangleIcon />
                  <AlertTitle>Could not reach the Factor CP</AlertTitle>
                  <AlertDescription>{error.message}</AlertDescription>
                </Alert>
              </div>
            )}
            <SectionCards
              vds={vds}
              nodes={nodes}
              loading={vdsLoading || nodesLoading}
            />
            <div className="px-4 lg:px-6">
              <VdsDistributionChart vds={vds} loading={vdsLoading} />
            </div>
            <DataTable
              vds={vds}
              nodes={nodes}
              loading={vdsLoading}
              initialNodeFilter={initialNodeFilter}
            />
          </div>
        </div>
      </div>
    </>
  )
}

export default function DashboardPage() {
  return (
    <React.Suspense fallback={null}>
      <DashboardContent />
    </React.Suspense>
  )
}
