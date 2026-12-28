const TOP = [
  { id: 'gnd', label: 'GND', x: 92 },
  { id: 'b', label: 'B(−)', x: 184 },
  { id: 'a', label: 'A(+)', x: 276 },
]
const BOTTOM = [
  { id: 'b', label: 'RS_B', x: 138 },
  { id: 'gnd', label: 'GND', x: 230 },
  { id: 'a', label: 'RS_A', x: 322 },
]

export function WiringDiagram() {
  return (
    <div className="card wiring">
      <svg viewBox="0 0 460 340" role="img" aria-label="GND goes to GND, B(−) goes to RS_B, A(+) goes to RS_A. Do not connect +12V.">
        <rect x="24" y="10" width="412" height="104" rx="14" className="s-box" />
        <text x="40" y="34" className="who">Chlorinator, MODBUS B</text>
        <rect x="24" y="226" width="412" height="104" rx="14" className="s-board" />
        <text x="40" y="318" className="who">Board, T-CAN485</text>

        {TOP.map((t) => {
          const to = BOTTOM.find((b) => b.id === t.id)!
          return <path key={t.id} className="wire" data-id={t.id} d={`M${t.x} 86V126C${t.x} 178 ${to.x} 162 ${to.x} 214V254`} />
        })}
        {TOP.map((t) => <Terminal key={t.id} x={t.x} y={86} label={t.label} labelY={60} />)}
        {BOTTOM.map((b) => <Terminal key={b.id} x={b.x} y={254} label={b.label} labelY={290} />)}

        <g className="no12">
          <text x="368" y="60">+12V</text>
          <circle cx="368" cy="86" r="17" />
          <path d="M361 79l14 14M375 79l-14 14" />
          <path className="tri" d="M368 130l15 26h-30z" />
          <path d="M368 139v8M368 151.500v.01" />
          <text x="368" y="176">Do not</text>
          <text x="368" y="192">connect this</text>
        </g>
      </svg>
    </div>
  )
}

function Terminal(props: { x: number; y: number; label: string; labelY: number }) {
  return (
    <g className="terminal">
      <circle cx={props.x} cy={props.y} r="17" />
      <path d={`M${props.x - 6} ${props.y + 6}l12-12`} />
      <text x={props.x} y={props.labelY}>{props.label}</text>
    </g>
  )
}
