import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useSupabase } from '../context/SupabaseProvider'
import type { TeamMember } from '../types'

const AVATAR_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#f97316',
  '#22c55e', '#06b6d4', '#eab308', '#f43f5e',
]

export function useTeamMembers() {
  const { supabase, session } = useSupabase()
  const [members, setMembers] = useState<TeamMember[]>([])

  const fetchMembers = useCallback(async () => {
    if (!session) return
    const { data, error } = await supabase
      .from('team_members')
      .select('*')
      .order('name')
    if (error) {
      console.error('Error fetching team members:', error.message)
      toast.error(`Failed to fetch team members: ${error.message}`)
      return
    }
    setMembers(data ?? [])
  }, [supabase, session])

  useEffect(() => {
    fetchMembers()
  }, [fetchMembers])

  const createMember = useCallback(
    async (name: string) => {
      if (!session) {
        toast.error('Not authenticated.')
        return null
      }
      const color =
        AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)]
      const insertPayload = { name, avatar_color: color, user_id: session.user.id }
      console.log('Sending payload to Supabase team_members table:', insertPayload)

      const { data, error } = await supabase
        .from('team_members')
        .insert(insertPayload)
        .select()
        .single()
      if (error) {
        console.error('Error creating team member:', error.message)
        toast.error(`Failed to create team member: ${error.message}`)
        return null
      }
      await fetchMembers()
      toast.success('Team member added')
      return data as TeamMember
    },
    [supabase, fetchMembers]
  )

  const deleteMember = useCallback(
    async (id: string) => {
      if (!session) {
        toast.error('Not authenticated.')
        return
      }
      const { error } = await supabase.from('team_members').delete().eq('id', id)
      if (error) {
        console.error('Error deleting team member:', error.message)
        toast.error(`Failed to delete team member: ${error.message}`)
        return
      }
      await fetchMembers()
      toast.success('Team member removed')
    },
    [supabase, fetchMembers]
  )

  return { members, fetchMembers, createMember, deleteMember }
}
