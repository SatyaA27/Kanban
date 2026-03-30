import { useDroppable } from '@dnd-kit/core'
import { Plus } from 'lucide-react'
import type { Column, TaskWithRelations } from '../types'
import TaskCard from './TaskCard'

interface Props {
  column: Column
  tasks: TaskWithRelations[]
  onTaskClick?: (task: TaskWithRelations) => void
  onAddTask: () => void
  onDeleteTask?: (id: string) => void
}

export default function KanbanColumn({ column, tasks, onTaskClick, onAddTask, onDeleteTask }: Props) {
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
        <span className="rounded-full bg-gray-800 px-2 py-0.5 text-[11px] font-medium text-gray-400">
          {tasks.length}
        </span>
        <span className="flex-1" />
        <button
          type="button"
          onClick={onAddTask}
          className="p-1.5 text-gray-500 hover:text-gray-300 hover:bg-gray-800 rounded-md transition-colors leading-none cursor-pointer"
          title={`Add task to ${column.label}`}
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* ── Cards list (Droppable area) ───────────────────────── */}
      <div 
        ref={setNodeRef}
        className={`flex flex-1 flex-col gap-2.5 overflow-y-auto pr-1 pb-4 scrollbar-thin transition-colors rounded-xl min-h-[150px] p-1 -mx-1 ${
          isOver ? 'bg-gray-800/20' : ''
        }`}
      >
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-800/50 py-10 text-center bg-gray-900/20">
            <svg
              className="mb-2 h-8 w-8 text-gray-700"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.25 13.5h3.86a2.25 2.25 0 012.012 1.244l.256.512a2.25 2.25 0 002.013 1.244h3.218a2.25 2.25 0 002.013-1.244l.256-.512a2.25 2.25 0 012.013-1.244h3.859M12 3v8.25m0 0l-3-3m3 3l3-3"
              />
            </svg>
            <p className="text-xs text-gray-500 font-medium">No tasks yet</p>
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onClick={onTaskClick ? () => onTaskClick(task) : undefined}
              onDelete={onDeleteTask}
            />
          ))
        )}
        <div className="h-4 shrink-0 mt-auto" />
      </div>
    </div>
  )
}
