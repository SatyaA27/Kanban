import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Trash2, Maximize2, CheckCircle2 } from 'lucide-react'
import type { TaskWithRelations, Priority } from '../types'
import { PRIORITY_CONFIG } from '../types'
import DueDateBadge from './DueDateBadge'

interface Props {
  task: TaskWithRelations
  onClick?: () => void
  onDelete?: (id: string) => void
  onViewDetails?: (id: string) => void
}

export default function TaskCard({ task, onClick, onDelete, onViewDetails }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({
      id: task.id,
      data: {
        type: 'Task',
        task,
      },
    })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const isDone = task.status === 'done'
  const priorityConf = PRIORITY_CONFIG[task.priority as Priority] || PRIORITY_CONFIG['normal']
  
  // Custom priority colors per user request (red=high, yellow=normal, green=low)
  const getPriorityColor = (p: string) => {
    if (p === 'urgent' || p === 'high') return 'bg-rose-500'
    if (p === 'normal') return 'bg-amber-400'
    return 'bg-emerald-500' // low
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`group relative flex flex-col rounded-xl border bg-card p-3.5 shadow-sm transition-all duration-300 ease-out animate-dropdown cursor-grab active:cursor-grabbing
        ${
          isDragging
            ? 'opacity-50 ring-2 ring-accent border-accent/50 z-50 shadow-2xl scale-105'
            : 'border-border-subtle hover:border-text-muted hover:shadow-lg hover:-translate-y-0.5'
        }
        ${isDone ? 'opacity-60 saturate-50' : ''}
      `}
    >
      {/* ── Main content area ───────────────────────────────────── */}
      <div onClick={onClick} className="flex-1 cursor-pointer min-w-0 flex flex-col">
        
        {/* Top: Labels */}
        {task.labels && task.labels.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {task.labels.slice(0, 3).map((label) => (
              <span
                key={label.id}
                className="rounded-full px-2 py-0.5 text-[10px] font-semibold text-white shadow-sm"
                style={{
                  backgroundColor: label.color ?? '#6366f1',
                }}
              >
                {label.name}
              </span>
            ))}
            {task.labels.length > 3 && (
              <span className="rounded-full bg-column px-2 py-0.5 text-[10px] font-medium text-text-muted border border-border-subtle">
                +{task.labels.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Title */}
        <p className={`text-sm font-semibold text-text-main leading-snug mb-3 pr-8 ${isDone ? 'line-through decoration-text-muted/40 text-text-muted' : ''}`}>
          {task.title}
        </p>

        {/* Footer: Priority, Due Date, Assignees */}
        <div className="flex items-center justify-between gap-2 mt-auto">
          <div className="flex items-center gap-3">
            {/* Priority semantic dot */}
            <div className="flex items-center gap-1.5" title={`${priorityConf.label} Priority`}>
              <span className={`h-2 w-2 rounded-full ${getPriorityColor(task.priority)} shadow-sm`} />
              <span className="text-[11px] font-medium text-text-muted">{priorityConf.label}</span>
            </div>
            
            <DueDateBadge dueDate={task.due_date} status={task.status} />
          </div>

          {/* Assignees */}
          {task.assignees && task.assignees.length > 0 && (
            <div className="flex -space-x-1.5 shrink-0">
              {task.assignees.slice(0, 3).map((a) => (
                <div
                  key={a.id}
                  title={a.name}
                  className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white ring-2 ring-card shadow-sm"
                  style={{ backgroundColor: a.avatar_color ?? '#6366f1' }}
                >
                  {a.name.charAt(0).toUpperCase()}
                </div>
              ))}
              {task.assignees.length > 3 && (
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-column text-[10px] font-medium text-text-muted ring-2 ring-card border border-border-subtle">
                  +{task.assignees.length - 3}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Right side: Hover Actions & Done Overlay ──────────── */}
      <div className="absolute top-2 right-2 flex items-center z-20 bg-card/60 backdrop-blur-sm rounded-md shadow-sm border border-border-subtle pr-0.5 transition-colors group-hover:bg-card/90" onPointerDown={(e) => e.stopPropagation()}>
        {onViewDetails && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              onViewDetails(task.id)
            }}
            className="p-1.5 text-text-muted hover:text-accent transition-colors"
            title="View Details"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        )}
        <div className="flex items-center opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity">
          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onDelete(task.id)
              }}
              className="p-1.5 text-text-muted hover:text-rose-400 transition-colors cursor-pointer"
              title="Delete task"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Done State Checkmark Overlay */}
      {isDone && (
        <div className="absolute -top-2 -right-2 z-10 opacity-0 group-hover:opacity-100 group-hover:pointer-events-none transition-opacity">
          <div className="bg-emerald-500 rounded-full shadow-md p-0.5 border border-white dark:border-[#22222f]">
            <CheckCircle2 className="w-[18px] h-[18px] text-white" />
          </div>
        </div>
      )}
    </div>
  )
}
