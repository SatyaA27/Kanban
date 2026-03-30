import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useSupabase } from '../context/SupabaseProvider'
import type { Task, TaskWithRelations, Label, TeamMember } from '../types'

/* ------------------------------------------------------------------ */
/*  useTasks — full CRUD with labels & assignees                      */
/* ------------------------------------------------------------------ */

export function useTasks() {
  const { supabase, session } = useSupabase()
  const [tasks, setTasks] = useState<TaskWithRelations[]>([])
  const [loading, setLoading] = useState(true)

  /* ── Fetch ─────────────────────────────────────────────────── */
  const fetchTasks = useCallback(async () => {
    if (!session) return

    // 1. Fetch tasks
    const { data: rawTasks, error } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching tasks:', error.message)
      toast.error(`Failed to fetch tasks: ${error.message}`)
      setLoading(false)
      return
    }

    if (!rawTasks || rawTasks.length === 0) {
      setTasks([])
      setLoading(false)
      return
    }

    const taskIds = rawTasks.map((t: Task) => t.id)

    // 2. Fetch task_labels + labels
    const { data: taskLabels } = await supabase
      .from('task_labels')
      .select('task_id, label_id, labels(*)')
      .in('task_id', taskIds)

    // 3. Fetch task_assignees + team_members
    const { data: taskAssignees } = await supabase
      .from('task_assignees')
      .select('task_id, member_id, team_members(*)')
      .in('task_id', taskIds)

    // 4. Merge
    const merged: TaskWithRelations[] = rawTasks.map((task: Task) => ({
      ...task,
      labels: (taskLabels ?? [])
        .filter((tl: any) => tl.task_id === task.id)
        .map((tl: any) => tl.labels)
        .filter(Boolean),
      assignees: (taskAssignees ?? [])
        .filter((ta: any) => ta.task_id === task.id)
        .map((ta: any) => ta.team_members)
        .filter(Boolean),
    }))

    setTasks(merged)
    setLoading(false)
  }, [supabase, session])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  /* ── Create ────────────────────────────────────────────────── */
  const createTask = useCallback(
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
      if (!session) {
        toast.error('Not authenticated. Please enable Anonymous Sign-Ins in Supabase.')
        return null
      }

      const insertPayload = {
        title: fields.title,
        description: fields.description || null,
        status: fields.status,
        priority: fields.priority,
        due_date: fields.due_date || null,
        user_id: session.user.id
      }

      console.log('Sending payload to Supabase tasks table:', insertPayload)

      const { data, error } = await supabase
        .from('tasks')
        .insert(insertPayload)
        .select()
        .single()

      if (error) {
        console.error('Error creating task:', error.message)
        toast.error(`Failed to create task: ${error.message}`)
        return null
      }

      const taskId = data.id

      // Link labels
      if (labelIds.length > 0) {
        const labelsPayload = labelIds.map((lid) => ({ task_id: taskId, label_id: lid, user_id: session.user.id }))
        console.log('Sending payload to Supabase task_labels table:', labelsPayload)
        await supabase
          .from('task_labels')
          .insert(labelsPayload)
      }

      // Link assignees
      if (assigneeIds.length > 0) {
        const assigneesPayload = assigneeIds.map((mid) => ({ task_id: taskId, member_id: mid, user_id: session.user.id }))
        console.log('Sending payload to Supabase task_assignees table:', assigneesPayload)
        await supabase
          .from('task_assignees')
          .insert(assigneesPayload)
      }

      await fetchTasks()
      toast.success('Task created successfully')
      return data
    },
    [supabase, fetchTasks]
  )

  /* ── Update ────────────────────────────────────────────────── */
  const updateTask = useCallback(
    async (
      taskId: string,
      fields: {
        title?: string
        description?: string | null
        status?: string
        priority?: string
        due_date?: string | null
      },
      labelIds?: string[],
      assigneeIds?: string[]
    ) => {
      if (!session) {
        toast.error('Not authenticated. Please enable Anonymous Sign-Ins in Supabase.')
        return
      }

      const { error } = await supabase
        .from('tasks')
        .update(fields)
        .eq('id', taskId)

      if (error) {
        console.error('Error updating task:', error.message)
        toast.error(`Failed to update task: ${error.message}`)
        return
      }

      // Sync labels (delete-then-insert)
      if (labelIds !== undefined) {
        await supabase.from('task_labels').delete().eq('task_id', taskId)
        if (labelIds.length > 0) {
          const labelsPayload = labelIds.map((lid) => ({ task_id: taskId, label_id: lid, user_id: session.user.id }))
          console.log('Sending payload to Supabase task_labels table:', labelsPayload)
          await supabase
            .from('task_labels')
            .insert(labelsPayload)
        }
      }

      // Sync assignees (delete-then-insert)
      if (assigneeIds !== undefined) {
        await supabase.from('task_assignees').delete().eq('task_id', taskId)
        if (assigneeIds.length > 0) {
          const assigneesPayload = assigneeIds.map((mid) => ({ task_id: taskId, member_id: mid, user_id: session.user.id }))
          console.log('Sending payload to Supabase task_assignees table:', assigneesPayload)
          await supabase
            .from('task_assignees')
            .insert(assigneesPayload)
        }
      }

      await fetchTasks()
      toast.success('Task updated')
    },
    [supabase, fetchTasks]
  )

  /* ── Delete ────────────────────────────────────────────────── */
  const deleteTask = useCallback(
    async (taskId: string) => {
      if (!session) {
        toast.error('Not authenticated. Please enable Anonymous Sign-Ins in Supabase.')
        return
      }
      const { error } = await supabase.from('tasks').delete().eq('id', taskId)
      if (error) {
        console.error('Error deleting task:', error.message)
        toast.error(`Failed to delete task: ${error.message}`)
        return
      }
      await fetchTasks()
      toast.success('Task deleted')
    },
    [supabase, fetchTasks]
  )

  return { tasks, loading, fetchTasks, createTask, updateTask, deleteTask }
}
