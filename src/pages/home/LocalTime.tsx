import { useEffect, useState } from "react"

const TIME_ZONE = "America/Denver"

function now() {
  return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: TIME_ZONE }).format(
    new Date(),
  )
}

/** The current time where Garrett lives (Mountain Time), refreshed every 15 seconds. */
export default function LocalTime() {
  const [time, setTime] = useState(now)
  useEffect(() => {
    const id = window.setInterval(() => setTime(now()), 15_000)
    return () => window.clearInterval(id)
  }, [])
  return (
    <span className="tabular-nums">
      {time}{" "}
      <abbr title="Mountain Time" className="no-underline">
        MT
      </abbr>
    </span>
  )
}
