
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

type DashboardProps = {
  email: string
  userId: string
  onLogout: () => Promise<void>
}

type Event = {
  id: string
  title: string
  description: string | null
  location: string | null
  event_date: string
}

function Dashboard({ email, userId, onLogout }: DashboardProps) {
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [events, setEvents] = useState<Event[]>([])

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('')
  const [eventDate, setEventDate] = useState('')

  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true

    async function fetchEvents() {
      const { data, error } = await supabase
        .from('events')
        .select('id, title, description, location, event_date')
        .eq('host_id', userId)
        .order('event_date', { ascending: true })

      if (!active) return

      if (error) {
        setMessage(error.message)
      } else {
        setEvents(data ?? [])
      }

      setFetching(false)
    }

    fetchEvents()

    return () => {
      active = false
    }
  }, [userId])

  async function createEvent() {
    setMessage('')

    if (!title.trim() || !eventDate) {
      setMessage('Please enter an event title and date.')
      return
    }

    const date = new Date(eventDate)

    if (!Number.isFinite(date.getTime()) || date <= new Date()) {
      setMessage('Please choose a future date and time.')
      return
    }

    setLoading(true)

    const { data, error } = await supabase
      .from('events')
      .insert({
        host_id: userId,
        title: title.trim(),
        description: description.trim(),
        location: location.trim(),
        event_date: date.toISOString(),
      })
      .select('id, title, description, location, event_date')
      .single()

    if (error) {
      setMessage(error.message)
    } else if (data) {
      setEvents((previous) =>
        [...previous, data].sort(
          (a, b) =>
            new Date(a.event_date).getTime() -
            new Date(b.event_date).getTime()
        )
      )

      setTitle('')
      setDescription('')
      setLocation('')
      setEventDate('')
      setShowCreateForm(false)
      setMessage('Event created successfully!')
    }

    setLoading(false)
  }

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <h1>pluswho?</h1>
        <button onClick={onLogout}>Log out</button>
      </header>

      <section>
        <h2>Hey, {email.split('@')[0]}!</h2>
        <p>Good plans start here.</p>

        <button
          disabled={loading}
          onClick={() => {
            setShowCreateForm(!showCreateForm)
            setMessage('')
          }}
        >
          {showCreateForm ? 'Cancel' : '+ Create an event'}
        </button>
      </section>

      {showCreateForm && (
        <section>
          <h2>Create a new event</h2>

          <form onSubmit={(e) => {
            e.preventDefault()
            void createEvent()
          }}>
            <input
              type="text"
              placeholder="Event title"
              aria-label="Event title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <textarea
              placeholder="Tell your guests about the event..."
              aria-label="Event description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <input
              type="text"
              placeholder="Location"
              aria-label="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />

            <input
              type="datetime-local"
              aria-label="Event date and time"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              required
            />

            <button type="submit" disabled={loading || fetching}>
              {loading ? 'Creating...' : 'Create event'}
            </button>
          </form>
        </section>
      )}

      {message && <p role="status">{message}</p>}

      <section>
        <h2>My events ({events.length})</h2>

        {fetching ? (
          <p>Loading events...</p>
        ) : events.length === 0 ? (
          <p>No events yet. Let's plan something!</p>
        ) : (
          events.map((event) => (
            <article className="event-card" key={event.id}>
              <h3>{event.title}</h3>
              <p>{event.description}</p>
              <p>📍 {event.location || 'Location TBD'}</p>
              <p>📅 {new Date(event.event_date).toLocaleString()}</p>
            </article>
          ))
        )}
      </section>
    </main>
  )
}

export default Dashboard
