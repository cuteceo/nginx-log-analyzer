"use client"

import { useMemo } from "react"

import { getVds } from "@/lib/factor/client"
import type { VdsDetail } from "@/lib/factor/types"

import { usePolling } from "@/hooks/use-polling"

// api-spec.md §4.2: locked/operation can flip within one heartbeat cycle
// (~10-30s). Poll fast while an operation is in flight, slow down once idle.
const LOCKED_POLL_MS = 2000
const IDLE_POLL_MS = 10000

export function useVdsDetail(id: number) {
  const fetcher = useMemo(() => () => getVds(id), [id])
  return usePolling<VdsDetail>(
    fetcher,
    (data) => (data?.locked ? LOCKED_POLL_MS : IDLE_POLL_MS),
    [id]
  )
}
