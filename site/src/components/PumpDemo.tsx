import { useEffect, useState } from 'react'

import { track } from '../track'

const PIPE = { ph: 4.7, temp: 12.7 }
const POOL = { ph: 7.2, temp: 16.2 }

/** Shows why readings only count while the pump runs. */
export function PumpDemo() {
  const [on, setOn] = useState(false)
  const [mix, setMix] = useState(0)
  const [output, setOutput] = useState(50)
  const settled = on && mix >= 1

  useEffect(() => {
    if (!on) {
      setMix(0)
      return
    }
    const start = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const t = Math.min((now - start) / 2600, 1)
      setMix(t)
      if (t < 1) frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [on])

  function toggle() {
    setOn(!on)
    track('Pump demo', { pump: on ? 'Off' : 'On' })
  }

  const eased = 1 - (1 - mix) ** 3
  const between = (a: number, b: number) => a + (b - a) * eased

  return (
    <div className="demo card" data-on={on}>
      <div className="demo-row">
        <button type="button" role="switch" aria-checked={on} className="switch" onClick={toggle}>
          <i />
          <span>Pool pump</span>
        </button>
        <span className="demo-status" aria-live="polite">
          {!on ? 'Water stands in the pipe' : settled ? 'This is your pool' : 'Settling in'}
        </span>
      </div>

      <div className="tiles">
        <Tile label="pH" value={between(PIPE.ph, POOL.ph).toFixed(1)} state={settled ? 'Ideal' : on ? 'Wait' : 'Not real'} good={settled} />
        <Tile label="Water" value={`${between(PIPE.temp, POOL.temp).toFixed(1)} °C`} state={settled ? 'Cold' : on ? 'Wait' : 'Not real'} good={settled} />
        <Tile label="Chlorine" value={`${((on ? output : 0) * 0.12).toFixed(1)} g/h`} state={on && output > 0 ? 'Making' : 'Off'} good={on && output > 0} />
      </div>

      <label className="range">
        <span>Chlorine output</span>
        <input type="range" min={0} max={100} step={10} value={output} onChange={(e) => setOutput(Number(e.target.value))} style={{ '--v': `${output}%` } as React.CSSProperties} />
        <output>{output}%</output>
      </label>

      <svg className="water" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 26c50-16 100 16 150 0s100 16 150 0 100 16 150 0 100 16 150 0 100 16 150 0 100 16 150 0 100 16 150 0 100 16 150 0V60H0z" />
      </svg>
    </div>
  )
}

function Tile(props: { label: string; value: string; state: string; good: boolean }) {
  return (
    <div className="tile" data-good={props.good}>
      <span>{props.label}</span>
      <b>{props.value}</b>
      <small>{props.state}</small>
    </div>
  )
}
