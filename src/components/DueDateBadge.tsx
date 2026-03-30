interface Props {
  dueDate: string | null
}

/**
 * Due-date pill badge.
 * • Red   → overdue
 * • Amber → due within 2 days
 * • Grey  → otherwise (or no date)
 */
export default function DueDateBadge({ dueDate }: Props) {
  if (!dueDate) return null

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const due = new Date(dueDate + 'T00:00:00')
  const diffMs = due.getTime() - today.getTime()
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24))

  let colorClasses: string
  if (diffDays < 0) {
    // Overdue
    colorClasses = 'bg-red-500/15 text-red-400 ring-red-500/30'
  } else if (diffDays <= 2) {
    // Due soon (today, tomorrow, or day after)
    colorClasses = 'bg-amber-500/15 text-amber-400 ring-amber-500/30'
  } else {
    // Normal
    colorClasses = 'bg-gray-500/15 text-gray-400 ring-gray-500/30'
  }

  // Format: "Mar 29"
  const formatted = due.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })

  const label =
    diffDays < 0
      ? `Overdue`
      : diffDays === 0
        ? 'Today'
        : diffDays === 1
          ? 'Tomorrow'
          : formatted

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ring-1 ring-inset ${colorClasses}`}
    >
      {/* Calendar icon */}
      <svg
        className="h-3 w-3"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={2}
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"
        />
      </svg>
      {label}
    </span>
  )
}
