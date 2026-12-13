import { useEffect, useState } from 'react'
import Loading from '../components/Loading.jsx'
import ReviewCard from '../components/ReviewCard.jsx'
import { inputClass } from '../lib/styles.js'
import { supabase } from '../lib/supabaseClient.js'
import { STATUSES } from '../lib/useCases.js'

// Manager review: every use case, filtered in the browser.
function ManagerPage() {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [status, setStatus] = useState('')
  const [departmentId, setDepartmentId] = useState('')

  useEffect(() => {
    let cancelled = false
    Promise.all([
      supabase
        .from('use_cases')
        .select(
          'id, title, problem, ai_tool, department_id, hours_saved_per_week, status, manager_comment, author:profiles(full_name), departments(name)',
        )
        .order('created_at', { ascending: false }),
      supabase.from('departments').select('id, name').order('name'),
    ]).then(([useCases, departments]) => {
      if (cancelled) return
      const failed = useCases.error ?? departments.error
      if (failed) setError(`Could not load use cases: ${failed.message}`)
      else setData({ useCases: useCases.data, departments: departments.data })
    })
    return () => {
      cancelled = true
    }
  }, [])

  function handleSaved(id, values) {
    setData((current) => ({
      ...current,
      useCases: current.useCases.map((item) => (item.id === id ? { ...item, ...values } : item)),
    }))
  }

  const shown = data?.useCases.filter(
    (item) => (!status || item.status === status) && (!departmentId || item.department_id === departmentId),
  )

  return (
    <>
      <h1 className="text-2xl font-semibold">Review use cases</h1>

      {error && (
        <p role="alert" className="mt-4 text-red-700">
          {error}
        </p>
      )}

      {!data && !error && <Loading />}

      {data && (
        <>
          <div className="mt-4 flex flex-wrap items-end gap-4">
            <label className="block text-sm font-medium">
              Filter by status
              <select name="filter_status" value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass}>
                <option value="">All statuses</option>
                {STATUSES.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium">
              Filter by department
              <select name="filter_department" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} className={inputClass}>
                <option value="">All departments</option>
                {data.departments.map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.name}
                  </option>
                ))}
              </select>
            </label>
            <p className="pb-2 text-sm text-slate-600">
              Showing {shown.length} of {data.useCases.length}
            </p>
          </div>

          {shown.length === 0 ? (
            <p className="mt-6 text-slate-600">No use cases match.</p>
          ) : (
            <ul className="mt-6 space-y-3">
              {shown.map((useCase) => (
                <ReviewCard key={useCase.id} useCase={useCase} onSaved={handleSaved} />
              ))}
            </ul>
          )}
        </>
      )}
    </>
  )
}

export default ManagerPage
