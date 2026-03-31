import { Calendar } from 'lucide-react'

interface Props {
  dueDate: string | null
  status?: string
}

/**
 * Due-date pill badge.
 * • Red   → overdue
 * • Amber → due within 2 days
 * • Grey  → otherwise, or if status is 'done'
 */
export default function DueDateBadge({ dueDate, status }: Props) {
  if (!dueDate) return null

  // Ensure strict local-timezone parsing (avoiding UTC offset 'Z' bugs)
  const [year, month, day] = dueDate.split('-').map(Number)
  const due = new Date(year, month - 1, day)
  
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const diffMs = due.getTime() - today.getTime()
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24))

  let colorClasses: string
  if (status === 'done') {
    colorClasses = 'bg-gray-800 text-gray-400 border border-gray-700'
  } else if (diffDays < 0) {
    // Overdue
    colorClasses = 'bg-red-500 text-white font-semibold'
  } else if (diffDays <= 2) {
    // Due soon (today, tomorrow, or day after)
    colorClasses = 'bg-amber-400 text-amber-950 font-semibold'
  } else {
    // Upcoming
    colorClasses = 'bg-gray-800 text-gray-400 border border-gray-700'
  }

  // Format: "Mar 29"
  const formatted = due.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] transition-colors ${colorClasses}`}
    >
      <Calendar className="w-3 h-3" />
      {formatted}
    </span>
  )
}
