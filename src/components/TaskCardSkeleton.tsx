export default function TaskCardSkeleton() {
  return (
    <div className="flex flex-col rounded-xl border border-border-subtle bg-card p-3 shadow-sm animate-pulse">
      {/* Top: Fake Labels */}
      <div className="flex flex-wrap gap-1 mb-3 pt-0.5 ml-1">
        <div className="h-4 w-12 bg-border-subtle/40 rounded-full" />
        <div className="h-4 w-16 bg-border-subtle/40 rounded-full" />
      </div>

      {/* Title */}
      <div className="ml-1 mb-4 flex flex-col gap-1.5">
        <div className="h-3.5 w-[85%] bg-border-subtle/60 rounded" />
        <div className="h-3.5 w-[65%] bg-border-subtle/60 rounded" />
      </div>

      {/* Footer: Priority, Due Date, Assignees */}
      <div className="flex items-center justify-between gap-2 mt-auto ml-1">
        <div className="flex items-center gap-3">
          {/* Priority fake dot */}
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-border-subtle/80" />
            <div className="h-2.5 w-10 bg-border-subtle/40 rounded" />
          </div>
          {/* Due date fake badge */}
          <div className="h-4 w-12 bg-border-subtle/30 rounded" />
        </div>

        {/* Assignee fake avatars */}
        <div className="flex -space-x-1.5 shrink-0">
          <div className="h-6 w-6 rounded-full bg-border-subtle/60 ring-2 ring-card" />
          <div className="h-6 w-6 rounded-full bg-border-subtle/40 ring-2 ring-card" />
        </div>
      </div>
    </div>
  )
}
