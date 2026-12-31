import { useEffect, useState } from 'react'
import { api, type User } from './api'
import AuthScreen from './AuthScreen'
import VoiceMark from './VoiceMark'

export default function App() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(() => !!localStorage.getItem('token'))

  useEffect(() => {
    if (!localStorage.getItem('token')) return
    api<User>('/auth/me')
      .then(setUser)
      .catch(() => { })
      .finally(() => setLoading(false))
  }, [])

  function logout() {
    localStorage.removeItem('token')
    setUser(null)
  }

  if (loading) return <p className="grid min-h-dvh place-items-center text-muted">Loading…</p>
  if (!user) return <AuthScreen onLogin={setUser} />

  return (
    <main className="grid min-h-dvh place-content-center justify-items-center gap-4 p-6 text-center">
      <VoiceMark />
      <h1 className="text-3xl font-bold">Hello, {user.full_name}</h1>
      <p className="text-muted">Chat comes next.</p>
      <button className="btn" onClick={logout}>Log out</button>
    </main>
  )
}