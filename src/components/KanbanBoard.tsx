import { useState, useMemo } from 'react'
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import type { DragStartEvent, DragEndEvent } from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { COLUMNS } from '../types'
import type { TaskWithRelations, TeamMember } from '../types'
import FilterBar from './FilterBar'
import KanbanColumn from './KanbanColumn'
import TaskCard from './TaskCard'

interface Props {
  tasks: TaskWithRelations[]
  loading: boolean
  filterLabelIds: string[]
  searchQuery: string
  onSearchChange: (q: string) => void
  priorityFilter: string
  onPriorityChange: (p: string) => void
  assigneeFilter: string
  onAssigneeChange: (a: string) => void
  teamMembers: TeamMember[]
  onAddTask: (status: string) => void
  onClickTask: (task: TaskWithRelations) => void
  onDeleteTask?: (id: string) => void
  onStatusChange?: (taskId: string, newStatus: string) => void
}

export default function KanbanBoard({
  tasks,
  loading,
  filterLabelIds,
  searchQuery,
  onSearchChange,
  priorityFilter,
  onPriorityChange,
  assigneeFilter,
  onAssigneeChange,
  teamMembers,
  onAddTask,
  onClickTask,
  onDeleteTask,
  onStatusChange,
}: Props) {
  const [activeTask, setActiveTask] = useState<TaskWithRelations | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event
    const task = tasks.find((t) => t.id === active.id)
    if (task) {
      setActiveTask(task)
    }
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (!over) {
      setActiveTask(null)
      return
    }

    const activeTaskId = active.id as string
    const overColumnId = over.id as string
    
    // Find the current status of the dragged task
    const task = tasks.find((t) => t.id === activeTaskId)
    
    if (task && task.status !== overColumnId && onStatusChange) {
      onStatusChange(activeTaskId, overColumnId)
    }

    setActiveTask(null)
  }

  /* ── Client-side filtering ──────────────────────────────── */
  const filteredTasks = useMemo(() => {
    let result: TaskWithRelations[] = tasks

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter((t) => t.title.toLowerCase().includes(q))
    }
    if (priorityFilter) {
      result = result.filter((t) => t.priority === priorityFilter)
    }
    if (assigneeFilter) {
      result = result.filter((t) =>
        t.assignees.some((a) => a.id === assigneeFilter)
      )
    }
    if (filterLabelIds.length > 0) {
      result = result.filter((t) =>
        filterLabelIds.every((lid) => t.labels.some((l) => l.id === lid))
      )
    }
    return result
  }, [tasks, searchQuery, priorityFilter, assigneeFilter, filterLabelIds])

  /* ── Group tasks by column ──────────────────────────────── */
  const tasksByColumn = useMemo(() => {
    const map: Record<string, TaskWithRelations[]> = {}
    for (const col of COLUMNS) {
      map[col.key] = filteredTasks.filter((t) => t.status === col.key)
    }
    return map
  }, [filteredTasks])

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-700 border-t-indigo-500" />
          <p className="text-sm text-gray-400">Loading board…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <FilterBar
            searchQuery={searchQuery}
            onSearchChange={onSearchChange}
            priorityFilter={priorityFilter}
            onPriorityChange={onPriorityChange}
            assigneeFilter={assigneeFilter}
            onAssigneeChange={onAssigneeChange}
            teamMembers={teamMembers}
          />
        </div>
        <span className="whitespace-nowrap text-xs text-gray-500">
          {filteredTasks.length} of {tasks.length} tasks
        </span>
      </div>

      <div className="flex flex-1 gap-4 overflow-x-auto pb-4 scrollbar-thin">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          {COLUMNS.map((col) => (
            <KanbanColumn
              key={col.key}
              column={col}
              tasks={tasksByColumn[col.key] ?? []}
              onAddTask={() => onAddTask(col.key)}
              onTaskClick={onClickTask}
              onDeleteTask={onDeleteTask}
            />
          ))}

          <DragOverlay>
            {activeTask ? <TaskCard task={activeTask} /> : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  )
}
