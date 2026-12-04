import Attendance from './Attendance'
import RSVP from './RSVP'
import Countdown from './Countdown'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

type InvitationProps = {
  eventId: string
}

type EventDetails = {
  id: string
  title: string
  description: string | null
  location: string | null
  event_date: string
}

function Invitation({ eventId }: InvitationProps) {
  const [event, setEvent] = useState<EventDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function fetchEvent() {
      const { data, error } = await supabase
        .rpc('get_public_event', {
          event_uuid: eventId,
        })
        .maybeSingle()

      if (!active) return

      if (error) {
        setError('Unable to load this invitation.')
      } else if (!data) {
        setError('This event could not be found.')
      } else {
        setEvent(data as EventDetails)
      }

      setLoading(false)
    }

    fetchEvent()

    return () => {
      active = false
    }
  }, [eventId])

  if (loading) {
    return <main>Loading your invitation...</main>
  }

  if (error || !event) {
    return (
      <main>
        <h1>Oops!</h1>
        <p>{error || 'Event not found.'}</p>
        <a href="/">Back to PlusWho</a>
      </main>
    )
  }

  return (
    <main className="invitation">
      <p>pluswho?</p>
      <p>✳ YOU'RE INVITED ✳</p>

      <h1>{event.title}</h1>
      <p>{event.description}</p>
      <Countdown eventDate={event.event_date} />

      <hr />

      <h2>When?</h2>
      <p>
        {new Date(event.event_date).toLocaleString()}
      </p>

      <h2>Where?</h2>
      <p>{event.location || 'Location TBD'}</p>

      <hr />
      <Attendance eventId={event.id} />
<RSVP eventId={event.id} />
      <p>Good plans. Better company.</p>
    </main>
  )
}

export default Invitation
