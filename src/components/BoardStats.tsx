import {
  ListTodo,
  CheckCircle,
  Clock,
  AlertCircle,
} from 'lucide-react'
import type { TaskWithRelations } from '../types'

interface Props {
  tasks: TaskWithRelations[]
}

export default function BoardStats({ tasks }: Props) {
  const totalTasks = tasks.length
  let completedTasks = 0
  let inProgressTasks = 0
  let overdueTasks = 0

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  for (const task of tasks) {
    if (task.status === 'done') {
      completedTasks++
    } else {
      if (task.status === 'in_progress') {
        inProgressTasks++
      }
      
      // Check overdue status exactly like DueDateBadge (in local time)
      if (task.due_date) {
        const [year, month, day] = task.due_date.split('-').map(Number)
        const due = new Date(year, month - 1, day)
        if (due.getTime() < today.getTime()) {
          overdueTasks++
        }
      }
    }
  }

  const statCards = [
    {
      label: 'Total Tasks',
      value: totalTasks,
      icon: ListTodo,
      iconColor: 'text-indigo-400',
      bgColor: 'bg-indigo-400/10',
    },
    {
      label: 'Completed',
      value: completedTasks,
      icon: CheckCircle,
      iconColor: 'text-emerald-400',
      bgColor: 'bg-emerald-400/10',
    },
    {
      label: 'In Progress',
      value: inProgressTasks,
      icon: Clock,
      iconColor: 'text-amber-400',
      bgColor: 'bg-amber-400/10',
    },
    {
      label: 'Overdue',
      value: overdueTasks,
      icon: AlertCircle,
      iconColor: 'text-rose-400',
      bgColor: 'bg-rose-400/10',
    },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 shrink-0">
      {statCards.map((stat, idx) => {
        const Icon = stat.icon
        return (
          <div
            key={idx}
            className="flex items-center p-4 rounded-xl border border-border-subtle bg-column/60 shadow-sm backdrop-blur-sm"
          >
            <div className={`p-3 rounded-lg ${stat.bgColor} ${stat.iconColor} mr-4`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-text-main leading-tight">
                {stat.value}
              </p>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                {stat.label}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
