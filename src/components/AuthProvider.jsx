import { useEffect, useState } from 'react'
import { AuthContext } from '../lib/auth.js'
import { supabase } from '../lib/supabaseClient.js'

// Holds the session and the signed-in user's profile. The role here only
// decides what the UI shows; access is enforced by RLS in the database.
function AuthProvider({ children }) {
  // undefined = not known yet, null = signed out
  const [session, setSession] = useState(undefined)
  const [result, setResult] = useState({ userId: null, profile: null, error: null })
  const userId = session?.user.id ?? null

  useEffect(() => {
    // Fires once with the stored session, then on every sign-in and sign-out.
    // Do not call other supabase methods inside this callback: it can deadlock.
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    supabase
      .from('profiles')
      .select('full_name, role, department_id, departments(name)')
      .eq('id', userId)
      .single()
      .then(({ data, error }) => {
        if (!cancelled) setResult({ userId, profile: data, error })
      })
    return () => {
      cancelled = true
    }
  }, [userId])

  const current = result.userId === userId
  const value = {
    session,
    profile: userId && current ? result.profile : null,
    profileError: userId && current ? result.error : null,
    loading: session === undefined || (userId !== null && !current),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
