import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../lib/auth.js'
import { supabase } from '../lib/supabaseClient.js'

const linkClass = ({ isActive }) =>
  isActive ? 'font-medium text-indigo-700' : 'text-slate-600 hover:text-slate-900'

function Layout() {
  const { profile, session } = useAuth()

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <span className="font-semibold">AI Use Case Tracker</span>
          <NavLink to="/" end className={linkClass}>
            My use cases
          </NavLink>
          {profile?.role === 'manager' && (
            <>
              <NavLink to="/manager" className={linkClass}>
                Review
              </NavLink>
              <NavLink to="/dashboard" className={linkClass}>
                Dashboard
              </NavLink>
            </>
          )}
          <span className="ml-auto text-sm text-slate-500">
            {profile?.full_name ?? session?.user.email}
          </span>
          <button
            type="button"
            className="text-sm font-medium text-indigo-700 hover:underline"
            onClick={() => supabase.auth.signOut()}
          >
            Log out
          </button>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}

export default Layout
