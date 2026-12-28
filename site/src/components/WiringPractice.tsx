import { useState } from 'react'
import type { KeyboardEvent } from 'react'

const TOP = [
  { id: 'gnd', label: 'GND', x: 92 },
  { id: 'b', label: 'B(−)', x: 184 },
  { id: 'a', label: 'A(+)', x: 276 },
  { id: '12v', label: '+12V', x: 368 },
]
const BOTTOM = [
  { id: 'b', label: 'RS_B', x: 138 },
  { id: 'gnd', label: 'GND', x: 230 },
  { id: 'a', label: 'RS_A', x: 322 },
]
const START = 'Tap a connector on the chlorinator, then its partner on the board.'

/** Practice the wiring before touching the real thing. */
export function WiringPractice() {
  const [picked, setPicked] = useState<string | null>(null)
  const [done, setDone] = useState<string[]>([])
  const [note, setNote] = useState<{ text: string; tone: 'plain' | 'good' | 'warn' }>({ text: START, tone: 'plain' })

  function pickTop(id: string) {
    if (done.includes(id)) return
    if (id === '12v') {
      setPicked(null)
      setNote({ text: 'Leave this one empty. 12 volts on the wrong pin can break the board.', tone: 'warn' })
      return
    }
    setPicked(id)
    setNote({ text: `Good. Now find the partner of ${TOP.find((t) => t.id === id)?.label} on the board.`, tone: 'plain' })
  }

  function pickBottom(id: string) {
    if (done.includes(id)) return
    if (!picked) {
      setNote({ text: 'Start with a connector on the chlorinator, at the top.', tone: 'plain' })
      return
    }
    if (picked !== id) {
      setNote({ text: 'Not that one. Match the letters: A goes to A, B goes to B, GND goes to GND.', tone: 'warn' })
      return
    }
    const next = [...done, id]
    setDone(next)
    setPicked(null)
    setNote(
      next.length === 3
        ? { text: 'All three wires are right, and +12V is empty. You are ready for the real one.', tone: 'good' }
        : { text: `Correct. ${3 - next.length} to go.`, tone: 'good' },
    )
  }

  function reset() {
    setDone([])
    setPicked(null)
    setNote({ text: START, tone: 'plain' })
  }

  return (
    <div className="card wiring">
      <svg viewBox="0 0 460 340" role="group" aria-label="Wiring practice">
        <rect x="24" y="10" width="412" height="104" rx="14" className="s-box" />
        <text x="40" y="34" className="who">Chlorinator, MODBUS B</text>
        <rect x="24" y="226" width="412" height="104" rx="14" className="s-board" />
        <text x="40" y="318" className="who">Small board, T-CAN485</text>

        {TOP.slice(0, 3).map((t) => {
          const to = BOTTOM.find((b) => b.id === t.id)!
          return <path key={t.id} className="wire" data-id={t.id} data-on={done.includes(t.id)} pathLength={1} d={`M${t.x} 100V126C${t.x} 178 ${to.x} 162 ${to.x} 214V240`} />
        })}

        {TOP.map((t) => (
          <Terminal key={t.id} x={t.x} y={86} label={t.label} labelY={60} name={`Chlorinator ${t.label}`} active={picked === t.id} done={done.includes(t.id)} off={t.id === '12v'} onPick={() => pickTop(t.id)} />
        ))}
        {BOTTOM.map((b) => (
          <Terminal key={b.id} x={b.x} y={254} label={b.label} labelY={290} name={`Board ${b.label}`} active={false} done={done.includes(b.id)} onPick={() => pickBottom(b.id)} />
        ))}
      </svg>
      <div className="wiring-foot">
        <p className="answer" data-tone={note.tone} aria-live="polite">{note.text}</p>
        <button type="button" className="btn" onClick={reset} disabled={!done.length && !picked}>Reset</button>
      </div>
    </div>
  )
}

function Terminal(props: { x: number; y: number; label: string; labelY: number; name: string; active: boolean; done: boolean; off?: boolean; onPick: () => void }) {
  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      props.onPick()
    }
  }
  return (
    <g role="button" tabIndex={0} aria-label={props.name} aria-pressed={props.active || props.done} className="terminal" data-active={props.active} data-done={props.done} data-off={props.off} onClick={props.onPick} onKeyDown={onKeyDown}>
      <rect x={props.x - 40} y={Math.min(props.y, props.labelY) - 20} width="80" height="64" className="hit" />
      <circle cx={props.x} cy={props.y} r="17" />
      <path d={`M${props.x - 6} ${props.y + 6}l12-12`} />
      <text x={props.x} y={props.labelY}>{props.label}</text>
    </g>
  )
}
