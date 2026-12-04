
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

type GuestListProps = {
  eventId: string
}

type Guest = {
  id: string
  guest_name: string
  status: 'going' | 'maybe' | 'not_going'
  created_at: string
}

function GuestList({ eventId }: GuestListProps) {
  const [guests, setGuests] = useState<Guest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function fetchGuests() {
      const { data, error } = await supabase
        .from('rsvps')
        .select('id, guest_name, status, created_at')
        .eq('event_id', eventId)
        .order('created_at', { ascending: false })

      if (!active) return

      if (error) {
        setError('Unable to load guest list.')
      } else {
        setGuests((data ?? []) as Guest[])
        setError('')
      }

      setLoading(false)
    }

    void fetchGuests()

    const channel = supabase
      .channel(`event:${eventId}`, {
        config: { private: false },
      })
      .on('broadcast', { event: 'rsvp_updated' }, () => {
        void fetchGuests()
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          void fetchGuests()
        }
      })

    const fallback = setInterval(fetchGuests, 30000)

    return () => {
      active = false
      clearInterval(fallback)
      void supabase.removeChannel(channel)
    }
  }, [eventId])

  const labels = {
    going: 'Going',
    maybe: 'Maybe',
    not_going: "Can't make it",
  }

  if (loading) return <p>Loading guests...</p>
  if (error) return <p role="alert">{error}</p>

  return (
    <div className="guest-list">
      <h3>Guest list ({guests.length})</h3>
      <p>🔒 Only visible to you</p>

      <div className="guest-summary">
        <span>
          🎉 {guests.filter(g => g.status === 'going').length} Going
        </span>
        <span>
          👀 {guests.filter(g => g.status === 'maybe').length} Maybe
        </span>
        <span>
          🥲 {guests.filter(g => g.status === 'not_going').length} Declined
        </span>
      </div>

      {guests.length === 0 ? (
        <p>No RSVPs yet. Share your invitation!</p>
      ) : (
        guests.map((guest) => (
          <div className="guest-row" key={guest.id}>
            <span>{guest.guest_name}</span>

            <span className={`guest-status ${guest.status}`}>
              {labels[guest.status]}
            </span>
          </div>
        ))
      )}
    </div>
  )
}

export default GuestList
