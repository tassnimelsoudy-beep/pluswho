
import { useState } from 'react'
import { supabase } from '../lib/supabase'

type RSVPProps = {
  eventId: string
}

type RSVPStatus = 'going' | 'maybe' | 'not_going'

function RSVP({ eventId }: RSVPProps) {
  const [name, setName] = useState('')
  const [status, setStatus] = useState<RSVPStatus | ''>('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [message, setMessage] = useState('')

  async function submitRSVP() {
    if (!name.trim() || !status || loading) return

    setLoading(true)
    setMessage('')

    try {
      const storageKey = `pluswho-guest-${eventId}`

      let guestToken = localStorage.getItem(storageKey)

      if (!guestToken) {
        guestToken = crypto.randomUUID()
        localStorage.setItem(storageKey, guestToken)
      }

      const { error } = await supabase.rpc('submit_rsvp', {
        p_event_id: eventId,
        p_guest_name: name.trim(),
        p_status: status,
        p_guest_token: guestToken,
      })

      if (error) {
        setMessage(error.message)
      } else {
        setSubmitted(true)
      }
    } catch {
      setMessage('Unable to submit your RSVP. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <section className="rsvp-success">
        <h2>It's official, {name.trim()}! ✳</h2>
        <p>Your response has been recorded.</p>

        <button onClick={() => setSubmitted(false)}>
          Change my response
        </button>
      </section>
    )
  }

  return (
    <section className="rsvp-section">
      <h2>So... are you coming?</h2>
      <p>Good company makes everything better.</p>

      <form onSubmit={(e) => {
        e.preventDefault()
        void submitRSVP()
      }}>
        <input
          type="text"
          placeholder="Your name"
          aria-label="Your name"
          value={name}
          maxLength={100}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <div className="rsvp-options">
          <button
            type="button"
            aria-pressed={status === 'going'}
            className={status === 'going' ? 'selected' : ''}
            onClick={() => setStatus('going')}
          >
            🎉 Count me in!
          </button>

          <button
            type="button"
            aria-pressed={status === 'maybe'}
            className={status === 'maybe' ? 'selected' : ''}
            onClick={() => setStatus('maybe')}
          >
            👀 It's a maybe...
          </button>

          <button
            type="button"
            aria-pressed={status === 'not_going'}
            className={status === 'not_going' ? 'selected' : ''}
            onClick={() => setStatus('not_going')}
          >
            🥲 Can't make it
          </button>
        </div>

        <button
          className="rsvp-submit"
          type="submit"
          disabled={!name.trim() || !status || loading}
        >
          {loading ? 'Sending...' : 'Send my RSVP'}
        </button>
      </form>

      {message && <p role="alert">{message}</p>}
    </section>
  )
}

export default RSVP
