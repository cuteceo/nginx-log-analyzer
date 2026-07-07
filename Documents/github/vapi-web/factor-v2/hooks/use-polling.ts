"use client"

import { useCallback, useEffect, useRef, useState } from "react"

interface PollingState<T> {
  data: T | null
  error: Error | null
  loading: boolean
  refreshing: boolean
}

/**
 * Fetches `fetcher()` immediately, then again after each response using a
 * delay that can depend on the data just received (e.g. poll faster while a
 * VDS is locked, slower once it settles — see api-spec.md §4.2).
 */
export function usePolling<T>(
  fetcher: () => Promise<T>,
  intervalMs: number | ((data: T | null) => number),
  deps: React.DependencyList = []
) {
  const [state, setState] = useState<PollingState<T>>({
    data: null,
    error: null,
    loading: true,
    refreshing: false,
  })

  const fetcherRef = useRef(fetcher)
  fetcherRef.current = fetcher
  const stateRef = useRef(state)
  stateRef.current = state
  const intervalRef = useRef(intervalMs)
  intervalRef.current = intervalMs

  const run = useCallback(async (isInitial: boolean) => {
    setState((s) => ({ ...s, refreshing: !isInitial }))
    try {
      const data = await fetcherRef.current()
      setState({ data, error: null, loading: false, refreshing: false })
    } catch (err) {
      setState((s) => ({
        ...s,
        error: err instanceof Error ? err : new Error(String(err)),
        loading: false,
        refreshing: false,
      }))
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    let timer: ReturnType<typeof setTimeout>

    async function tick(isInitial: boolean) {
      if (cancelled) return
      await run(isInitial)
      if (cancelled) return
      const delay =
        typeof intervalRef.current === "function"
          ? intervalRef.current(stateRef.current.data)
          : intervalRef.current
      timer = setTimeout(() => tick(false), delay)
    }

    setState({ data: null, error: null, loading: true, refreshing: false })
    tick(true)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { ...state, refresh: () => run(false) }
}
