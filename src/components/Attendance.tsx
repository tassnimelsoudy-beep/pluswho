
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

type AttendanceProps = {
  eventId: string
}

type Counts = {
  going: number
  maybe: number
  not_going: number
}

function Attendance({ eventId }: AttendanceProps) {
  const [counts, setCounts] = useState<Counts | null>(null)
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function fetchCounts() {
      const { data, error } = await supabase
        .rpc('get_rsvp_counts', {
          p_event_id: eventId,
        })
        .single()

      if (!active) return

      if (error) {
        setError('Unable to load attendance.')
      } else {
        setCounts(data as Counts)
        setError('')
      }
    }

    void fetchCounts()

    const channel = supabase
      .channel(`event:${eventId}`, {
        config: { private: false },
      })
      .on('broadcast', { event: 'rsvp_updated' }, () => {
        void fetchCounts()
      })
      .subscribe((status) => {
        if (!active) return

        setConnected(status === 'SUBSCRIBED')

        if (status === 'SUBSCRIBED') {
          void fetchCounts()
        }
      })

    const fallback = setInterval(fetchCounts, 30000)

    return () => {
      active = false
      clearInterval(fallback)
      void supabase.removeChannel(channel)
    }
  }, [eventId])

  return (
    <section className="attendance">
      <h2>Who's coming?</h2>

      <div className="attendance-grid">
        <div className="attendance-card going">
          <span>🎉</span>
          <strong>{counts?.going ?? '—'}</strong>
          <span>Going</span>
        </div>

        <div className="attendance-card maybe">
          <span>👀</span>
          <strong>{counts?.maybe ?? '—'}</strong>
          <span>Maybe</span>
        </div>

        <div className="attendance-card not-going">
          <span>🥲</span>
          <strong>{counts?.not_going ?? '—'}</strong>
          <span>Can't make it</span>
        </div>
      </div>

      <p className="live-indicator">
        <span className={`live-dot ${connected ? 'online' : ''}`} />
        {connected
          ? 'Live attendance updates'
          : 'Periodic attendance updates'}
      </p>

      {error && <p role="alert">{error}</p>}
    </section>
  )
}

export default Attendance
