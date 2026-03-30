import { useState } from 'react'
import type { Label } from '../types'
import { LABEL_COLORS } from '../types'

interface Props {
  open: boolean
  onClose: () => void
  labels: Label[]
  onCreateLabel: (name: string, color: string) => Promise<Label | null>
  onDeleteLabel: (id: string) => Promise<boolean>
}

export default function LabelsPanel({
  open,
  onClose,
  labels,
  onCreateLabel,
  onDeleteLabel,
}: Props) {
  const [name, setName] = useState('')
  const [selectedColor, setSelectedColor] = useState(LABEL_COLORS[0])
  const [adding, setAdding] = useState(false)

  if (!open) return null

  const handleAdd = async () => {
    if (!name.trim()) return
    setAdding(true)
    await onCreateLabel(name.trim(), selectedColor)
    setName('')
    setSelectedColor(LABEL_COLORS[Math.floor(Math.random() * LABEL_COLORS.length)])
    setAdding(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative w-full max-w-sm rounded-2xl border border-gray-800 bg-gray-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-800 px-6 py-4">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <span className="text-xl">🏷️</span> Labels
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-500 hover:text-gray-300 transition-colors text-xl leading-none"
          >
            ✕
          </button>
        </div>

        {/* Labels list */}
        <div className="px-6 py-4 space-y-2 max-h-[50vh] overflow-y-auto">
          {labels.length === 0 && (
            <p className="text-sm text-gray-500 text-center py-4">
              No labels yet. Create one below!
            </p>
          )}
          {labels.map((l) => (
            <div
              key={l.id}
              className="flex items-center gap-3 rounded-xl bg-gray-800/60 px-4 py-3 group hover:bg-gray-800 transition-colors"
            >
              {/* Color pill */}
              <span
                className="inline-block rounded-full px-3 py-1 text-xs font-semibold text-white/90"
                style={{ backgroundColor: l.color ?? '#6366f1' }}
              >
                {l.name}
              </span>
              <span className="flex-1" />
              {/* Delete */}
              <button
                type="button"
                onClick={() => onDeleteLabel(l.id)}
                className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-rose-400 transition-all text-sm"
                title="Remove label"
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        {/* Create label form */}
        <div className="border-t border-gray-800 px-6 py-4 space-y-3">
          {/* Color swatches */}
          <div>
            <p className="text-xs text-gray-400 mb-2">Pick a color</p>
            <div className="flex flex-wrap gap-2">
              {LABEL_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedColor(c)}
                  className={`h-6 w-6 rounded-full transition-all ${
                    selectedColor === c
                      ? 'ring-2 ring-white ring-offset-2 ring-offset-gray-900 scale-110'
                      : 'hover:scale-110'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          {/* Name + button */}
          <div className="flex gap-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              placeholder="Label name…"
              className="flex-1 rounded-lg border border-gray-700 bg-gray-800/60 px-3 py-2 text-sm text-gray-100 placeholder-gray-500 outline-none focus:border-indigo-500 transition-colors"
            />
            <button
              type="button"
              onClick={handleAdd}
              disabled={adding || !name.trim()}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {adding ? '…' : 'Create'}
            </button>
          </div>
          {/* Preview */}
          {name.trim() && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Preview:</span>
              <span
                className="inline-block rounded-full px-3 py-1 text-xs font-semibold text-white/90"
                style={{ backgroundColor: selectedColor }}
              >
                {name.trim()}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
