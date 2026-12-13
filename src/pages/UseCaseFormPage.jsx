import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Loading from '../components/Loading.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { useAuth } from '../lib/auth.js'
import { buttonClass, inputClass } from '../lib/styles.js'
import { supabase } from '../lib/supabaseClient.js'
import { AI_TOOLS } from '../lib/useCases.js'

// Creates a use case, or edits one when the URL has an id.
// status and manager_comment are shown but never sent: only managers set them.
function UseCaseFormPage() {
  const { id } = useParams()
  const { session, profile } = useAuth()
  const userId = session.user.id
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loadError, setLoadError] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let cancelled = false
    Promise.all([
      supabase.from('departments').select('id, name').order('name'),
      id
        ? supabase
            .from('use_cases')
            .select('title, problem, ai_tool, department_id, hours_saved_per_week, status, manager_comment')
            .eq('id', id)
            .eq('user_id', userId)
            .maybeSingle()
        : { data: {} },
    ]).then(([departments, useCase]) => {
      if (cancelled) return
      const failed = departments.error ?? useCase.error
      if (failed) setLoadError(`Could not load the form: ${failed.message}`)
      else if (!useCase.data) setLoadError('Use case not found.')
      else setData({ departments: departments.data, useCase: useCase.data })
    })
    return () => {
      cancelled = true
    }
  }, [id, userId])

  async function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const hours = form.get('hours_saved_per_week')
    const values = {
      title: form.get('title').trim(),
      problem: form.get('problem').trim(),
      ai_tool: form.get('ai_tool') || null,
      department_id: form.get('department_id') || null,
      hours_saved_per_week: hours === '' ? null : Number(hours),
    }
    if (!values.title || !values.problem) {
      setError('Title and problem are required.')
      return
    }
    setBusy(true)
    setError(null)
    const table = supabase.from('use_cases')
    // user_id defaults to the signed-in user in the database.
    const query = id ? table.update(values).eq('id', id) : table.insert(values)
    const { error } = await query.select('id').single()
    if (error) {
      setError(`Could not save: ${error.message}`)
      setBusy(false)
    } else {
      navigate('/')
    }
  }

  const useCase = data?.useCase

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-semibold">{id ? 'Edit use case' : 'New use case'}</h1>

      {loadError && (
        <>
          <p role="alert" className="mt-4 text-red-700">
            {loadError}
          </p>
          <Link to="/" className="mt-4 inline-block text-indigo-700 underline">
            Back to my use cases
          </Link>
        </>
      )}

      {!data && !loadError && <Loading />}

      {data && (
        <>
          {id && (
            <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4 text-sm">
              <p>
                Status: <StatusBadge status={useCase.status} />
              </p>
              <p className="mt-2 break-words">Manager comment: {useCase.manager_comment || 'None'}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block text-sm font-medium">
              Title
              <input name="title" required defaultValue={useCase.title} className={inputClass} />
            </label>
            <label className="block text-sm font-medium">
              Problem it solves
              <textarea name="problem" required rows={4} defaultValue={useCase.problem} className={inputClass} />
            </label>
            <label className="block text-sm font-medium">
              AI tool used
              <select name="ai_tool" defaultValue={useCase.ai_tool ?? ''} className={inputClass}>
                <option value="">Not set</option>
                {AI_TOOLS.map((tool) => (
                  <option key={tool}>{tool}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium">
              Department
              <select
                name="department_id"
                // A new use case starts with the author's own department.
                defaultValue={(id ? useCase.department_id : profile.department_id) ?? ''}
                className={inputClass}
              >
                <option value="">Not set</option>
                {data.departments.map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium">
              Hours saved per week
              <input
                name="hours_saved_per_week"
                type="number"
                min="0"
                step="any"
                defaultValue={useCase.hours_saved_per_week ?? ''}
                className={inputClass}
              />
            </label>
            {error && (
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            )}
            <button type="submit" disabled={busy} className={buttonClass}>
              {busy ? 'Saving…' : 'Save'}
            </button>
            <Link to="/" className="block text-center text-sm text-indigo-700 underline">
              Cancel
            </Link>
          </form>
        </>
      )}
    </div>
  )
}

export default UseCaseFormPage
