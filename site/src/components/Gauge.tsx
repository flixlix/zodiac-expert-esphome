import { useEffect, useState } from 'react'

const STOPS = [
  { id: 'start', label: 'Start' },
  { id: 'safety', label: 'Read this first' },
  { id: 'parts', label: 'What you need' },
  { id: 'prepare', label: 'Prepare the board', step: 1 },
  { id: 'open', label: 'Open the box', step: 2 },
  { id: 'find', label: 'Find MODBUS B', step: 3 },
  { id: 'connect', label: 'Connect three wires', step: 4 },
  { id: 'check', label: 'Close and check', step: 5 },
  { id: 'help', label: 'It does not work?' },
  { id: 'know', label: 'Good to know' },
  { id: 'more', label: 'For the curious' },
]

/** Table of contents, drawn like the depth marks on a pool wall. */
export function Gauge() {
  const [active, setActive] = useState(0)

  useEffect(() => {
    let frame = 0
    function measure() {
      frame = 0
      const line = window.innerHeight * 0.35
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4
      let current = 0
      STOPS.forEach((s, i) => {
        const el = document.getElementById(s.id)
        if (el && el.getBoundingClientRect().top <= line) current = i
      })
      setActive(atEnd ? STOPS.length - 1 : current)
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <nav className="gauge" aria-label="On this page">
      <div className="gauge-bar" aria-hidden="true">
        <i style={{ transform: `scaleY(${(active + 0.5) / STOPS.length})` }} />
      </div>
      <ol>
        {STOPS.map((s, i) => (
          <li key={s.id} data-past={i <= active}>
            <a href={`#${s.id}`} aria-current={i === active ? 'location' : undefined}>
              {s.step && <b>{s.step}</b>}
              {s.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
