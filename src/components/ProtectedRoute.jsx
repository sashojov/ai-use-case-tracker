import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/auth.js'
import { supabase } from '../lib/supabaseClient.js'
import Loading from './Loading.jsx'

// Renders child routes for signed-in users; pass role="manager" to restrict.
function ProtectedRoute({ role }) {
  const { session, profile, profileError, loading } = useAuth()
  const location = useLocation()

  if (loading) return <Loading />
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />

  if (profileError) {
    return (
      <div className="p-8">
        <p role="alert" className="text-red-700">
          Could not load your profile: {profileError.message}
        </p>
        <button type="button" className="mt-4 underline" onClick={() => supabase.auth.signOut()}>
          Log out
        </button>
      </div>
    )
  }

  if (role && profile?.role !== role) return <Navigate to="/" replace />

  return <Outlet />
}

export default ProtectedRoute
