import { useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuthStore } from '@/store/authStore'
import type { User } from '@/types'

export function useAuth() {
  const {
    user,
    session,
    loading,
    initialized,
    setUser,
    setSession,
    setLoading,
    setInitialized,
    clearAuth,
  } = useAuthStore()

  const supabase = createClient()

  useEffect(() => {
    if (initialized) return

    // Get initial session
    const getInitialSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession()

        if (error) {
          console.error('Error getting session:', error)
          setLoading(false)
          setInitialized(true)
          return
        }

        setSession(session)

        if (session?.user) {
          // Fetch user profile from our database
          const { data: userProfile, error: profileError } = await supabase
            .from('users')
            .select('*')
            .eq('id', session.user.id)
            .single()

          if (profileError) {
            console.error('Error fetching user profile:', profileError)
            // Clear auth if profile doesn't exist
            await supabase.auth.signOut()
            clearAuth()
          } else {
            setUser(userProfile as User)
          }
        }

        setLoading(false)
        setInitialized(true)
      } catch (error) {
        console.error('Error in getInitialSession:', error)
        setLoading(false)
        setInitialized(true)
      }
    }

    getInitialSession()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session)

        if (session?.user) {
          // Fetch user profile
          const { data: userProfile, error: profileError } = await supabase
            .from('users')
            .select('*')
            .eq('id', session.user.id)
            .single()

          if (profileError) {
            console.error('Error fetching user profile:', profileError)
            setUser(null)
          } else {
            setUser(userProfile as User)
          }
        } else {
          setUser(null)
        }

        setLoading(false)
        setInitialized(true)
      }
    )

    return () => subscription.unsubscribe()
  }, [initialized, setUser, setSession, setLoading, setInitialized, clearAuth, supabase])

  const signIn = async (email: string) => {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })
    return { error }
  }

  const signUp = async (email: string, fullName: string, role: 'client' | 'developer') => {
    const { error } = await supabase.auth.signUp({
      email,
      password: Math.random().toString(36), // Temporary password
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: {
          full_name: fullName,
          role: role,
        },
      },
    })
    return { error }
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (!error) {
      clearAuth()
    }
    return { error }
  }

  return {
    user,
    session,
    loading,
    initialized,
    signIn,
    signUp,
    signOut,
  }
}