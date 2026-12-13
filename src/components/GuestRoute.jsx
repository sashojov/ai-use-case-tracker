import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/auth.js'
import Loading from './Loading.jsx'

// Login and sign-up: signed-in users are sent back to where they came from.
function GuestRoute() {
  const { session } = useAuth()
  const location = useLocation()

  if (session === undefined) return <Loading />
  if (session) return <Navigate to={location.state?.from ?? '/'} replace />

  return <Outlet />
}

export default GuestRoute
