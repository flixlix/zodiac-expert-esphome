import { useState } from 'react'
import type { KeyboardEvent } from 'react'

import { track } from '../track'

const STEPS = [
  { title: 'Switch off the power', text: 'Use the breaker of the chlorinator. The screen must go dark. If it stays on, stop here.' },
  { title: 'Lift off the front cover', text: 'Press the clips at the top open with a flat screwdriver.' },
  { title: 'Take out the 8 screws', text: 'Use a 3 mm Allen key. Keep the screws together.' },
  { title: 'Open the lid', text: 'Open it carefully to the left side, and remember that the screen is still attached by the wires.' },
]

const SCREWS = [
  [150, 34], [66, 62], [66, 150], [66, 238], [234, 62], [234, 150], [234, 238], [150, 266],
] as const

/** One drawing that moves through the four steps. */
export function OpenBox() {
  const [step, setStep] = useState(0)
  const [off, setOff] = useState(false)
  const power = step === 0 && !off

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (step === 0) setOff(!off)
    }
  }

  function next() {
    setStep(step + 1)
    track('Open the box', { step: `${step + 2}. ${STEPS[step + 1].title}` })
  }

  function startAgain() {
    setStep(0)
    setOff(false)
  }

  return (
    <div className="card stepper" data-step={step} data-power={power}>
      <div className="stage">
        <svg viewBox="0 -26 460 330" role="group" aria-label={`Step ${step + 1}: ${STEPS[step].title}`}>
          <g role="switch" tabIndex={step === 0 ? 0 : -1} aria-checked={power} aria-label="Breaker" className="breaker" onClick={() => step === 0 && setOff(!off)} onKeyDown={onKeyDown}>
            <rect x="350" y="92" width="64" height="116" rx="10" className="s-box" />
            <rect x="366" y="120" width="32" height="60" rx="6" className="s-paper" />
            <rect x="370" y="124" width="24" height="24" rx="4" className="lever" />
            <text x="382" y="112">ON</text>
            <text x="382" y="198">OFF</text>
          </g>

          <rect x="50" y="18" width="200" height="264" rx="22" className="s-box" />
          <g className="inside">
            <rect x="64" y="32" width="172" height="236" rx="14" className="s-paper" />
            <circle cx="150" cy="104" r="46" className="s-box" />
            <circle cx="150" cy="104" r="15" className="s-paper" />
            <rect x="82" y="184" width="76" height="58" rx="5" className="s-accent" />
            <rect x="180" y="176" width="42" height="70" rx="5" className="s-box" />
          </g>
          <path className="cables" d="M58 100c36-14 40 18 62 4M58 122c40-8 44 20 64 0M58 144c40 0 44 18 66 6" />

          <g className="lid">
            <rect x="50" y="18" width="200" height="264" rx="22" className="s-box" />
            <rect x="84" y="56" width="132" height="124" rx="10" className="screen" />
            <Screen />
            {step === 3 && SCREWS.map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="6" className="hole" />
            ))}
            {SCREWS.map(([x, y], i) => (
              <g key={i} className="screw" style={{ transitionDelay: `${i * 45}ms`, transformOrigin: `${x}px ${y}px` }}>
                <circle cx={x} cy={y} r="8" />
                <path d={`M${x - 3.5} ${y - 2}l3.5-2 3.5 2v4l-3.5 2-3.5-2z`} />
              </g>
            ))}
          </g>

          <g className="cover">
            <path d="M40 30a18 18 0 0 1 18-18h184a18 18 0 0 1 18 18v240a18 18 0 0 1-18 18H58a18 18 0 0 1-18-18zM84 66v104a10 10 0 0 0 10 10h112a10 10 0 0 0 10-10V66a10 10 0 0 0-10-10H94a10 10 0 0 0-10 10z" />
            <rect x="82" y="6" width="28" height="10" rx="3" className="clip" />
            <rect x="190" y="6" width="28" height="10" rx="3" className="clip" />
          </g>
        </svg>
      </div>

      <div className="stepper-text">
        <div className="swap-text" key={step} aria-live="polite">
          <h3>
            <span className="count">{step + 1} of 4</span>
            {STEPS[step].title}
          </h3>
          <p>{STEPS[step].text}</p>
        </div>
        <div className="actions">
          <button type="button" className="btn" disabled={step === 0} onClick={() => setStep(step - 1)}>
            Back
          </button>
          {step < 3 ? (
            <button type="button" className="btn primary" onClick={next}>
              Next
            </button>
          ) : (
            <button type="button" className="btn" onClick={startAgain}>
              Start again
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

/** What the real screen shows: pH on top, water temperature below, and the output as a ring on the left. */
function Screen() {
  const cx = 113
  const cy = 112
  const point = (deg: number, r: number) => {
    const a = (deg * Math.PI) / 180
    return `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`
  }
  return (
    <g className="screen-on">
      <circle cx={cx} cy={cy} r="17" className="ring" />
      {[80, 58, 36, 14, -8].map((deg) => (
        <path key={deg} className="pill" d={`M${point(deg - 7, 22)}A22 22 0 0 1 ${point(deg + 7, 22)}`} />
      ))}
      <text x="206" y="96" className="digits">7.2</text>
      <text x="206" y="130" className="digits">26.1</text>
      <text x="206" y="106" className="unit">pH</text>
      <text x="206" y="140" className="unit">°C</text>
      <text x="96" y="168" className="key">+</text>
      <text x="111" y="168" className="key">−</text>
      <text x="140" y="167" className="unit mid">INFO</text>
      <text x="164" y="167" className="unit mid">SET</text>
      <circle cx="186" cy="164.5" r="1.8" className="led" />
      <circle cx="194" cy="164.5" r="1.8" className="led" />
      <circle cx="202" cy="164.5" r="1.8" className="led" />
    </g>
  )
}
