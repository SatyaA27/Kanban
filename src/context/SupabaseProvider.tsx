import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import toast from 'react-hot-toast'
import type { Session, SupabaseClient } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

/* ------------------------------------------------------------------ */
/*  Context                                                           */
/* ------------------------------------------------------------------ */

interface SupabaseContextValue {
  supabase: SupabaseClient
  session: Session | null
  isLoading: boolean
}

const SupabaseContext = createContext<SupabaseContextValue | undefined>(
  undefined
)

/* ------------------------------------------------------------------ */
/*  Provider                                                          */
/* ------------------------------------------------------------------ */

export function SupabaseProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // 1. Try to restore an existing session
    supabase.auth.getSession().then(async ({ data: { session: existing } }) => {
      if (existing) {
        setSession(existing)
        setIsLoading(false)
      } else {
        // 2. No session found — sign in anonymously
        const { data, error } = await supabase.auth.signInAnonymously()
        if (error) {
          console.error('Anonymous sign-in failed:', error.message)
          toast.error(`Auth Error: Please enable Anonymous Sign-Ins in Supabase Dashboard. Details: ${error.message}`, { duration: 10000 })
        } else {
          setSession(data.session)
        }
        setIsLoading(false)
      }
    })

    // 3. Listen for auth state changes (token refresh, sign-out, etc.)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })

    return () => subscription.unsubscribe()
  }, [])

  return (
    <SupabaseContext.Provider value={{ supabase, session, isLoading }}>
      {children}
    </SupabaseContext.Provider>
  )
}

/* ------------------------------------------------------------------ */
/*  Hook                                                              */
/* ------------------------------------------------------------------ */

export function useSupabase() {
  const ctx = useContext(SupabaseContext)
  if (!ctx) {
    throw new Error('useSupabase must be used inside <SupabaseProvider>')
  }
  return ctx
}
