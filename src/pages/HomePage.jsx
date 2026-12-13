import { useAuth } from '../lib/auth.js'

function HomePage() {
  const { profile } = useAuth()

  return (
    <>
      <h1 className="text-2xl font-semibold">Welcome{profile.full_name && `, ${profile.full_name}`}</h1>
      <p className="mt-2 text-slate-600">
        {profile.departments?.name ?? 'No department'} · {profile.role}
      </p>
    </>
  )
}

export default HomePage
