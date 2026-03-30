import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useSupabase } from '../context/SupabaseProvider'
import type { Label } from '../types'

export function useLabels() {
  const { supabase, session } = useSupabase()
  const [labels, setLabels] = useState<Label[]>([])

  const fetchLabels = useCallback(async () => {
    if (!session) return
    const { data, error } = await supabase
      .from('labels')
      .select('*')
      .order('name')
    if (error) {
      console.error('Error fetching labels:', error.message)
      toast.error(`Failed to fetch labels: ${error.message}`)
      return
    }
    setLabels(data ?? [])
  }, [supabase, session])

  useEffect(() => {
    fetchLabels()
  }, [fetchLabels])

  const createLabel = useCallback(
    async (name: string, color: string) => {
      if (!session) {
        toast.error('Not authenticated.')
        return null
      }
      const insertPayload = { name, color, user_id: session.user.id }
      console.log('Sending payload to Supabase labels table:', insertPayload)
      
      const { data, error } = await supabase
        .from('labels')
        .insert(insertPayload)
        .select()
        .single()
      if (error) {
        console.error('Error creating label:', error.message)
        toast.error(`Failed to create label: ${error.message}`)
        return null
      }
      await fetchLabels()
      toast.success('Label created')
      return data as Label
    },
    [supabase, fetchLabels]
  )

  const updateLabel = useCallback(
    async (id: string, name: string, color: string) => {
      if (!session) {
        toast.error('Not authenticated.')
        return false
      }
      const { error } = await supabase
        .from('labels')
        .update({ name, color })
        .eq('id', id)
      if (error) {
        console.error('Error updating label:', error.message)
        toast.error(`Failed to update label: ${error.message}`)
        return false
      }
      await fetchLabels()
      toast.success('Label updated')
      return true
    },
    [supabase, fetchLabels]
  )

  const deleteLabel = useCallback(
    async (id: string) => {
      if (!session) {
        toast.error('Not authenticated.')
        return false
      }
      const { error } = await supabase.from('labels').delete().eq('id', id)
      if (error) {
        console.error('Error deleting label:', error.message)
        toast.error(`Failed to delete label: ${error.message}`)
        return false
      }
      setLabels((prev) => prev.filter((l) => l.id !== id))
      toast.success('Label deleted')
      return true
    },
    [supabase]
  )

  return { labels, fetchLabels, createLabel, updateLabel, deleteLabel }
}
