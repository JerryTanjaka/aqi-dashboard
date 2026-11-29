import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

const FilterContext = createContext(null)
const CITY_STORAGE_KEY = 'aeris.city'
export const DEFAULT_CITY = 'Antananarivo'

function readCity() {
  try {
    return localStorage.getItem(CITY_STORAGE_KEY)?.trim() || DEFAULT_CITY
  } catch {
    return DEFAULT_CITY
  }
}

export const PRESETS = [
  { id: 'all', label: 'Tout', days: null },
  { id: '7d', label: '7 j', days: 7 },
  { id: '30d', label: '30 j', days: 30 },
  { id: '90d', label: '90 j', days: 90 },
  { id: '1y', label: '1 an', days: 365 },
]

function toISO(d) {
  return d.toISOString().slice(0, 10)
}

export default function FilterProvider({ children }) {
  const [mode, setMode] = useState('expert')
  const [city, setCity] = useState(readCity)
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [presetId, setPresetId] = useState('all')
  const [range, setRange] = useState({ min: '', max: '' })
  // Vrai tant que la période par défaut (30 j) attend la plage de dates : évite de charger puis
  // d'afficher brièvement toute la période avant de basculer sur les 30 derniers jours.
  const [awaitingDefault, setAwaitingDefault] = useState(true)

  useEffect(() => {
    try {
      localStorage.setItem(CITY_STORAGE_KEY, city)
    } catch {
      // The city remains selected for this session when storage is unavailable.
    }
  }, [city])

  const applyPreset = useCallback(
    (id) => {
      defaultApplied.current = true
      setAwaitingDefault(false)
      setPresetId(id)
      const p = PRESETS.find((x) => x.id === id)
      if (!p || !p.days || !range.max) {
        setFrom('')
        setTo('')
        return
      }
      const maxDate = new Date(range.max.slice(0, 10))
      const fromDate = new Date(maxDate)
      fromDate.setUTCDate(maxDate.getUTCDate() - (p.days - 1))
      setFrom(toISO(fromDate))
      setTo(toISO(maxDate))
    },
    [range.max],
  )

  const setCustom = useCallback((fromV, toV) => {
    defaultApplied.current = true
    setAwaitingDefault(false)
    setPresetId('custom')
    setFrom(fromV || '')
    setTo(toV || '')
  }, [])

  const defaultApplied = useRef(false)
  // Plage introuvable (erreur réseau, base vide) : on garde « Tout » plutôt que de bloquer le chargement.
  const skipDefault = useCallback(() => {
    defaultApplied.current = true
    setAwaitingDefault(false)
  }, [])
  const reset = useCallback(() => {
    setCity('all')
    applyPreset('all')
  }, [applyPreset])

  useEffect(() => {
    if (!defaultApplied.current && range.max && presetId === 'all' && !from && !to) {
      defaultApplied.current = true
      applyPreset('30d')
    }
  }, [range.max, presetId, from, to, applyPreset])

  const value = useMemo(
    () => ({
      mode,
      setMode,
      city,
      setCity,
      from,
      to,
      presetId,
      applyPreset,
      setCustom,
      reset,
      validDates: !from || !to || from <= to,
      range,
      setRange,
      awaitingDefault,
      skipDefault,
      filtersKey: JSON.stringify({ city, from, to }),
      filterParams: { city: city === 'all' ? undefined : city, from: from || undefined, to: to || undefined },
    }),
    [mode, city, from, to, presetId, applyPreset, setCustom, reset, range, awaitingDefault, skipDefault],
  )

  return <FilterContext.Provider value={value}>{children}</FilterContext.Provider>
}

export function useFilters() {
  const ctx = useContext(FilterContext)
  if (!ctx) throw new Error('useFilters must be used within FilterProvider')
  return ctx
}
