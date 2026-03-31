import { useTheme } from '../context/ThemeProvider'
import { Sun, Moon } from 'lucide-react'
import type { TaskWithRelations } from '../types'
import BoardStats from './BoardStats'

interface Props {
  onNewTask: () => void
  onManageLabels: () => void
  onManageTeam: () => void
  tasks: TaskWithRelations[]
}

export default function BoardHeader({
  onNewTask,
  onManageLabels,
  onManageTeam,
  tasks,
}: Props) {
  const { theme, setTheme } = useTheme()
  return (
    <header className="flex flex-col border-b border-border-subtle bg-app/80 backdrop-blur-md sticky top-0 z-30">
      <div className="flex items-center justify-between px-6 py-4">
        {/* Left — branding */}
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-sm font-bold text-white shadow-lg shadow-indigo-500/20">
            V
          </div>
          <h1 className="text-lg font-bold text-text-main tracking-tight">
            Vertex
          </h1>
        </div>

      {/* Right — actions */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-2 rounded-lg border border-border-subtle bg-column/60 text-text-muted hover:text-text-main hover:bg-column transition-all duration-200"
          title="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* Team Members */}
        <button
          onClick={onManageTeam}
          className="inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-column/60 px-3.5 py-2 text-sm font-medium text-text-muted hover:text-text-main hover:bg-column transition-all duration-200"
        >
          {/* People icon */}
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
          </svg>
          Team
        </button>

        {/* Labels manager */}
        <button
          onClick={onManageLabels}
          className="inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-column/60 px-3.5 py-2 text-sm font-medium text-text-muted hover:text-text-main hover:bg-column transition-all duration-200"
        >
          {/* Tag icon */}
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z" />
          </svg>
          Labels
        </button>

        {/* New task */}
        <button
          onClick={onNewTask}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90 transition-all duration-200 shadow-lg shadow-accent/20"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          New Task
        </button>
      </div>
      </div>
      <div className="px-6 pb-4">
        <BoardStats tasks={tasks} />
      </div>
    </header>
  )
}
