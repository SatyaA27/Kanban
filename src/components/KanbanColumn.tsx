import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Plus } from 'lucide-react'
import type { Column, TaskWithRelations } from '../types'
import TaskCard from './TaskCard'
import TaskCardSkeleton from './TaskCardSkeleton'

interface Props {
  column: Column
  tasks: TaskWithRelations[]
  loading?: boolean
  onTaskClick?: (task: TaskWithRelations) => void
  onAddTask: () => void
  onDeleteTask?: (id: string) => void
  onViewDetails?: (id: string) => void
}

export default function KanbanColumn({ column, tasks, loading, onTaskClick, onAddTask, onDeleteTask, onViewDetails }: Props) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.key,
    data: {
      type: 'Column',
      column,
    },
  })

  return (
    <div className="flex flex-col min-w-[280px] w-[320px] flex-shrink-0 h-full max-h-full">
      {/* ── Column header ─────────────────────────────────────── */}
      <div
        className={`mb-3 flex items-center gap-2 rounded-lg px-3 py-2 transition-colors ${
          isOver ? column.bgAccent : column.bgAccent
        }`}
      >
        <span className={`text-sm font-semibold ${column.color}`}>
          {column.label}
        </span>
        <span className="rounded-full bg-column border border-border-subtle px-2 py-0.5 text-[11px] font-medium text-text-muted shadow-sm">
          {tasks.length}
        </span>
        <span className="flex-1" />
        <button
          type="button"
          onClick={onAddTask}
          className="flex items-center gap-1 px-2 py-1 text-xs font-semibold text-text-muted hover:text-text-main hover:bg-column border border-transparent hover:border-border-subtle rounded-md transition-all cursor-pointer shadow-sm shadow-transparent hover:shadow-sm"
          title={`Add task to ${column.label}`}
        >
          <Plus className="w-3.5 h-3.5" /> Add Task
        </button>
      </div>

      {/* ── Cards list (Droppable area) ───────────────────────── */}
      <div 
        ref={setNodeRef}
        className={`flex flex-1 flex-col gap-3 overflow-y-auto px-2 py-2 scrollbar-thin transition-colors rounded-xl min-h-[150px] bg-column border border-border-subtle shadow-inner ${
          isOver ? 'ring-2 ring-accent/50 bg-column/80' : ''
        }`}
      >
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {loading ? (
            <>
              <TaskCardSkeleton />
              <TaskCardSkeleton />
              <TaskCardSkeleton />
            </>
          ) : tasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center mt-4">
              <div className="relative mb-6 w-32 h-24 flex items-center justify-center">
                <svg className="w-full h-full" viewBox="0 0 120 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                  {/* Left Sparkles */}
                  <path d="M25 35 L26.5 39.5 L31 41 L26.5 42.5 L25 47 L23.5 42.5 L19 41 L23.5 39.5 Z" fill="#6B7280" opacity="0.7" />
                  <circle cx="34" cy="24" r="1.5" fill="#6B7280" opacity="0.6" />
                  <circle cx="18" cy="28" r="1" fill="#4B5563" />
                  
                  {/* Right Sparkles */}
                  <path d="M98 25 L99 28 L102 29 L99 30 L98 33 L97 30 L94 29 L97 28 Z" fill="#8B5CF6" opacity="0.7" />
                  <circle cx="106" cy="38" r="1.5" fill="#6B7280" opacity="0.5" />
                  <circle cx="95" cy="46" r="1.5" fill="#EAB308" opacity="0.8" />
                  
                  {/* Clipboard Base */}
                  <rect x="42" y="16" width="36" height="46" rx="4" stroke="#4B5563" strokeWidth="2" fill="none"/>
                  
                  {/* Paper edge effect (subtle) */}
                  <rect x="46" y="22" width="28" height="36" rx="2" fill="#1F2937" opacity="0.4" />
                  
                  {/* Clipboard Clip */}
                  <path d="M52 16 V11 C52 9.89543 52.8954 9 54 9 H66 C67.1046 9 68 9.89543 68 11 V16" stroke="#4B5563" strokeWidth="2" strokeLinecap="round" />
                  <rect x="48" y="13" width="24" height="6" rx="2" fill="#6B7280" />
                  <circle cx="60" cy="16" r="1.5" fill="#111118" />

                  {/* Checklist Elements */}
                  {/* Line 1 */}
                  <rect x="50" y="30" width="8" height="8" rx="1.5" stroke="#6B7280" strokeWidth="1.5" fill="none" />
                  <path d="M52 34 L53.5 35.5 L56 32" stroke="#EAB308" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <rect x="62" y="33" width="12" height="2" rx="1" fill="#4B5563" />
                  
                  {/* Line 2 */}
                  <rect x="50" y="44" width="8" height="8" rx="1.5" stroke="#4B5563" strokeWidth="1.5" fill="none" />
                  <rect x="62" y="45" width="10" height="2" rx="1" fill="#374151" />
                  <rect x="62" y="49" width="6" height="2" rx="1" fill="#374151" />

                  {/* Floating Pencil */}
                  <g transform="translate(68, 48) rotate(-45)">
                    {/* Pencil shadow */}
                    <rect x="2" y="2" width="6" height="24" rx="1.5" fill="#111118" opacity="0.5" />
                    {/* Pencil body */}
                    <rect x="0" y="0" width="6" height="24" rx="1.5" fill="#374151" />
                    {/* Grip/Detail */}
                    <rect x="0" y="18" width="6" height="2" fill="#4B5563" />
                    {/* Pencil tip base */}
                    <path d="M0 24 L3 32 L6 24 Z" fill="#D1D5DB" />
                    {/* Lead */}
                    <path d="M2.25 30 L3 32 L3.75 30 Z" fill="#111118" />
                    {/* Eraser */}
                    <rect x="0" y="0" width="6" height="3" rx="1" fill="#EAB308" opacity="0.8" />
                  </g>
                </svg>
              </div>
              <h3 className="text-[15px] font-bold text-text-main tracking-tight mb-1.5">No tasks here yet</h3>
              <p className="text-[13px] text-text-muted mb-6 flex items-center justify-center gap-1">
                Start by adding your first task <span className="text-[14px]">✨</span>
              </p>
              
              <button
                onClick={onAddTask}
                className={`inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 bg-center bg-no-repeat bg-cover hover:opacity-90 active:scale-95 shadow-lg border border-transparent ${
                  column.color.includes('blue') ? 'bg-indigo-600/20 text-indigo-400 border-indigo-500/20 hover:bg-indigo-600/30' : 
                  column.color.includes('amber') ? 'bg-amber-600/20 text-amber-400 border-amber-500/20 hover:bg-amber-600/30' : 
                  column.color.includes('violet') ? 'bg-violet-600/20 text-violet-400 border-violet-500/20 hover:bg-violet-600/30' : 
                  'bg-emerald-600/20 text-emerald-400 border-emerald-500/20 hover:bg-emerald-600/30'
                }`}
              >
                <Plus className="w-4 h-4" /> New Task
              </button>
            </div>
          ) : (
            tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onClick={onTaskClick ? () => onTaskClick(task) : undefined}
                onDelete={onDeleteTask}
                onViewDetails={onViewDetails}
              />
            ))
          )}
        </SortableContext>
        <div className="h-4 shrink-0 mt-auto" />
      </div>
    </div>
  )
}
