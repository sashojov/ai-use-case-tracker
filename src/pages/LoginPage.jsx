import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthCard from '../components/AuthCard.jsx'
import { buttonClass, inputClass } from '../lib/styles.js'
import { supabase } from '../lib/supabaseClient.js'

function LoginPage() {
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError(null)
    const { error } = await supabase.auth.signInWithPassword({
      email: form.get('email'),
      password: form.get('password'),
    })
    // On success GuestRoute redirects and this page unmounts.
    if (error) {
      setError(error.message)
      setBusy(false)
    }
  }

  return (
    <AuthCard title="Log in">
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block text-sm font-medium">
          Email
          <input name="email" type="email" autoComplete="email" required className={inputClass} />
        </label>
        <label className="block text-sm font-medium">
          Password
          <input name="password" type="password" autoComplete="current-password" required className={inputClass} />
        </label>
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className={buttonClass}>
          {busy ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      <div className="mt-4 rounded-md border border-slate-200 bg-slate-50 p-3 text-sm">
        <p className="font-medium">Demo manager account</p>
        <p>
          Email: <code>manager1@example.com</code>
        </p>
        <p>
          Password: <code>manager1</code>
        </p>
      </div>
      <p className="mt-4 text-sm">
        No account?{' '}
        <Link to="/signup" className="text-indigo-700 underline">
          Sign up
        </Link>
      </p>
    </AuthCard>
  )
}

export default LoginPage
