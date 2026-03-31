import { useState, useRef, useEffect } from 'react'
import { PRIORITIES, PRIORITY_CONFIG, type Priority, type TeamMember, type Label } from '../types'
import LabelFilter from './LabelFilter'

interface Props {
  labels: Label[]
  filterLabelIds: string[]
  onFilterLabelChange: (ids: string[]) => void
  searchQuery: string
  onSearchChange: (q: string) => void
  priorityFilter: string
  onPriorityChange: (p: string) => void
  assigneeFilter: string
  onAssigneeChange: (a: string) => void
  teamMembers: TeamMember[]
}

function PriorityDropdown({ selected, onChange }: { selected: string; onChange: (p: string) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const selectedConfig = selected ? PRIORITY_CONFIG[selected as Priority] : null

  return (
    <div ref={ref} className="relative z-20">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-all duration-200 ${
          selected
            ? 'border-indigo-500/60 bg-indigo-500/15 text-indigo-300 hover:bg-indigo-500/25'
            : 'border-gray-700 bg-gray-800/60 text-gray-300 hover:border-gray-600 hover:bg-gray-800'
        }`}
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
        </svg>
        Priority
        {selected && (
          <span className="ml-1 flex items-center gap-1.5 rounded-full bg-gray-900/50 px-2 py-0.5 text-xs text-white">
            <span className={`h-2 w-2 rounded-full ${selectedConfig?.dot}`} />
            {selectedConfig?.label}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute left-0 z-50 mt-2 w-48 rounded-xl border border-border-subtle bg-card shadow-lg overflow-hidden animate-dropdown">
           <div className="py-1">
             <button
               onClick={() => { onChange(''); setOpen(false) }}
               className={`w-full flex items-center px-4 py-2.5 text-sm transition-colors ${!selected ? 'bg-column text-text-main font-medium' : 'text-text-muted hover:bg-column'}`}
             >
               All Priorities
             </button>
             {PRIORITIES.map(p => {
               const conf = PRIORITY_CONFIG[p]
               return (
                 <button
                   key={p}
                   onClick={() => { onChange(p); setOpen(false) }}
                   className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors ${selected === p ? 'bg-column text-text-main font-medium' : 'text-text-muted hover:bg-column'}`}
                 >
                   <span className={`h-2.5 w-2.5 rounded-full ${conf.dot}`} />
                   {conf.label}
                 </button>
               )
             })}
           </div>
        </div>
      )}
    </div>
  )
}

function AssigneeDropdown({ members, selected, onChange }: { members: TeamMember[]; selected: string; onChange: (a: string) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const selectedMember = members.find(m => m.id === selected)

  return (
    <div ref={ref} className="relative z-20">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-all duration-200 ${
          selected
            ? 'border-indigo-500/60 bg-indigo-500/15 text-indigo-300 hover:bg-indigo-500/25'
            : 'border-gray-700 bg-gray-800/60 text-gray-300 hover:border-gray-600 hover:bg-gray-800'
        }`}
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
        Assignee
        {selectedMember && (
          <span className="ml-1 flex items-center gap-1.5 rounded-full bg-gray-900/50 pl-1 pr-2 py-0.5 text-xs text-white">
             <div
               className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[8px] font-bold text-white uppercase"
               style={{ backgroundColor: selectedMember.avatar_color ?? '#6366f1' }}
             >
               {selectedMember.name.charAt(0)}
             </div>
            <span className="truncate max-w-[80px]">{selectedMember.name}</span>
          </span>
        )}
      </button>

      {open && (
        <div className="absolute left-0 z-50 mt-2 w-56 rounded-xl border border-border-subtle bg-card shadow-lg overflow-hidden animate-dropdown">
           <div className="py-1 max-h-60 overflow-y-auto scrollbar-thin">
             <button
               onClick={() => { onChange(''); setOpen(false) }}
               className={`w-full flex items-center px-4 py-2 text-sm transition-colors ${!selected ? 'bg-column text-text-main font-medium' : 'text-text-muted hover:bg-column'}`}
             >
               All Assignees
             </button>
             {members.map(m => (
                 <button
                   key={m.id}
                   onClick={() => { onChange(m.id); setOpen(false) }}
                   className={`w-full flex items-center gap-2.5 px-4 py-2 text-sm transition-colors ${selected === m.id ? 'bg-column text-text-main font-medium' : 'text-text-muted hover:bg-column'}`}
                 >
                   <div
                     className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white uppercase"
                     style={{ backgroundColor: m.avatar_color ?? '#6366f1' }}
                   >
                     {m.name.charAt(0)}
                   </div>
                   <span className="truncate">{m.name}</span>
                 </button>
             ))}
           </div>
        </div>
      )}
    </div>
  )
}

export default function FilterBar({
  labels,
  filterLabelIds,
  onFilterLabelChange,
  searchQuery,
  onSearchChange,
  priorityFilter,
  onPriorityChange,
  assigneeFilter,
  onAssigneeChange,
  teamMembers,
}: Props) {
  const hasFilters = searchQuery || priorityFilter || assigneeFilter || filterLabelIds.length > 0
  
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border-subtle bg-column/50 px-4 py-3 backdrop-blur-sm z-10 relative">
      {/* Search input */}
      <div className="relative flex-1 min-w-[200px] max-w-sm">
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
          placeholder="Search tasks..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full rounded-lg border border-border-subtle bg-card py-2 pl-9 pr-3 text-sm text-text-main placeholder-text-muted outline-none transition focus:border-accent focus:ring-1 focus:ring-accent/40"
        />
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {/* Assignee filter popover */}
        <AssigneeDropdown members={teamMembers} selected={assigneeFilter} onChange={onAssigneeChange} />

        {/* Priority filter popover */}
        <PriorityDropdown selected={priorityFilter} onChange={onPriorityChange} />

        {/* Label filter (imported) */}
        <LabelFilter labels={labels} selected={filterLabelIds} onChange={onFilterLabelChange} />
      </div>

      {/* Clear button (shown when any filter active) */}
      {hasFilters && (
        <div className="ml-auto border-l border-gray-800 pl-3">
          <button
            onClick={() => {
              onSearchChange('')
              onPriorityChange('')
              onAssigneeChange('')
              onFilterLabelChange([])
            }}
            className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-rose-400/80 transition hover:bg-rose-500/10 hover:text-rose-400"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  )
}
