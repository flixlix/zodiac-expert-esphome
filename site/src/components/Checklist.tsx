import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'

import { track } from '../track'

export function Checklist({ id, items }: { id: string; items: ReactNode[] }) {
  const [checked, setChecked] = useState<number[]>([])

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(id) ?? '[]')
      if (Array.isArray(saved)) setChecked(saved.filter((n) => typeof n === 'number'))
    } catch {
      // Storage can be blocked. The list still works, it just forgets.
    }
  }, [id])

  function toggle(i: number) {
    const next = checked.includes(i) ? checked.filter((n) => n !== i) : [...checked, i]
    setChecked(next)
    if (next.length > checked.length) track('Tick item', { list: id, item: String(i + 1), done: `${next.length} of ${items.length}` })
    try {
      localStorage.setItem(id, JSON.stringify(next))
    } catch {
      // See above.
    }
  }

  return (
    <ul className="checklist">
      {items.map((item, i) => (
        <li key={i}>
          <label>
            <input type="checkbox" checked={checked.includes(i)} onChange={() => toggle(i)} />
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10.500l3.5 3.500L15 6.5" pathLength={1} /></svg>
            <span>{item}</span>
          </label>
        </li>
      ))}
    </ul>
  )
}
