import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Loading from '../components/Loading.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { useAuth } from '../lib/auth.js'
import { supabase } from '../lib/supabaseClient.js'

function MyUseCasesPage() {
  const { session, profile } = useAuth()
  const userId = session.user.id
  const [useCases, setUseCases] = useState(null)
  const [error, setError] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    let cancelled = false
    supabase
      .from('use_cases')
      .select('id, title, ai_tool, hours_saved_per_week, status, manager_comment')
      // Needed even with RLS: managers can read everyone's rows.
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) setError(`Could not load your use cases: ${error.message}`)
        else setUseCases(data)
      })
    return () => {
      cancelled = true
    }
  }, [userId])

  async function handleDelete(useCase) {
    if (!window.confirm(`Delete "${useCase.title}"? This cannot be undone.`)) return
    setDeletingId(useCase.id)
    setError(null)
    // select() returns the deleted row, so "nothing was deleted" is detected.
    const { error } = await supabase.from('use_cases').delete().eq('id', useCase.id).select('id').single()
    if (error) setError(`Could not delete: ${error.message}`)
    else setUseCases((current) => current.filter((item) => item.id !== useCase.id))
    setDeletingId(null)
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">My use cases</h1>
          <p className="mt-1 text-slate-600">
            {profile.full_name ?? session.user.email} · {profile.departments?.name ?? 'No department'}
          </p>
        </div>
        <Link to="/use-cases/new" className="rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700">
          New use case
        </Link>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-red-700">
          {error}
        </p>
      )}

      {!useCases && !error && <Loading />}

      {useCases?.length === 0 && <p className="mt-6 text-slate-600">You have not logged any use cases yet.</p>}

      {useCases?.length > 0 && (
        <ul className="mt-6 space-y-3">
          {useCases.map((useCase) => (
            <li key={useCase.id} className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h2 className="min-w-0 break-words font-semibold">{useCase.title}</h2>
                <StatusBadge status={useCase.status} />
              </div>
              <p className="mt-1 text-sm text-slate-600">
                {useCase.ai_tool ?? 'No AI tool'} ·{' '}
                {useCase.hours_saved_per_week == null ? 'Hours not set' : `${useCase.hours_saved_per_week} hours saved per week`}
              </p>
              {useCase.manager_comment && (
                <p className="mt-2 break-words rounded-md bg-slate-50 p-2 text-sm">
                  <span className="font-medium">Manager comment:</span> {useCase.manager_comment}
                </p>
              )}
              <div className="mt-3 flex gap-4 text-sm font-medium">
                <Link to={`/use-cases/${useCase.id}/edit`} className="text-indigo-700 hover:underline">
                  Edit
                </Link>
                <button
                  type="button"
                  disabled={deletingId === useCase.id}
                  onClick={() => handleDelete(useCase)}
                  className="text-red-700 hover:underline disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export default MyUseCasesPage
