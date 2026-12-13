import { useEffect, useState } from 'react'
import Loading from '../components/Loading.jsx'
import StatCard from '../components/StatCard.jsx'
import { countByStatus, hoursByDepartment, toolUsage, totalHours } from '../lib/stats.js'
import { supabase } from '../lib/supabaseClient.js'

function ValueTable({ label, valueLabel, items }) {
  if (items.length === 0) return <p className="text-sm text-slate-600">Nothing to show yet.</p>

  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b border-slate-200 text-left text-slate-500">
          <th className="py-1 font-medium">{label}</th>
          <th className="py-1 text-right font-medium">{valueLabel}</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr key={item.name} className="border-b border-slate-100 last:border-0">
            <td className="py-1.5">{item.name}</td>
            <td className="py-1.5 text-right tabular-nums">{item.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

// RLS returns every use case to a manager; all numbers come from this one load.
function DashboardPage() {
  const [rows, setRows] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    supabase
      .from('use_cases')
      .select('status, ai_tool, hours_saved_per_week, departments(name)')
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) setError(`Could not load the dashboard: ${error.message}`)
        else setRows(data)
      })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <>
      <h1 className="text-2xl font-semibold">Dashboard</h1>

      {error && (
        <p role="alert" className="mt-4 text-red-700">
          {error}
        </p>
      )}

      {!rows && !error && <Loading />}

      {rows && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <StatCard title="Total hours saved per week" note="Use cases with status In use">
            <p className="text-4xl font-semibold tabular-nums">{totalHours(rows)}</p>
          </StatCard>
          <StatCard title="Use cases per status" note={`All ${rows.length} use cases`}>
            <ValueTable label="Status" valueLabel="Use cases" items={countByStatus(rows)} />
          </StatCard>
          <StatCard title="Hours saved per week by department" note="Use cases with status In use">
            <ValueTable label="Department" valueLabel="Hours" items={hoursByDepartment(rows)} />
          </StatCard>
          <StatCard title="Most used AI tools" note="All use cases except Rejected">
            <ValueTable label="AI tool" valueLabel="Use cases" items={toolUsage(rows)} />
          </StatCard>
        </div>
      )}
    </>
  )
}

export default DashboardPage
