"use client"

import Link from "next/link"
import { AlertTriangleIcon, ServerCogIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import { SiteHeader } from "@/components/site-header"
import { useNodes } from "@/hooks/use-nodes"

export default function NodesPage() {
  const { data: nodes, loading, error } = useNodes()

  return (
    <>
      <SiteHeader title="Nodes" />
      <div className="flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
        {error && (
          <Alert variant="destructive">
            <AlertTriangleIcon />
            <AlertTitle>Could not reach the Factor CP</AlertTitle>
            <AlertDescription>{error.message}</AlertDescription>
          </Alert>
        )}

        <Alert>
          <ServerCogIcon />
          <AlertTitle>Node inventory is read-only here</AlertTitle>
          <AlertDescription>
            The CP has no create/edit/delete route for nodes yet (api-spec.md §5.1,
            §8) — node management happens out-of-band. There is also no liveness or
            last-heartbeat field, so this list is near-static.
          </AlertDescription>
        </Alert>

        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader className="bg-muted">
              <TableRow>
                <TableHead>Node</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>BGP AS</TableHead>
                <TableHead>Uplink iface</TableHead>
                <TableHead>Overlay IP</TableHead>
                <TableHead>Underlay IP</TableHead>
                <TableHead>Underlay GW</TableHead>
                <TableHead>Mgmt GW</TableHead>
                <TableHead>MAC</TableHead>
                <TableHead className="text-right">VMs</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={10}>
                      <Skeleton className="h-6 w-full" />
                    </TableCell>
                  </TableRow>
                ))
              ) : !nodes || nodes.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={10}
                    className="py-8 text-center text-muted-foreground"
                  >
                    No nodes registered.
                  </TableCell>
                </TableRow>
              ) : (
                nodes.map((node) => (
                  <TableRow key={node.id}>
                    <TableCell className="font-medium">{node.node}</TableCell>
                    <TableCell className="text-muted-foreground">{node.location}</TableCell>
                    <TableCell className="text-muted-foreground">{node.bgp_as}</TableCell>
                    <TableCell className="text-muted-foreground">{node.source_iface}</TableCell>
                    <TableCell className="text-muted-foreground">{node.overlay_ip}</TableCell>
                    <TableCell className="text-muted-foreground">{node.underlay_ip}</TableCell>
                    <TableCell className="text-muted-foreground">{node.underlay_gw}</TableCell>
                    <TableCell className="text-muted-foreground">{node.mgmt_gw ?? "—"}</TableCell>
                    <TableCell className="text-muted-foreground">{node.mac_addr}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/?node=${encodeURIComponent(node.node)}`}>
                          View VMs
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </>
  )
}
