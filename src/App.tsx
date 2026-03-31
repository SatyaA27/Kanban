import { useState, useCallback } from 'react'
import { Toaster } from 'react-hot-toast'
import { useSupabase } from './context/SupabaseProvider'
import { useTasks } from './hooks/useTasks'
import { useTeamMembers } from './hooks/useTeamMembers'
import { useLabels } from './hooks/useLabels'
import type { TaskWithRelations } from './types'
import BoardHeader from './components/BoardHeader'
import KanbanBoard from './components/KanbanBoard'
import TaskModal from './components/TaskModal'
import TeamMembersPanel from './components/TeamMembersPanel'
import LabelManager from './components/LabelManager'
import TaskDetailPanel from './components/TaskDetailPanel'
import NetworkStatus from './components/NetworkStatus'

function App() {
  const { isLoading } = useSupabase()

  const { tasks, loading: tasksLoading, createTask, updateTask, updateTaskStatusOptimistically, deleteTask } = useTasks()
  const { members, createMember, deleteMember } = useTeamMembers()
  const { labels, createLabel, updateLabel, deleteLabel } = useLabels()

  /* ── Panel open state ────────────────────────────────────── */
  const [teamPanelOpen, setTeamPanelOpen] = useState(false)
  const [labelsPanelOpen, setLabelsPanelOpen] = useState(false)

  /* ── Task modal state ────────────────────────────────────── */
  const [taskModalOpen, setTaskModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<TaskWithRelations | null>(null)
  const [defaultStatus, setDefaultStatus] = useState('todo')
  
  /* ── Detail Panel state ──────────────────────────────────── */
  const [detailTaskId, setDetailTaskId] = useState<string | null>(null)
  const detailTask = tasks.find(t => t.id === detailTaskId) || null

  /* ── Filter state ────────────────────────────────────────── */
  const [filterLabelIds, setFilterLabelIds] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [assigneeFilter, setAssigneeFilter] = useState('')

  /* ── Handlers ────────────────────────────────────────────── */
  const handleAddTask = useCallback((status: string) => {
    setEditingTask(null)
    setDefaultStatus(status)
    setTaskModalOpen(true)
  }, [])

  const handleClickTask = useCallback((task: TaskWithRelations) => {
    setEditingTask(task)
    setTaskModalOpen(true)
  }, [])

  const handleSaveTask = useCallback(
    async (
      fields: {
        title: string
        description?: string
        status: string
        priority: string
        due_date?: string | null
      },
      labelIds: string[],
      assigneeIds: string[]
    ) => {
      if (editingTask) {
        await updateTask(editingTask.id, fields, labelIds, assigneeIds)
      } else {
        await createTask(fields, labelIds, assigneeIds)
      }
    },
    [editingTask, createTask, updateTask]
  )

  const handleDeleteTask = useCallback(async () => {
    if (editingTask) {
      await deleteTask(editingTask.id)
    }
  }, [editingTask, deleteTask])

  /* ── Loading spinner ────────────────────────────────────── */
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-700 border-t-indigo-500" />
          <p className="text-sm text-gray-400 tracking-wide">
            Initializing session…
          </p>
        </div>
      </div>
    )
  }

  /* ── Main app ───────────────────────────────────────────── */
  return (
    <div className="min-h-screen bg-app flex flex-col transition-colors duration-200">
      <NetworkStatus />
      <Toaster position="bottom-right" />
      {/* Header */}
      <BoardHeader
        onNewTask={() => handleAddTask('todo')}
        onManageLabels={() => setLabelsPanelOpen(true)}
        onManageTeam={() => setTeamPanelOpen(true)}
        tasks={tasks}
      />

      {/* Board */}
      <main className="flex-1 flex flex-col p-6 overflow-hidden bg-app">
        <KanbanBoard
          tasks={tasks}
          loading={tasksLoading}
          labels={labels}
          filterLabelIds={filterLabelIds}
          onFilterLabelChange={setFilterLabelIds}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          priorityFilter={priorityFilter}
          onPriorityChange={setPriorityFilter}
          assigneeFilter={assigneeFilter}
          onAssigneeChange={setAssigneeFilter}
          teamMembers={members}
          onAddTask={handleAddTask}
          onClickTask={handleClickTask}
          onDeleteTask={deleteTask}
          onViewDetails={setDetailTaskId}
          onStatusChange={async (taskId, newStatus) => {
            await updateTaskStatusOptimistically(taskId, newStatus)
          }}
        />
      </main>

      {/* ── Task modal ──────────────────────────────────────── */}
      <TaskModal
        open={taskModalOpen}
        onClose={() => {
          setTaskModalOpen(false)
          setEditingTask(null)
        }}
        task={editingTask}
        defaultStatus={defaultStatus}
        labels={labels}
        members={members}
        onSave={handleSaveTask}
        onDelete={editingTask ? handleDeleteTask : undefined}
        onCreateLabel={createLabel}
        onCreateMember={createMember}
      />

      {/* ── Task Detail Slide-over Panel ────────────────────── */}
      <TaskDetailPanel
        open={!!detailTaskId}
        onClose={() => setDetailTaskId(null)}
        task={detailTask}
      />

      {/* ── Team Members panel ──────────────────────────────── */}
      <TeamMembersPanel
        open={teamPanelOpen}
        onClose={() => setTeamPanelOpen(false)}
        members={members}
        onCreateMember={createMember}
        onDeleteMember={deleteMember}
      />

      {/* ── Labels manager ──────────────────────────────────── */}
      {labelsPanelOpen && (
        <LabelManager
          labels={labels}
          onClose={() => setLabelsPanelOpen(false)}
          onCreate={createLabel}
          onUpdate={updateLabel}
          onDelete={deleteLabel}
        />
      )}
    </div>
  )
}

export default App
