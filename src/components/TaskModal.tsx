import { useState, useEffect } from 'react'
import type {
  TaskWithRelations,
  Label,
  TeamMember,
  Priority,
} from '../types'
import { PRIORITIES, PRIORITY_CONFIG, LABEL_COLORS } from '../types'
import MultiSelect from './MultiSelect'
import PriorityBadge from './PriorityBadge'
import { Loader2 } from 'lucide-react'

interface Props {
  open: boolean
  onClose: () => void
  /** If provided, the modal is in edit mode */
  task?: TaskWithRelations | null
  /** Which column the "+ Add Task" was clicked in */
  defaultStatus?: string
  labels: Label[]
  members: TeamMember[]
  onSave: (
    fields: {
      title: string
      description?: string
      status: string
      priority: string
      due_date?: string | null
    },
    labelIds: string[],
    assigneeIds: string[]
  ) => Promise<void>
  onDelete?: () => Promise<void>
  onCreateLabel: (name: string, color: string) => Promise<Label | null>
  onCreateMember: (name: string) => Promise<TeamMember | null>
}

export default function TaskModal({
  open,
  onClose,
  task,
  defaultStatus = 'todo',
  labels,
  members,
  onSave,
  onDelete,
  onCreateLabel,
  onCreateMember,
}: Props) {
  const isEdit = !!task

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<Priority>('normal')
  const [status, setStatus] = useState(defaultStatus)
  const [dueDate, setDueDate] = useState('')
  const [selectedLabels, setSelectedLabels] = useState<string[]>([])
  const [selectedAssignees, setSelectedAssignees] = useState<string[]>([])
  const [saving, setSaving] = useState(false)

  // Pre-fill when editing
  useEffect(() => {
    if (task) {
      setTitle(task.title)
      setDescription(task.description ?? '')
      setPriority(task.priority as Priority)
      setStatus(task.status)
      setDueDate(task.due_date ?? '')
      setSelectedLabels(task.labels.map((l) => l.id))
      setSelectedAssignees(task.assignees.map((a) => a.id))
    } else {
      setTitle('')
      setDescription('')
      setPriority('normal')
      setStatus(defaultStatus)
      setDueDate('')
      setSelectedLabels([])
      setSelectedAssignees([])
    }
  }, [task, defaultStatus])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    setSaving(true)
    await onSave(
      {
        title: title.trim(),
        description: description.trim() || undefined,
        status,
        priority,
        due_date: dueDate || null,
      },
      selectedLabels,
      selectedAssignees
    )
    setSaving(false)
    onClose()
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <form
        onSubmit={handleSubmit}
        className="relative w-full max-w-lg rounded-2xl border border-gray-800 bg-gray-900 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-800 px-6 py-4">
          <h2 className="text-lg font-semibold text-white">
            {isEdit ? 'Edit Task' : 'New Task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-500 hover:text-gray-300 transition-colors text-xl leading-none"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 px-6 py-5 max-h-[65vh] overflow-y-auto">
          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">
              Title <span className="text-rose-400">*</span>
            </label>
            <input
              autoFocus
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Task title…"
              className="w-full rounded-lg border border-gray-700 bg-gray-800/60 px-3 py-2 text-sm text-gray-100 placeholder-gray-500 outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Add a description…"
              className="w-full rounded-lg border border-gray-700 bg-gray-800/60 px-3 py-2 text-sm text-gray-100 placeholder-gray-500 outline-none focus:border-indigo-500 transition-colors resize-none"
            />
          </div>

          {/* Priority */}
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">
              Priority
            </label>
            <div className="flex gap-2">
              {PRIORITIES.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                    priority === p
                      ? `${PRIORITY_CONFIG[p].bg} ${PRIORITY_CONFIG[p].text} ring-1 ring-current`
                      : 'bg-gray-800 text-gray-400 hover:text-gray-200'
                  }`}
                >
                  <PriorityBadge priority={p} />
                </button>
              ))}
            </div>
          </div>

          {/* Status (only for edit) */}
          {isEdit && (
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-lg border border-gray-700 bg-gray-800/60 px-3 py-2 text-sm text-gray-100 outline-none focus:border-indigo-500 transition-colors"
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="in_review">In Review</option>
                <option value="done">Done</option>
              </select>
            </div>
          )}

          {/* Due Date */}
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">
              Due Date
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-lg border border-gray-700 bg-gray-800/60 px-3 py-2 text-sm text-gray-100 outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          {/* Labels */}
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">
              Labels
            </label>
            {selectedLabels.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {selectedLabels.map((lid) => {
                  const labelObj = labels.find((l) => l.id === lid)
                  if (!labelObj) return null
                  return (
                    <span
                      key={lid}
                      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
                      style={{
                        backgroundColor: `${labelObj.color ?? '#6366f1'}22`,
                        color: labelObj.color ?? '#6366f1',
                      }}
                    >
                      {labelObj.name}
                      <button
                        type="button"
                        onClick={() => setSelectedLabels((prev) => prev.filter((id) => id !== lid))}
                        className="opacity-60 hover:opacity-100 transition-opacity"
                        title="Remove label"
                      >
                        ✕
                      </button>
                    </span>
                  )
                })}
              </div>
            )}
            <MultiSelect
              options={labels.map((l) => ({
                id: l.id,
                label: l.name,
                color: l.color,
              }))}
              selected={selectedLabels}
              onChange={setSelectedLabels}
              placeholder="Select labels…"
              createLabel="Create label"
              onCreateNew={async (name) => {
                const color =
                  LABEL_COLORS[
                    Math.floor(Math.random() * LABEL_COLORS.length)
                  ]
                await onCreateLabel(name, color)
              }}
            />
          </div>

          {/* Assignees */}
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">
              Assignees
            </label>
            <MultiSelect
              options={members.map((m) => ({
                id: m.id,
                label: m.name,
                color: m.avatar_color,
              }))}
              selected={selectedAssignees}
              onChange={setSelectedAssignees}
              placeholder="Select assignees…"
              createLabel="Add team member"
              onCreateNew={async (name) => {
                await onCreateMember(name)
              }}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-gray-800 px-6 py-4">
          <div>
            {isEdit && onDelete && (
              <button
                type="button"
                onClick={async () => {
                  await onDelete()
                  onClose()
                }}
                className="text-xs text-rose-400 hover:text-rose-300 font-medium transition-colors"
              >
                Delete task
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm text-gray-400 hover:text-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !title.trim()}
              className="flex items-center gap-2 rounded-lg bg-accent px-5 py-2 text-sm font-medium text-white hover:bg-accent/80 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
