import GuestList from './GuestList'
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
  const [editingEventId, setEditingEventId] =
  useState<string | null>(null)
  const [selectedEventId, setSelectedEventId] =
  useState<string | null>(null)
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

async function copyInvitationLink(eventId: string) {
  const link = `${window.location.origin}/event/${eventId}`

  try {
    await navigator.clipboard.writeText(link)
    setMessage('Invitation link copied! Share it with your guests.')
  } catch {
    setMessage('Unable to copy the invitation link.')
  }
}

async function deleteEvent(event: Event) {
  const confirmed = window.confirm(
    `Are you sure you want to delete "${event.title}"? All associated RSVPs will also be deleted.`
  )

  if (!confirmed) return

  setLoading(true)
  setMessage('')

  const { data, error } = await supabase
    .from('events')
    .delete()
    .eq('id', event.id)
    .eq('host_id', userId)
    .select('id')
    .single()

  if (error || !data) {
    setMessage(error?.message ?? 'Unable to delete event.')
  } else {
    setEvents(previous =>
      previous.filter(item => item.id !== event.id)
    )

    if (selectedEventId === event.id) {
      setSelectedEventId(null)
    }

    if (editingEventId === event.id) {
      resetForm()
    }

    setMessage('Event deleted successfully.')
  }

  setLoading(false)
}

function resetForm() {
  setTitle('')
  setDescription('')
  setLocation('')
  setEventDate('')
  setEditingEventId(null)
  setShowCreateForm(false)
}

function editEvent(event: Event) {
  setEditingEventId(event.id)
  setTitle(event.title)
  setDescription(event.description ?? '')
  setLocation(event.location ?? '')

  const date = new Date(event.event_date)
  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  )

  setEventDate(localDate.toISOString().slice(0, 16))
  setShowCreateForm(true)
  setMessage('')
}

  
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

  const eventDetails = {
    host_id: userId,
    title: title.trim(),
    description: description.trim(),
    location: location.trim(),
    event_date: date.toISOString(),
  }

  const query = editingEventId
    ? supabase
        .from('events')
        .update(eventDetails)
        .eq('id', editingEventId)
        .eq('host_id', userId)
    : supabase
        .from('events')
        .insert(eventDetails)

  const { data, error } = await query
    .select('id, title, description, location, event_date')
    .single()

  if (error) {
    setMessage(error.message)
  } else if (data) {
    setEvents(previous =>
      [...previous.filter(event => event.id !== data.id), data]
        .sort(
          (a, b) =>
            new Date(a.event_date).getTime() -
            new Date(b.event_date).getTime()
        )
    )

    setMessage(
      editingEventId
        ? 'Event updated successfully!'
        : 'Event created successfully!'
    )

    resetForm()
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
    setMessage('')

    if (showCreateForm) {
      resetForm()
    } else {
      setShowCreateForm(true)
    }
  }}
>
  {showCreateForm ? 'Cancel' : '+ Create an event'}
</button>
      </section>

      {showCreateForm && (
        <section>
          <h2>
  {editingEventId ? 'Edit your event' : 'Create a new event'}
</h2>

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
              {loading
  ? 'Saving...'
  : editingEventId
    ? 'Save changes'
    : 'Create event'}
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
              <a
  href={`/event/${event.id}`}
  target="_blank"
  rel="noopener noreferrer"
>
  View invitation ↗
</a>

<button
  className="copy-link-button"
  onClick={() => copyInvitationLink(event.id)}
>
  🔗 Copy invitation link
</button>

<button
  className="guest-list-button"
  onClick={() =>
    setSelectedEventId(
      selectedEventId === event.id ? null : event.id
    )
  }
>
  {selectedEventId === event.id
    ? 'Hide guest list'
    : 'View guest list'}
</button>

{selectedEventId === event.id && (
  <GuestList key={event.id} eventId={event.id} />
)}
<button
  className="edit-event-button"
  disabled={loading || fetching}
  onClick={() => editEvent(event)}
>
  ✏️ Edit event
</button>
<button
  className="delete-event-button"
  disabled={loading || fetching}
  onClick={() => deleteEvent(event)}
>
  🗑️ Delete event
</button>
            </article>
          ))
        )}
      </section>
    </main>
  )
}

export default Dashboard
