'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useRef, useState, useTransition } from 'react'
import type { FilterParams, PlanetType } from '@/types/planet'

// How long typing must pause before the search goes to the server: a keystroke is not a question yet.
const SEARCH_PAUSE_MS = 300

const PLANET_TYPES: { value: PlanetType | ''; label: string }[] = [
  { value: '',             label: 'All Types' },
  { value: 'rocky',       label: 'Rocky' },
  { value: 'earth-like',  label: 'Earth-like' },
  { value: 'ocean-world', label: 'Ocean World' },
  { value: 'sub-neptune', label: 'Sub-Neptune' },
  { value: 'gas-giant',   label: 'Gas Giant' },
  { value: 'hot-jupiter', label: 'Hot Jupiter' },
]

const TEMP_RANGES = [
  { value: '',            label: 'Any Temp' },
  { value: '0-200',       label: '< 200 K (Frozen)' },
  { value: '200-400',     label: '200–400 K (Habitable)' },
  { value: '400-1000',    label: '400–1000 K (Hot)' },
  { value: '1000-99999',  label: '> 1000 K (Extreme)' },
]

interface FilterBarProps {
  filters: FilterParams
  onChange: (filters: FilterParams) => void
}

export function FilterBar({ filters, onChange }: FilterBarProps) {
  const router       = useRouter()
  const pathname     = usePathname()
  const searchParams = useSearchParams()

  const [pending, startTransition] = useTransition()

  // Accept multiple key→value pairs so all changes land in a single URL change. It replaces the history entry: Back
  // goes to the page before the filtering, not through every letter typed.
  const updateParams = useCallback(
    (updates: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString())
      for (const [key, value] of Object.entries(updates)) {
        if (value) params.set(key, value); else params.delete(key)
      }
      params.delete('cursor')
      startTransition(() => router.replace(`${pathname}?${params.toString()}`))
    },
    [pathname, router, searchParams]
  )

  // The box answers at once; the server is asked once typing pauses.
  const [text, setText] = useState(filters.q ?? '')
  const sent = useRef(filters.q ?? '')
  const typed = useRef(false)
  useEffect(() => {
    if (!typed.current || text === sent.current) return
    const timer = setTimeout(() => { sent.current = text; updateParams({ q: text }) }, SEARCH_PAUSE_MS)
    return () => clearTimeout(timer)
  }, [text, updateParams])

  return (
    <div
      className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-800 bg-slate-950 p-3"
      aria-busy={pending}
    >
      <input
        type="search"
        placeholder="Search planets…"
        aria-label="Search"
        value={text}
        onChange={(e) => {
          typed.current = true
          setText(e.target.value)
          onChange({ ...filters, q: e.target.value || undefined, cursor: undefined })
        }}
        className="min-w-[180px] flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
      />
      <span role="status" aria-live="polite" className={`text-xs text-blue-400 transition-opacity ${pending ? 'opacity-100' : 'opacity-0'}`}>
        {pending ? 'Searching…' : ''}
      </span>

      <select
        aria-label="Type"
        value={filters.type ?? ''}
        onChange={(e) => {
          updateParams({ type: e.target.value })
          onChange({ ...filters, type: (e.target.value as PlanetType) || undefined, cursor: undefined })
        }}
        className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200 focus:border-blue-500 focus:outline-none"
      >
        {PLANET_TYPES.map(({ value, label }) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>

      <select
        aria-label="Temperature"
        value={
          filters.tempMin != null
            ? `${filters.tempMin}-${filters.tempMax ?? 99999}`
            : ''
        }
        onChange={(e) => {
          const val = e.target.value
          if (val) {
            const [min, max] = val.split('-').map(Number)
            updateParams({ tempMin: String(min), tempMax: String(max) })
            onChange({ ...filters, tempMin: min, tempMax: max, cursor: undefined })
          } else {
            updateParams({ tempMin: '', tempMax: '' })
            onChange({ ...filters, tempMin: undefined, tempMax: undefined, cursor: undefined })
          }
        }}
        className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200 focus:border-blue-500 focus:outline-none"
      >
        {TEMP_RANGES.map(({ value, label }) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>
    </div>
  )
}
