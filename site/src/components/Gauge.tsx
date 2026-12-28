import { useEffect, useState } from 'react'

export type Stop = { id: string; label: string; step?: number }

/** Table of contents, drawn like the depth marks on a pool wall. */
export function Gauge({ stops }: { stops: Stop[] }) {
  const [active, setActive] = useState(0)

  useEffect(() => {
    let frame = 0
    function measure() {
      frame = 0
      const line = window.innerHeight * 0.35
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4
      let current = 0
      stops.forEach((s, i) => {
        const el = document.getElementById(s.id)
        if (el && el.getBoundingClientRect().top <= line) current = i
      })
      setActive(atEnd ? stops.length - 1 : current)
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
  }, [stops])

  return (
    <nav className="gauge" aria-label="On this page">
      <div className="gauge-bar" aria-hidden="true">
        <i style={{ transform: `scaleY(${(active + 0.5) / stops.length})` }} />
      </div>
      <ol>
        {stops.map((s, i) => (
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
