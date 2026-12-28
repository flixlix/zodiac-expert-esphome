const LAYERS = [
  { tint: 10, blur: 1, solid: 70, end: 100 },
  { tint: 20, blur: 1, solid: 50, end: 80 },
  { tint: 30, blur: 1, solid: 40, end: 70 },
  { tint: 40, blur: 1.5, solid: 30, end: 60 },
  { tint: 50, blur: 2, solid: 20, end: 50 },
  { tint: 60, blur: 3, solid: 10, end: 40 },
  { tint: 70, blur: 4, solid: 0, end: 30 },
]

export function ScrollFade({ edge }: { edge: 'top' | 'bottom' }) {
  const direction = edge === 'top' ? 'to bottom' : 'to top'
  return (
    <div className="fade" data-edge={edge} aria-hidden="true">
      {LAYERS.map(({ tint, blur, solid, end }) => {
        const mask = `linear-gradient(${direction}, #000 ${solid}%, transparent ${end}%)`
        return (
          <i
            key={tint}
            style={{
              background: `linear-gradient(${direction}, color-mix(in srgb, var(--bg) ${tint}%, transparent), transparent)`,
              WebkitBackdropFilter: `blur(${blur}px)`,
              backdropFilter: `blur(${blur}px)`,
              WebkitMaskImage: mask,
              maskImage: mask,
            }}
          />
        )
      })}
      <i style={{ background: `linear-gradient(${direction}, var(--bg), transparent)` }} />
    </div>
  )
}
