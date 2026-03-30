import type { Label } from '../types'
import LabelFilter from './LabelFilter'

interface Props {
  onNewTask: () => void
  onManageLabels: () => void
  onManageTeam: () => void
  labels: Label[]
  filterLabelIds: string[]
  onFilterChange: (ids: string[]) => void
}

export default function BoardHeader({
  onNewTask,
  onManageLabels,
  onManageTeam,
  labels,
  filterLabelIds,
  onFilterChange,
}: Props) {
  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-gray-800/60 bg-gray-950/80 backdrop-blur-md sticky top-0 z-30">
      {/* Left — branding */}
      <div className="flex items-center gap-3">
        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-sm font-bold text-white shadow-lg shadow-indigo-500/20">
          N
        </div>
        <h1 className="text-lg font-bold text-white tracking-tight">
          NextPlay <span className="text-gray-400 font-normal">Kanban</span>
        </h1>
      </div>

      {/* Right — actions */}
      <div className="flex items-center gap-3">
        {/* Team Members */}
        <button
          onClick={onManageTeam}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-700 bg-gray-800/60 px-3.5 py-2 text-sm font-medium text-gray-300 hover:border-gray-600 hover:bg-gray-800 transition-all duration-200"
        >
          {/* People icon */}
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
          </svg>
          Team
        </button>

        {/* Label filter */}
        <LabelFilter
          labels={labels}
          selected={filterLabelIds}
          onChange={onFilterChange}
        />

        {/* Labels manager */}
        <button
          onClick={onManageLabels}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-700 bg-gray-800/60 px-3.5 py-2 text-sm font-medium text-gray-300 hover:border-gray-600 hover:bg-gray-800 transition-all duration-200"
        >
          {/* Tag icon */}
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z" />
          </svg>
          Labels
        </button>

        {/* New task */}
        <button
          onClick={onNewTask}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition-all duration-200 shadow-lg shadow-indigo-500/20"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          New Task
        </button>
      </div>
    </header>
  )
}
