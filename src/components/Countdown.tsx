
import { useEffect, useState } from 'react'

type CountdownProps = {
  eventDate: string
}

function Countdown({ eventDate }: CountdownProps) {
  function calculateTimeLeft() {
    const difference =
      new Date(eventDate).getTime() - Date.now()

    const remaining = Math.max(0, difference)

    return {
      days: Math.floor(remaining / (1000 * 60 * 60 * 24)),
      hours: Math.floor((remaining / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((remaining / (1000 * 60)) % 60),
      seconds: Math.floor((remaining / 1000) % 60),
    }
  }

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft)

  useEffect(() => {
    const timer = setInterval(() => {
      const remaining = Math.max(
        0,
        new Date(eventDate).getTime() - Date.now()
      )

      setTimeLeft({
        days: Math.floor(remaining / 86400000),
        hours: Math.floor((remaining / 3600000) % 24),
        minutes: Math.floor((remaining / 60000) % 60),
        seconds: Math.floor((remaining / 1000) % 60),
      })

      if (remaining === 0) clearInterval(timer)
    }, 1000)

    return () => clearInterval(timer)
  }, [eventDate])

  const eventStarted = Object.values(timeLeft).every(
    (value) => value === 0
  )

  if (eventStarted) {
    return <h2>It's time! 🎉</h2>
  }

  return (
    <div className="countdown">
      {Object.entries(timeLeft).map(([label, value]) => (
        <div className="countdown-unit" key={label}>
          <span className="countdown-number">
            {String(value).padStart(2, '0')}
          </span>
          <span className="countdown-label">{label}</span>
        </div>
      ))}
    </div>
  )
}

export default Countdown
