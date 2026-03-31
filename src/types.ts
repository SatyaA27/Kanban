/* ------------------------------------------------------------------ */
/*  Shared TypeScript types for NextPlay Kanban                       */
/* ------------------------------------------------------------------ */

export interface Task {
  id: string
  title: string
  description: string | null
  status: string
  priority: string
  due_date: string | null
  user_id: string
  created_at: string
}

export interface Label {
  id: string
  name: string
  color: string | null
  user_id: string
}

export interface TeamMember {
  id: string
  name: string
  avatar_color: string | null
  user_id: string
}

export interface Comment {
  id: string
  task_id: string
  user_id: string
  content: string
  created_at: string
}

export interface ActivityLog {
  id: string
  task_id: string
  user_id: string
  action: string
  old_value: string | null
  new_value: string | null
  created_at: string
}

/** Task with its related labels and assignees resolved */
export interface TaskWithRelations extends Task {
  labels: Label[]
  assignees: TeamMember[]
}

/* ------------------------------------------------------------------ */
/*  Column configuration                                              */
/* ------------------------------------------------------------------ */

export interface Column {
  key: string
  label: string
  color: string        // Tailwind ring / accent colour class
  bgAccent: string     // subtle column header bg
}

export const COLUMNS: Column[] = [
  {
    key: 'todo',
    label: 'To Do',
    color: 'text-blue-400',
    bgAccent: 'bg-blue-500/10',
  },
  {
    key: 'in_progress',
    label: 'In Progress',
    color: 'text-amber-400',
    bgAccent: 'bg-amber-500/10',
  },
  {
    key: 'in_review',
    label: 'In Review',
    color: 'text-violet-400',
    bgAccent: 'bg-violet-500/10',
  },
  {
    key: 'done',
    label: 'Done',
    color: 'text-emerald-400',
    bgAccent: 'bg-emerald-500/10',
  },
]

/* ------------------------------------------------------------------ */
/*  Priority helpers                                                  */
/* ------------------------------------------------------------------ */

export const PRIORITIES = ['low', 'normal', 'high'] as const
export type Priority = (typeof PRIORITIES)[number]

export const PRIORITY_CONFIG: Record<
  Priority,
  { label: string; dot: string; bg: string; text: string }
> = {
  low: {
    label: 'Low',
    dot: 'bg-emerald-400',
    bg: 'bg-emerald-500/15',
    text: 'text-emerald-300',
  },
  normal: {
    label: 'Normal',
    dot: 'bg-amber-400',
    bg: 'bg-amber-500/15',
    text: 'text-amber-300',
  },
  high: {
    label: 'High',
    dot: 'bg-rose-400',
    bg: 'bg-rose-500/15',
    text: 'text-rose-300',
  },
}

/* ------------------------------------------------------------------ */
/*  Default label colours (for quick-create)                          */
/* ------------------------------------------------------------------ */

export const LABEL_COLORS = [
  '#6366f1', // indigo
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#f43f5e', // rose
  '#f97316', // orange
  '#eab308', // yellow
  '#22c55e', // green
  '#06b6d4', // cyan
]
