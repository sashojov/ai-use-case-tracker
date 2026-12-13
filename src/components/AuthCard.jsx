function AuthCard({ title, children }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8 text-slate-900">
      <div className="w-full max-w-sm rounded-lg border border-slate-200 bg-white p-6">
        <p className="text-sm text-slate-500">AI Use Case Tracker</p>
        <h1 className="mb-6 text-2xl font-semibold">{title}</h1>
        {children}
      </div>
    </main>
  )
}

export default AuthCard
