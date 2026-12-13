import { useState } from 'react'
import { inputClass } from '../lib/styles.js'
import { supabase } from '../lib/supabaseClient.js'
import { STATUSES } from '../lib/useCases.js'
import StatusBadge from './StatusBadge.jsx'

// One use case with the manager's controls. Only status and manager_comment are
// sent; the database rejects other changes to another user's row.
function ReviewCard({ useCase, onSaved }) {
  const [status, setStatus] = useState(useCase.status)
  const [comment, setComment] = useState(useCase.manager_comment ?? '')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)

  const changed = status !== useCase.status || comment.trim() !== (useCase.manager_comment ?? '')

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setMessage(null)
    const values = { status, manager_comment: comment.trim() || null }
    const { error } = await supabase.from('use_cases').update(values).eq('id', useCase.id).select('id').single()
    setBusy(false)
    if (error) {
      setMessage({ error: true, text: `Could not save: ${error.message}` })
    } else {
      setComment(values.manager_comment ?? '')
      setMessage({ text: 'Saved.' })
      onSaved(useCase.id, values)
    }
  }

  return (
    <li className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="min-w-0 break-words font-semibold">{useCase.title}</h2>
        <StatusBadge status={useCase.status} />
      </div>
      <p className="mt-1 text-sm text-slate-600">
        {useCase.author?.full_name ?? 'Unknown author'} · {useCase.departments?.name ?? 'No department'} ·{' '}
        {useCase.ai_tool ?? 'No AI tool'} ·{' '}
        {useCase.hours_saved_per_week == null ? 'Hours not set' : `${useCase.hours_saved_per_week} hours saved per week`}
      </p>
      <p className="mt-2 whitespace-pre-line break-words text-sm">{useCase.problem}</p>

      <form onSubmit={handleSubmit} className="mt-3 grid gap-3 border-t border-slate-100 pt-3 sm:grid-cols-[10rem_1fr]">
        <label className="block text-sm font-medium">
          Status
          <select
            name="status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value)
              setMessage(null)
            }}
            className={inputClass}
          >
            {STATUSES.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          Manager comment
          <textarea
            name="manager_comment"
            rows={2}
            maxLength={500}
            value={comment}
            onChange={(event) => {
              setComment(event.target.value)
              setMessage(null)
            }}
            className={inputClass}
          />
        </label>
        <div className="flex items-center gap-3 sm:col-start-2">
          <button
            type="submit"
            disabled={busy || !changed}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {busy ? 'Saving…' : 'Save review'}
          </button>
          {message && (
            <span role={message.error ? 'alert' : 'status'} className={`text-sm ${message.error ? 'text-red-700' : 'text-green-700'}`}>
              {message.text}
            </span>
          )}
        </div>
      </form>
    </li>
  )
}

export default ReviewCard
