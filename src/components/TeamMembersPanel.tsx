import { useState } from 'react'
import type { TeamMember } from '../types'

interface Props {
  open: boolean
  onClose: () => void
  members: TeamMember[]
  onCreateMember: (name: string) => Promise<TeamMember | null>
  onDeleteMember: (id: string) => Promise<void>
}

export default function TeamMembersPanel({
  open,
  onClose,
  members,
  onCreateMember,
  onDeleteMember,
}: Props) {
  const [name, setName] = useState('')
  const [adding, setAdding] = useState(false)

  if (!open) return null

  const handleAdd = async () => {
    if (!name.trim()) return
    setAdding(true)
    await onCreateMember(name.trim())
    setName('')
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
            <span className="text-xl">👥</span> Team Members
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-500 hover:text-gray-300 transition-colors text-xl leading-none"
          >
            ✕
          </button>
        </div>

        {/* Members list */}
        <div className="px-6 py-4 space-y-2 max-h-[50vh] overflow-y-auto">
          {members.length === 0 && (
            <p className="text-sm text-gray-500 text-center py-4">
              No team members yet. Add one below!
            </p>
          )}
          {members.map((m) => (
            <div
              key={m.id}
              className="flex items-center gap-3 rounded-xl bg-gray-800/60 px-4 py-3 group hover:bg-gray-800 transition-colors"
            >
              {/* Avatar */}
              <span
                className="h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
                style={{ backgroundColor: m.avatar_color ?? '#6366f1' }}
              >
                {m.name.charAt(0).toUpperCase()}
              </span>
              {/* Name */}
              <span className="flex-1 text-sm font-medium text-gray-200 truncate">
                {m.name}
              </span>
              {/* Delete */}
              <button
                type="button"
                onClick={() => onDeleteMember(m.id)}
                className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-rose-400 transition-all text-sm"
                title="Remove member"
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        {/* Add member form */}
        <div className="border-t border-gray-800 px-6 py-4">
          <div className="flex gap-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              placeholder="Member name…"
              className="flex-1 rounded-lg border border-gray-700 bg-gray-800/60 px-3 py-2 text-sm text-gray-100 placeholder-gray-500 outline-none focus:border-indigo-500 transition-colors"
            />
            <button
              type="button"
              onClick={handleAdd}
              disabled={adding || !name.trim()}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {adding ? '…' : 'Add'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
