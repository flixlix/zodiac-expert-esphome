type Mark = { x: number; y: number; w: number; h: number; label: string; tone?: 'good' | 'warn' | 'off'; below?: boolean }

/** A photo with marked areas. Positions are in percent of the picture. */
export function Photo(props: { src: string; alt: string; width: number; height: number; marks?: Mark[]; caption?: string }) {
  return (
    <figure className="photo">
      <div>
        <img src={props.src} alt={props.alt} width={props.width} height={props.height} loading="lazy" />
        {props.marks?.map((m) => (
          <span key={m.label} className="mark" data-tone={m.tone ?? 'good'} data-below={m.below} style={{ left: `${m.x}%`, top: `${m.y}%`, width: `${m.w}%`, height: `${m.h}%` }}>
            <b>{m.label}</b>
          </span>
        ))}
      </div>
      {props.caption && <figcaption>{props.caption}</figcaption>}
    </figure>
  )
}
