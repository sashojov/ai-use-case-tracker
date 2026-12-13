function StatCard({ title, note, children }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="font-semibold">{title}</h2>
      <p className="text-sm text-slate-500">{note}</p>
      <div className="mt-3">{children}</div>
    </section>
  )
}

export default StatCard
