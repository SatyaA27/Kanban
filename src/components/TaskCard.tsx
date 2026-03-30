import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, Trash2 } from 'lucide-react'
import type { TaskWithRelations, Priority } from '../types'
import PriorityBadge from './PriorityBadge'
import DueDateBadge from './DueDateBadge'

interface Props {
  task: TaskWithRelations
  onClick?: () => void
  onDelete?: (id: string) => void
}

export default function TaskCard({ task, onClick, onDelete }: Props) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: task.id,
      data: {
        type: 'Task',
        task,
      },
    })

  const style = {
    transform: CSS.Transform.toString(transform),
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative rounded-xl border bg-gray-900/80 p-3.5 shadow-sm transition-all duration-200 
        ${
          isDragging
            ? 'opacity-50 ring-2 ring-indigo-500 border-indigo-500/50 z-50 shadow-xl'
            : 'border-gray-800 hover:border-gray-700 hover:shadow-md hover:shadow-black/20 hover:-translate-y-0.5'
        }
      `}
    >
      {/* Drag Handle & Actions */}
      <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {onDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              onDelete(task.id)
            }}
            className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-gray-800 rounded-md transition-colors cursor-pointer"
            title="Delete task"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
        <div
          {...attributes}
          {...listeners}
          className="p-1.5 text-gray-500 hover:text-gray-300 hover:bg-gray-800 rounded-md cursor-grab active:cursor-grabbing transition-colors"
        >
          <GripVertical className="w-4 h-4" />
        </div>
      </div>

      <div onClick={onClick} className="cursor-pointer pr-12">
        {/* ── Header: title ─────────────────────────────────────── */}
        <p className="text-sm font-medium text-gray-100 leading-snug mb-2.5">
          {task.title}
        </p>

        {/* ── Labels ────────────────────────────────────────────── */}
        {task.labels && task.labels.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2.5">
            {task.labels.map((label) => (
              <span
                key={label.id}
                className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                style={{
                  backgroundColor: (label.color ?? '#6366f1') + '22',
                  color: label.color ?? '#6366f1',
                }}
              >
                {label.name}
              </span>
            ))}
          </div>
        )}

        {/* ── Footer: badges + assignees ────────────────────────── */}
        <div className="flex items-center justify-between gap-2 mt-auto">
          <div className="flex items-center gap-2 flex-wrap">
            <PriorityBadge priority={task.priority as Priority} />
            <DueDateBadge dueDate={task.due_date} />
          </div>

          {/* Assignee avatars */}
          {task.assignees && task.assignees.length > 0 && (
            <div className="flex -space-x-1.5">
              {task.assignees.slice(0, 3).map((a) => (
                <div
                  key={a.id}
                  title={a.name}
                  className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white ring-2 ring-gray-900"
                  style={{ backgroundColor: a.avatar_color ?? '#6366f1' }}
                >
                  {a.name.charAt(0).toUpperCase()}
                </div>
              ))}
              {task.assignees.length > 3 && (
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-700 text-[10px] font-medium text-gray-300 ring-2 ring-gray-900">
                  +{task.assignees.length - 3}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
