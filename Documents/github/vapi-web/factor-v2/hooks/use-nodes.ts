"use client"

import { listNodes } from "@/lib/factor/client"
import type { FactorNode } from "@/lib/factor/types"

import { usePolling } from "@/hooks/use-polling"

// api-spec.md §5.1: node inventory is essentially static — no liveness field
// is exposed today, so a slow timer is enough.
const NODES_POLL_MS = 45000

export function useNodes() {
  return usePolling<FactorNode[]>(listNodes, NODES_POLL_MS, [])
}
