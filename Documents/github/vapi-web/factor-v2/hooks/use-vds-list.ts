"use client"

import { useMemo } from "react"

import { listVds } from "@/lib/factor/client"
import type { Vds } from "@/lib/factor/types"

import { usePolling } from "@/hooks/use-polling"

// api-spec.md §4.1: desired state only changes on operator action, so a 5-15s
// poll on the list view is plenty.
const LIST_POLL_MS = 8000

export function useVdsList(node?: string) {
  const fetcher = useMemo(() => () => listVds(node), [node])
  return usePolling<Vds[]>(fetcher, LIST_POLL_MS, [node])
}
