import { useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'

const PARTS = {
  none: 'Tap the parts inside the box until you find it.',
  transformer: 'That is the transformer. Leave it alone.',
  power: 'Careful: the 230 V power comes in here. Never touch this board.',
  a: 'Very close! This is MODBUS A. It looks the same, but it is the wrong one.',
  b: 'Found it. This is MODBUS B, at the lower left under the black block.',
} as const
type Part = keyof typeof PARTS

export function FindModbus() {
  const [part, setPart] = useState<Part>('none')

  return (
    <div className="card finder" data-part={part}>
      <svg viewBox="0 0 460 330" role="group" aria-label="The open box">
        <rect x="80" y="8" width="300" height="314" rx="30" className="s-box" />
        <rect x="96" y="24" width="268" height="282" rx="20" className="s-paper" />

        <Hot id="transformer" name="Large round part" part={part} pick={setPart}>
          <circle cx="230" cy="106" r="66" />
          <circle cx="230" cy="106" r="24" className="hole" />
          <circle cx="230" cy="106" r="6" className="dot" />
        </Hot>

        <rect x="112" y="196" width="146" height="94" rx="7" className="s-box" />
        <rect x="124" y="206" width="104" height="36" rx="4" className="s-dark" />
        <Hot id="a" name="Left green connector" part={part} pick={setPart}>
          <rect x="122" y="252" width="58" height="26" rx="4" />
          {[133, 145, 157, 169].map((x) => <circle key={x} cx={x} cy="265" r="3.5" className="dot" />)}
        </Hot>
        <Hot id="b" name="Right green connector" part={part} pick={setPart}>
          <rect x="190" y="252" width="58" height="26" rx="4" />
          {[201, 213, 225, 237].map((x) => <circle key={x} cx={x} cy="265" r="3.5" className="dot" />)}
        </Hot>

        <Hot id="power" name="Board on the right" part={part} pick={setPart}>
          <rect x="280" y="188" width="70" height="104" rx="7" />
          <rect x="290" y="200" width="24" height="18" rx="3" className="hole" />
          <rect x="290" y="228" width="50" height="20" rx="3" className="hole" />
          <circle cx="324" cy="270" r="10" className="hole" />
        </Hot>
      </svg>
      <p className="answer" data-tone={part === 'b' ? 'good' : part === 'power' ? 'warn' : 'plain'} aria-live="polite">
        {PARTS[part]}
      </p>
    </div>
  )
}

function Hot(props: { id: Part; name: string; part: Part; pick: (p: Part) => void; children: ReactNode }) {
  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      props.pick(props.id)
    }
  }
  return (
    <g role="button" tabIndex={0} aria-label={props.name} aria-pressed={props.part === props.id} className="hot" data-id={props.id} onClick={() => props.pick(props.id)} onKeyDown={onKeyDown}>
      {props.children}
    </g>
  )
}
