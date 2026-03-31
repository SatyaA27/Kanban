import { useState, useRef, useEffect } from 'react'
import { X, Send, Loader2 } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { useTaskDetails } from '../hooks/useTaskDetails'
import type { TaskWithRelations } from '../types'
import PriorityBadge from './PriorityBadge'
import DueDateBadge from './DueDateBadge'

interface Props {
  open: boolean
  onClose: () => void
  task: TaskWithRelations | null
}

export default function TaskDetailPanel({ open, onClose, task }: Props) {
  const { comments, activities, loading, addComment } = useTaskDetails(task?.id ?? null)
  const [newComment, setNewComment] = useState('')
  const [isPosting, setIsPosting] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom of feed when new items arrive
  useEffect(() => {
    if (open && (comments.length > 0 || activities.length > 0)) {
      requestAnimationFrame(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
      })
    }
  }, [open, comments.length, activities.length])

  if (!open || !task) return null

  // Combine and sort feed
  const feed = [...comments, ...activities].sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  )

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim()) return

    setIsPosting(true)
    try {
      await addComment(newComment)
      setNewComment('')
    } finally {
      setIsPosting(false)
    }
  }

  // Format activity action text
  const getActivityText = (item: any) => {
    switch (item.action) {
      case 'status_changed':
        return (
          <span>
            Moved from <span className="font-medium text-gray-300">{item.old_value}</span> to{' '}
            <span className="font-medium text-gray-300">{item.new_value}</span>
          </span>
        )
      case 'edited':
        if (item.old_value === 'description') {
          return <span>Updated the description</span>
        }
        return (
          <span>
            Changed title to <span className="font-medium text-gray-300">{item.new_value}</span>
          </span>
        )
      case 'label_added':
        return (
          <span>
            Added label <span className="font-medium text-gray-300">{item.new_value}</span>
          </span>
        )
      case 'label_removed':
        return (
          <span>
            Removed label <span className="font-medium text-gray-300">{item.new_value}</span>
          </span>
        )
      case 'assignee_added':
        return (
          <span>
            Assigned <span className="font-medium text-gray-300">{item.new_value}</span>
          </span>
        )
      case 'assignee_removed':
        return (
          <span>
            Removed assignee <span className="font-medium text-gray-300">{item.new_value}</span>
          </span>
        )
      default:
        return <span>Updated task</span>
    }
  }

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-gray-900 border-l border-gray-800 shadow-2xl animate-slide-in">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-gray-800 p-6">
          <div className="flex flex-col gap-3">
            <h2 className="text-xl font-semibold text-white leading-tight pr-4">
              {task.title}
            </h2>
            
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-md bg-gray-800 px-2 py-1 text-xs font-medium text-gray-300">
                {task.status.replace('_', ' ')}
              </span>
              <PriorityBadge priority={task.priority as any} />
              <DueDateBadge dueDate={task.due_date} status={task.status} />
            </div>

            {task.labels && task.labels.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {task.labels.map((label) => (
                  <span
                    key={label.id}
                    className="rounded-full px-2 py-0.5 text-xs font-semibold text-white shadow-sm"
                    style={{ backgroundColor: label.color ?? '#6366f1' }}
                  >
                    {label.name}
                  </span>
                ))}
              </div>
            )}
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Feed area */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-950/30">
          {loading ? (
            <div className="flex h-full items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-700 border-t-indigo-500" />
            </div>
          ) : feed.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-gray-500">
              <p className="mb-2">No activity yet</p>
              <p className="text-xs">Be the first to add a comment below.</p>
            </div>
          ) : (
            <div className="relative flex flex-col gap-6">
              {/* Vertical line connecting feed */}
              <div className="absolute left-[15px] top-4 bottom-4 w-px bg-gray-800" />

              {feed.map((item) => {
                const isComment = 'content' in item
                const authorName = 'User'
                const avatarColor = '#4f46e5'
                const timestamp = formatDistanceToNow(new Date(item.created_at), { addSuffix: true })

                if (isComment) {
                  return (
                    <div key={item.id} className="relative flex gap-4">
                      <div
                        className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ring-4 ring-gray-950"
                        style={{ backgroundColor: avatarColor }}
                      >
                        {authorName.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex flex-col gap-1 w-full pb-2">
                        <div className="flex items-baseline justify-between">
                          <span className="text-sm font-medium text-gray-200">{authorName}</span>
                          <span className="text-xs text-gray-500">{timestamp}</span>
                        </div>
                        <div className="rounded-xl rounded-tl-none border border-gray-800 bg-gray-900 px-4 py-3 text-sm text-gray-300 shadow-sm">
                          {item.content}
                        </div>
                      </div>
                    </div>
                  )
                }

                // Activity Log Item
                return (
                  <div key={item.id} className="relative flex items-start gap-4 pb-2">
                    <div className="relative z-10 mt-1.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-[3px] border-gray-950 bg-gray-500" />
                    <div className="flex w-full items-baseline gap-2">
                      <span className="text-sm text-gray-400">
                        <span className="font-medium text-gray-300 mr-1">{authorName}</span>
                        {getActivityText(item)}
                      </span>
                      <span className="text-[10px] text-gray-500 shrink-0 ml-auto">{timestamp}</span>
                    </div>
                  </div>
                )
              })}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {/* Input box */}
        <div className="border-t border-gray-800 bg-gray-900 p-4">
          <form onSubmit={handlePost} className="relative flex items-end gap-2">
            <div className="relative flex-1">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                disabled={isPosting}
                placeholder="Write a comment..."
                className="w-full resize-none rounded-xl border border-border-subtle bg-card px-4 py-3 pb-8 text-sm text-text-main placeholder-text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent min-h-[80px] disabled:opacity-50 disabled:cursor-not-allowed"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handlePost(e as any)
                  }
                }}
              />
              <div className="absolute bottom-2 right-2">
                <button
                  type="submit"
                  disabled={!newComment.trim() || isPosting}
                  className="flex items-center justify-center rounded-lg bg-accent p-2 text-white hover:bg-accent/80 disabled:opacity-50 disabled:hover:bg-accent transition-colors"
                >
                  {isPosting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          </form>
          <div className="mt-2 text-center">
            <span className="text-[10px] text-gray-500">Press Enter to post, Shift+Enter for newline</span>
          </div>
        </div>
      </div>
    </>
  )
}
