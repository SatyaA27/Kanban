import { useState } from 'react'
import type { Label } from '../types'
import { LABEL_COLORS } from '../types'

interface Props {
  labels: Label[]
  onClose: () => void
  onCreate: (name: string, color: string) => Promise<Label | null>
  onUpdate: (id: string, name: string, color: string) => Promise<boolean>
  onDelete: (id: string) => Promise<boolean>
}

export default function LabelManager({
  labels,
  onClose,
  onCreate,
  onUpdate,
  onDelete,
}: Props) {
  const [newName, setNewName] = useState('')
  const [newColor, setNewColor] = useState(LABEL_COLORS[0])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editColor, setEditColor] = useState('')

  const handleCreate = async () => {
    if (!newName.trim()) return
    await onCreate(newName.trim(), newColor)
    setNewName('')
    setNewColor(LABEL_COLORS[Math.floor(Math.random() * LABEL_COLORS.length)])
  }

  const startEdit = (label: Label) => {
    setEditingId(label.id)
    setEditName(label.name)
    setEditColor(label.color ?? LABEL_COLORS[0])
  }

  const handleUpdate = async () => {
    if (!editingId || !editName.trim()) return
    await onUpdate(editingId, editName.trim(), editColor)
    setEditingId(null)
  }

  const handleDelete = async (id: string) => {
    await onDelete(id)
    if (editingId === id) setEditingId(null)
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="fixed right-0 top-0 z-50 h-full w-full max-w-sm bg-gray-900 border-l border-gray-800 shadow-2xl flex flex-col animate-slide-in">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
          <h2 className="text-base font-semibold text-white">Manage Labels</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-300 transition-colors text-lg"
          >
            ✕
          </button>
        </div>

        {/* Create label */}
        <div className="px-5 py-4 border-b border-gray-800/60">
          <p className="text-xs font-medium text-gray-400 mb-2.5 uppercase tracking-wider">New Label</p>
          <div className="flex gap-2 mb-3">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              placeholder="Label name…"
              className="flex-1 bg-gray-800/80 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-200 outline-none focus:border-indigo-500 transition-colors"
            />
            <button
              onClick={handleCreate}
              disabled={!newName.trim()}
              className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-500 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Add
            </button>
          </div>
          {/* Color picker */}
          <div className="flex flex-wrap gap-2">
            {LABEL_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setNewColor(c)}
                className={`h-6 w-6 rounded-full transition-all duration-150 ${
                  newColor === c
                    ? 'ring-2 ring-white ring-offset-2 ring-offset-gray-900 scale-110'
                    : 'hover:scale-110'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>

        {/* Label list */}
        <div className="flex-1 overflow-y-auto px-5 py-3">
          {labels.length === 0 && (
            <p className="text-sm text-gray-500 text-center mt-8">
              No labels yet. Create one above!
            </p>
          )}

          {labels.map((label) => (
            <div
              key={label.id}
              className="flex items-center gap-3 py-2.5 group border-b border-gray-800/40 last:border-0"
            >
              {editingId === label.id ? (
                /* ── Edit mode ────────────── */
                <div className="flex-1">
                  <div className="flex gap-2 mb-2">
                    <input
                      autoFocus
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleUpdate()}
                      className="flex-1 bg-gray-800/80 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-gray-200 outline-none focus:border-indigo-500 transition-colors"
                    />
                    <button
                      onClick={handleUpdate}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 transition-colors"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg bg-gray-700 text-gray-300 hover:bg-gray-600 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {LABEL_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setEditColor(c)}
                        className={`h-5 w-5 rounded-full transition-all duration-150 ${
                          editColor === c
                            ? 'ring-2 ring-white ring-offset-1 ring-offset-gray-900 scale-110'
                            : 'hover:scale-105'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
              ) : (
                /* ── Display mode ─────────── */
                <>
                  <span
                    className="h-3.5 w-3.5 rounded-full shrink-0"
                    style={{ backgroundColor: label.color ?? '#6366f1' }}
                  />
                  <span className="flex-1 text-sm text-gray-200 truncate">
                    {label.name}
                  </span>
                  <button
                    onClick={() => startEdit(label)}
                    className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-gray-300 text-xs transition-all"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(label.id)}
                    className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-rose-400 text-xs transition-all"
                  >
                    Delete
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
