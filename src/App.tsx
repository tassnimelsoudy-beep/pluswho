import Invitation from './components/Invitation'
import Dashboard from './components/Dashboard'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'
import './App.css'

function App() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [session, setSession] = useState<Session | null>(null)

  useEffect(() => {
    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session)
      })

    return () => subscription.unsubscribe()
  }, [])

  async function handleAuth(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    if (isSignUp) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      })

      if (error) {
        setMessage(error.message)
      } else if (!data.session) {
        setMessage('Check your email to confirm your account!')
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        setMessage(error.message)
      }
    }

    setLoading(false)
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut()
    setMessage(error ? error.message : '')
  }

const path = window.location.pathname

if (path.startsWith('/event/')) {
  const eventId = path.split('/')[2]

  return <Invitation eventId={eventId} />
}

if (session) {
  return (
    <Dashboard
      key={session.user.id}
      email={session.user.email ?? 'Host'}
      userId={session.user.id}
      onLogout={handleLogout}
    />
  )
}



  return (
    <main>
      <h1>pluswho?</h1>
      <p>Good plans. Better company.</p>

      <h2>{isSignUp ? 'Create an account' : 'Welcome back!'}</h2>

      <form onSubmit={handleAuth}>
        <input
          type="email"
          aria-label="Email address"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          aria-label="Password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Please wait...' : isSignUp ? 'Sign up' : 'Log in'}
        </button>
      </form>

      {message && <p>{message}</p>}

      <button onClick={() => {
        setIsSignUp(!isSignUp)
        setMessage('')
      }}>
        {isSignUp
          ? 'Already have an account? Log in'
          : "Don't have an account? Sign up"}
      </button>
    </main>
  )
}

export default App
