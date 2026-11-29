import { useEffect, useState } from 'react'

const caches = new WeakMap()
const MAX_ENTRIES = 24

export default function useAnalysis(load, params) {
  const enabled = params != null
  const { city, from, to } = params ?? {}
  const key = JSON.stringify([city, from, to])
  const cache = caches.get(load)
  const [state, setState] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const data = enabled ? cache?.get(key) ?? null : null
  const error = enabled && !data && state?.key === key && state.attempt === attempt
  useEffect(() => {
    if (!enabled) return
    const resourceCache = caches.get(load) ?? new Map()
    if (resourceCache.has(key)) return
    const controller = new AbortController()
    load({ city, from, to }, controller.signal).then(data => {
      if (controller.signal.aborted) return
      if (resourceCache.size >= MAX_ENTRIES) resourceCache.delete(resourceCache.keys().next().value)
      resourceCache.set(key, data)
      caches.set(load, resourceCache)
      setState({ key, attempt: -1 })
    }).catch(() => {
      if (!controller.signal.aborted) setState({ key, attempt })
    })
    return () => controller.abort()
  }, [enabled, load, key, city, from, to, attempt])
  return { data, error, retry: () => setAttempt(value => value + 1) }
}
