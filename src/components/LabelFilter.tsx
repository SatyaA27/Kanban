import { useState, useRef, useEffect } from 'react'
import type { Label } from '../types'

interface Props {
  labels: Label[]
  selected: string[]
  onChange: (ids: string[]) => void
}

export default function LabelFilter({ labels, selected, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const toggle = (id: string) => {
    onChange(
      selected.includes(id)
        ? selected.filter((s) => s !== id)
        : [...selected, id]
    )
  }

  const clearAll = () => onChange([])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-all duration-200 ${
          selected.length > 0
            ? 'border-indigo-500/60 bg-indigo-500/15 text-indigo-300 hover:bg-indigo-500/25'
            : 'border-gray-700 bg-gray-800/60 text-gray-300 hover:border-gray-600 hover:bg-gray-800'
        }`}
      >
        {/* Filter icon */}
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
        </svg>
        Filter
        {selected.length > 0 && (
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-500 text-[10px] font-bold text-white">
            {selected.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-gray-700 bg-gray-900 shadow-2xl overflow-hidden animate-dropdown">
          <div className="px-3 py-2.5 border-b border-gray-800 flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Filter by Label</span>
            {selected.length > 0 && (
              <button
                onClick={clearAll}
                className="text-[10px] text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
              >
                Clear all
              </button>
            )}
          </div>

          <div className="max-h-52 overflow-y-auto py-1">
            {labels.length === 0 && (
              <p className="px-3 py-3 text-xs text-gray-500 text-center">No labels created yet</p>
            )}
            {labels.map((label) => (
              <label
                key={label.id}
                className="flex items-center gap-2.5 px-3 py-2 hover:bg-gray-800/80 cursor-pointer text-sm text-gray-200 transition-colors"
              >
                <input
                  type="checkbox"
                  checked={selected.includes(label.id)}
                  onChange={() => toggle(label.id)}
                  className="accent-indigo-500 h-3.5 w-3.5 rounded"
                />
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: label.color ?? '#6366f1' }}
                />
                <span className="truncate">{label.name}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
