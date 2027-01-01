import { useEffect, useState } from 'react'
import { api, type User } from './api'
import AuthScreen from './AuthScreen'
import Chat from './Chat'
import Reminders from './Reminders'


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
    <>
      <Chat user={user} onLogout={logout} />
      <Reminders />
    </>
  )
}