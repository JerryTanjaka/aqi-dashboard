export async function fetchJSON(url, signal) {
  const r = await fetch(url, { signal })
  if (!r.ok) {
    const error = new Error(`Request failed (${r.status})`)
    error.status = r.status
    throw error
  }
  return r.json()
}

function qs(params = {}) {
  const parts = Object.entries(params)
    .filter(([, v]) => v != null && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
  return parts.length ? `?${parts.join('&')}` : ''
}

export async function loadAllData(filters = {}, signal) {
  const q = qs(filters)
  const endpoints = ['kpis', 'cities', 'timeseries', 'pollutants', 'missing']
  const responses = await Promise.allSettled(endpoints.map(name => fetchJSON(`/api/${name}${q}`, signal)))
  const unavailable = []
  const entries = endpoints.map((name, index) => {
    const response = responses[index]
    if (response.status === 'fulfilled') return [name, response.value]
    if (name !== 'pollutants' && name !== 'missing') throw response.reason
    unavailable.push(name)
    return [name, []]
  })
  return { ...Object.fromEntries(entries), unavailable }
}

export function loadPatterns(filters = {}, signal) {
  return fetchJSON(`/api/patterns${qs(filters)}`, signal)
}

export function loadCorrelations(filters = {}, signal) {
  return fetchJSON(`/api/correlations${qs(filters)}`, signal)
}

export function loadCities(filters = {}, signal) {
  return fetchJSON(`/api/cities${qs(filters)}`, signal)
}

export function loadTimeseries(filters = {}, signal) {
  return fetchJSON(`/api/timeseries${qs(filters)}`, signal)
}

export function loadMissing(filters = {}, signal) {
  return fetchJSON(`/api/missing${qs(filters)}`, signal)
}
