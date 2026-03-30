import { PRIORITIES, PRIORITY_CONFIG, type Priority } from '../types'
import type { TeamMember } from '../types'

interface Props {
  searchQuery: string
  onSearchChange: (q: string) => void
  priorityFilter: string
  onPriorityChange: (p: string) => void
  assigneeFilter: string
  onAssigneeChange: (a: string) => void
  teamMembers: TeamMember[]
}

export default function FilterBar({
  searchQuery,
  onSearchChange,
  priorityFilter,
  onPriorityChange,
  assigneeFilter,
  onAssigneeChange,
  teamMembers,
}: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-gray-800 bg-gray-900/70 px-4 py-3 backdrop-blur-sm">
      {/* ── Search input ──────────────────────────────────────── */}
      <div className="relative flex-1 min-w-[200px]">
        <svg
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
          />
        </svg>
        <input
          id="filter-search"
          type="text"
          placeholder="Search tasks…"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full rounded-lg border border-gray-700 bg-gray-800/60 py-2 pl-9 pr-3 text-sm text-gray-200 placeholder-gray-500 outline-none transition focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40"
        />
      </div>

      {/* ── Priority filter ───────────────────────────────────── */}
      <select
        id="filter-priority"
        value={priorityFilter}
        onChange={(e) => onPriorityChange(e.target.value)}
        className="cursor-pointer rounded-lg border border-gray-700 bg-gray-800/60 px-3 py-2 text-sm text-gray-200 outline-none transition focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40"
      >
        <option value="">All Priorities</option>
        {PRIORITIES.map((p) => (
          <option key={p} value={p}>
            {(PRIORITY_CONFIG[p as Priority]?.label ?? p)}
          </option>
        ))}
      </select>

      {/* ── Assignee filter ───────────────────────────────────── */}
      <select
        id="filter-assignee"
        value={assigneeFilter}
        onChange={(e) => onAssigneeChange(e.target.value)}
        className="cursor-pointer rounded-lg border border-gray-700 bg-gray-800/60 px-3 py-2 text-sm text-gray-200 outline-none transition focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40"
      >
        <option value="">All Assignees</option>
        {teamMembers.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name}
          </option>
        ))}
      </select>

      {/* ── Clear button (shown when any filter active) ──────── */}
      {(searchQuery || priorityFilter || assigneeFilter) && (
        <button
          onClick={() => {
            onSearchChange('')
            onPriorityChange('')
            onAssigneeChange('')
          }}
          className="rounded-lg border border-gray-700 bg-gray-800/60 px-3 py-2 text-xs font-medium text-gray-400 transition hover:border-gray-600 hover:text-gray-200"
        >
          Clear
        </button>
      )}
    </div>
  )
}
