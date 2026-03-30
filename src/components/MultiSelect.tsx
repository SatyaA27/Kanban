import { useState, useRef, useEffect } from 'react'

interface Option {
  id: string
  label: string
  color?: string | null
}

interface Props {
  options: Option[]
  selected: string[]
  onChange: (ids: string[]) => void
  placeholder?: string
  onCreateNew?: (name: string) => Promise<void>
  createLabel?: string
}

export default function MultiSelect({
  options,
  selected,
  onChange,
  placeholder = 'Select…',
  onCreateNew,
  createLabel = 'Create new',
}: Props) {
  const [open, setOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [newName, setNewName] = useState('')
  const ref = useRef<HTMLDivElement>(null)

  // Close on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
        setCreating(false)
      }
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

  const handleCreate = async () => {
    if (!newName.trim() || !onCreateNew) return
    await onCreateNew(newName.trim())
    setNewName('')
    setCreating(false)
  }

  const selectedLabels = options.filter((o) => selected.includes(o.id))

  return (
    <div ref={ref} className="relative">
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-2 flex-wrap min-h-[38px] rounded-lg border border-gray-700 bg-gray-800/60 px-3 py-1.5 text-sm text-gray-200 hover:border-gray-600 transition-colors text-left"
      >
        {selectedLabels.length === 0 ? (
          <span className="text-gray-500">{placeholder}</span>
        ) : (
          selectedLabels.map((o) => (
            <span
              key={o.id}
              className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium bg-gray-700 text-gray-200"
            >
              {o.color && (
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: o.color }}
                />
              )}
              {o.label}
            </span>
          ))
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute z-50 mt-1 w-full max-h-52 overflow-y-auto rounded-lg border border-gray-700 bg-gray-850 shadow-xl bg-gray-900">
          {options.map((o) => (
            <label
              key={o.id}
              className="flex items-center gap-2.5 px-3 py-2 hover:bg-gray-800 cursor-pointer text-sm text-gray-200 transition-colors"
            >
              <input
                type="checkbox"
                checked={selected.includes(o.id)}
                onChange={() => toggle(o.id)}
                className="accent-indigo-500 h-3.5 w-3.5"
              />
              {o.color && (
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: o.color }}
                />
              )}
              {o.label}
            </label>
          ))}

          {/* Create new */}
          {onCreateNew && !creating && (
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="w-full text-left px-3 py-2 text-xs text-indigo-400 hover:bg-gray-800 transition-colors"
            >
              + {createLabel}
            </button>
          )}

          {creating && (
            <div className="flex items-center gap-2 px-3 py-2 border-t border-gray-700">
              <input
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                placeholder="Name…"
                className="flex-1 bg-gray-800 border border-gray-600 rounded px-2 py-1 text-xs text-gray-200 outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={handleCreate}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
              >
                Add
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
