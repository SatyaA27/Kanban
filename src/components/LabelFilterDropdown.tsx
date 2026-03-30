import { useRef, useEffect } from 'react'
import type { Label } from '../types'

interface Props {
  open: boolean
  onClose: () => void
  labels: Label[]
  activeFilters: string[]
  onToggleFilter: (labelId: string) => void
  onClearFilters: () => void
}

export default function LabelFilterDropdown({
  open,
  onClose,
  labels,
  activeFilters,
  onToggleFilter,
  onClearFilters,
}: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose()
      }
    }
    if (open) {
      document.addEventListener('mousedown', handler)
    }
    return () => document.removeEventListener('mousedown', handler)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      ref={ref}
      className="absolute right-0 top-full mt-2 w-64 rounded-xl border border-gray-800 bg-gray-900 shadow-2xl z-50 overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
        <span className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
          Filter by Label
        </span>
        {activeFilters.length > 0 && (
          <button
            type="button"
            onClick={onClearFilters}
            className="text-[10px] text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Label list */}
      <div className="max-h-52 overflow-y-auto py-1">
        {labels.length === 0 && (
          <p className="text-xs text-gray-500 text-center py-4">
            No labels created yet
          </p>
        )}
        {labels.map((l) => (
          <label
            key={l.id}
            className="flex items-center gap-2.5 px-4 py-2 hover:bg-gray-800 cursor-pointer text-sm text-gray-200 transition-colors"
          >
            <input
              type="checkbox"
              checked={activeFilters.includes(l.id)}
              onChange={() => onToggleFilter(l.id)}
              className="accent-indigo-500 h-3.5 w-3.5"
            />
            <span
              className="inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold text-white/90"
              style={{ backgroundColor: l.color ?? '#6366f1' }}
            >
              {l.name}
            </span>
          </label>
        ))}
      </div>
    </div>
  )
}
