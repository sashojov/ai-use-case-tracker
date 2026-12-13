const colors = {
  Idea: 'bg-slate-100 text-slate-700',
  Testing: 'bg-amber-100 text-amber-800',
  'In use': 'bg-green-100 text-green-800',
  Rejected: 'bg-red-100 text-red-800',
}

function StatusBadge({ status }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-sm font-medium ${colors[status] ?? colors.Idea}`}>
      {status}
    </span>
  )
}

export default StatusBadge
