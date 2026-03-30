import { memo } from 'react'
import { PlusCircle, Inbox, Loader, ClipboardCheck } from 'lucide-react'

interface EmptyStateProps {
  status: string
}

const getEmptyStateContent = (status: string) => {
  switch (status) {
    case 'todo':
      return {
        icon: PlusCircle,
        message: 'No tasks yet. Add one below!',
        colorClass: 'text-blue-400/50',
      }
    case 'in_progress':
      return {
        icon: Loader,
        message: 'Nothing in progress.',
        colorClass: 'text-amber-400/50',
      }
    case 'in_review':
      return {
        icon: Inbox,
        message: 'Nothing to review.',
        colorClass: 'text-violet-400/50',
      }
    case 'done':
      return {
        icon: ClipboardCheck,
        message: 'No completed tasks.',
        colorClass: 'text-emerald-400/50',
      }
    default:
      return {
        icon: Inbox,
        message: 'No tasks found.',
        colorClass: 'text-gray-500/50',
      }
  }
}

export const EmptyState = memo(({ status }: EmptyStateProps) => {
  const { icon: Icon, message, colorClass } = getEmptyStateContent(status)

  return (
    <div className="flex flex-col items-center justify-center p-8 rounded-lg border-2 border-dashed border-gray-800/50 bg-gray-900/20 text-center">
      <Icon className={`w-8 h-8 mb-3 ${colorClass}`} />
      <p className="text-sm text-gray-500 font-medium">{message}</p>
    </div>
  )
})

EmptyState.displayName = 'EmptyState'
