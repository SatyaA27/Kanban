import { useState, useCallback, useEffect } from 'react'
import { useSupabase } from '../context/SupabaseProvider'
import type { Comment, ActivityLog } from '../types'

export function useTaskDetails(taskId: string | null) {
  const { supabase, session } = useSupabase()
  const [comments, setComments] = useState<Comment[]>([])
  const [activities, setActivities] = useState<ActivityLog[]>([])
  const [loading, setLoading] = useState(false)

  const fetchDetails = useCallback(async () => {
    if (!taskId) {
      setComments([])
      setActivities([])
      return
    }

    setLoading(true)
    try {
      // Fetch comments
      const { data: commentsData, error: commentsError } = await supabase
        .from('comments')
        .select('*')
        .eq('task_id', taskId)
        .order('created_at', { ascending: true })

      if (commentsError) throw commentsError

      // Fetch activity log
      const { data: activityData, error: activityError } = await supabase
        .from('activity_log')
        .select('*')
        .eq('task_id', taskId)
        .order('created_at', { ascending: true })

      if (activityError) throw activityError

      setComments(commentsData as any)
      setActivities(activityData as any)
    } catch (err) {
      console.error('Failed to fetch task details:', err)
    } finally {
      setLoading(false)
    }
  }, [taskId, supabase])

  useEffect(() => {
    fetchDetails()
  }, [fetchDetails])

  const addComment = async (content: string) => {
    if (!taskId || !session?.user?.id) return

    try {
      const payload = {
        task_id: taskId,
        user_id: session.user.id,
        content: content.trim(),
      }

      const { data, error } = await supabase
        .from('comments')
        .insert(payload)
        .select('*')
        .single()

      if (error) throw error
      if (data) {
        setComments((prev) => [...prev, data as any])
      }
    } catch (err) {
      console.error('Failed to post comment:', err)
      throw err
    }
  }

  return {
    comments,
    activities,
    loading,
    addComment,
    refetch: fetchDetails,
  }
}
