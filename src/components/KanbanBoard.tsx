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
  labels: any[]
  filterLabelIds: string[]
  onFilterLabelChange: (ids: string[]) => void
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
  onViewDetails?: (id: string) => void
}

export default function KanbanBoard({
  tasks,
  loading,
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
  onAddTask,
  onClickTask,
  onDeleteTask,
  onStatusChange,
  onViewDetails,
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
    
    // Determine the drop target column ID correctly
    const isOverAColumn = over.data.current?.type === 'Column'
    const isOverATask = over.data.current?.type === 'Task'
    
    let overColumnId = ''
    if (isOverAColumn) {
      overColumnId = over.id as string
    } else if (isOverATask) {
      overColumnId = over.data.current?.task.status
    }
    
    // Find the current status of the dragged task
    const task = tasks.find((t) => t.id === activeTaskId)
    
    if (task && overColumnId && task.status !== overColumnId && onStatusChange) {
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

  // Removing early skeleton loading block, layout now proceeds cleanly using KanbanColumn skeleton mapping.

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <FilterBar
            labels={labels}
            filterLabelIds={filterLabelIds}
            onFilterLabelChange={onFilterLabelChange}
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
              loading={loading}
              onAddTask={() => onAddTask(col.key)}
              onTaskClick={onClickTask}
              onDeleteTask={onDeleteTask}
              onViewDetails={onViewDetails}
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
