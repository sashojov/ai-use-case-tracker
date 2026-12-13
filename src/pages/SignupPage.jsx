import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AuthCard from '../components/AuthCard.jsx'
import { buttonClass, inputClass } from '../lib/styles.js'
import { supabase } from '../lib/supabaseClient.js'

function SignupPage() {
  const [departments, setDepartments] = useState([])
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [sentTo, setSentTo] = useState(null)

  useEffect(() => {
    supabase
      .from('departments')
      .select('id, name')
      .order('name')
      .then(({ data, error }) => {
        if (error) setError(`Could not load departments: ${error.message}`)
        else setDepartments(data)
      })
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const fullName = form.get('full_name').trim()
    if (!fullName) {
      setError('Enter your full name.')
      return
    }
    setBusy(true)
    setError(null)
    const email = form.get('email')
    const { data, error } = await supabase.auth.signUp({
      email,
      password: form.get('password'),
      options: {
        // Read by the database trigger that creates the profile.
        data: { full_name: fullName, department_id: form.get('department_id') },
        emailRedirectTo: window.location.origin,
      },
    })
    if (error) {
      setError(error.message)
      setBusy(false)
    } else if (!data.session) {
      // Email confirmation is on. With it off, GuestRoute redirects instead.
      setSentTo(email)
    }
  }

  if (sentTo) {
    return (
      <AuthCard title="Check your email">
        <p>
          We sent a confirmation link to <strong>{sentTo}</strong>. Open it to finish signing up.
        </p>
        <p className="mt-4 text-sm">
          <Link to="/login" className="text-indigo-700 underline">
            Back to log in
          </Link>
        </p>
      </AuthCard>
    )
  }

  return (
    <AuthCard title="Sign up">
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block text-sm font-medium">
          Full name
          <input name="full_name" autoComplete="name" required className={inputClass} />
        </label>
        <label className="block text-sm font-medium">
          Department
          <select name="department_id" required defaultValue="" className={inputClass}>
            <option value="" disabled>
              Select a department
            </option>
            {departments.map((department) => (
              <option key={department.id} value={department.id}>
                {department.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          Email
          <input name="email" type="email" autoComplete="email" required className={inputClass} />
        </label>
        <label className="block text-sm font-medium">
          Password
          <input name="password" type="password" autoComplete="new-password" minLength={6} required className={inputClass} />
        </label>
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className={buttonClass}>
          {busy ? 'Signing up…' : 'Sign up'}
        </button>
      </form>
      <p className="mt-4 text-sm">
        Already have an account?{' '}
        <Link to="/login" className="text-indigo-700 underline">
          Log in
        </Link>
      </p>
    </AuthCard>
  )
}

export default SignupPage
