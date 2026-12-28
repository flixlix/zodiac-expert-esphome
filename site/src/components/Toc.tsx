import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

export type Stop = { id: string; label: string; short?: string; step?: number; sub?: boolean }

type Rail = { d: string; width: number; height: number; length: number; spans: { start: number; end: number }[] }

const BEND = 6
const INDENT = 12
const LINE_SLACK = 8
const SETTLE_MS = 150

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

const numbered = (step: number | undefined, label: string) => (step ? `${step}. ${label}` : label)

export function Toc({ stops }: { stops: Stop[] }) {
  const { active, jumpTo } = useActiveStop(stops)
  const tabs = stops.filter((s) => !s.sub)
  const activeTab = stops.slice(0, active + 1).filter((s) => !s.sub).length - 1

  return (
    <>
      <SideToc stops={stops} active={active} onJump={jumpTo} />
      <TabBar tabs={tabs} active={activeTab} onJump={(tab) => jumpTo(stops.indexOf(tabs[tab]))} />
    </>
  )
}

function useActiveStop(stops: Stop[]) {
  const [active, setActive] = useState(0)
  const locked = useRef(false)
  const unlock = useRef(0)

  const holdUntilIdle = useCallback(() => {
    window.clearTimeout(unlock.current)
    unlock.current = window.setTimeout(() => {
      locked.current = false
    }, SETTLE_MS)
  }, [])

  const jumpTo = useCallback(
    (index: number) => {
      locked.current = true
      setActive(index)
      holdUntilIdle()
    },
    [holdUntilIdle],
  )

  useEffect(() => {
    let frame = 0
    function measure() {
      frame = 0
      const root = document.documentElement
      const line = (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0) + LINE_SLACK
      const atEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= root.scrollHeight - 2
      let current = 0
      stops.forEach((s, i) => {
        const el = document.getElementById(s.id)
        if (el && el.getBoundingClientRect().top <= line) current = i
      })
      setActive(atEnd ? stops.length - 1 : current)
    }
    function schedule() {
      if (locked.current) holdUntilIdle()
      else if (!frame) frame = requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(unlock.current)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [stops, holdUntilIdle])

  return { active, jumpTo }
}

function useReady(placed: boolean) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (!placed) return
    const frame = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(frame)
  }, [placed])
  return ready
}

function SideToc({ stops, active, onJump }: { stops: Stop[]; active: number; onJump: (index: number) => void }) {
  const list = useRef<HTMLOListElement>(null)
  const track = useRef<SVGPathElement>(null)
  const [rail, setRail] = useState<Rail>()
  const ready = useReady(rail !== undefined)

  useIsoLayoutEffect(() => {
    const ol = list.current
    if (!ol) return
    const layout = () => {
      if (ol.offsetHeight && track.current) setRail(drawRail(ol, track.current, stops))
    }
    layout()
    const observer = new ResizeObserver(layout)
    observer.observe(ol)
    return () => observer.disconnect()
  }, [stops])

  useEffect(() => {
    const ol = list.current
    const link = ol?.querySelectorAll('a')[active]
    if (!ol || !link) return
    const bottom = link.offsetTop + link.offsetHeight
    if (link.offsetTop < ol.scrollTop) ol.scrollTop = link.offsetTop
    else if (bottom > ol.scrollTop + ol.clientHeight) ol.scrollTop = bottom - ol.clientHeight
  }, [active])

  const span = rail?.spans[active]

  return (
    <nav className="toc" aria-label="On this page" data-ready={ready}>
      <p>On this page</p>
      <ol ref={list}>
        {stops.map((s, i) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              data-sub={s.sub}
              aria-current={i === active ? 'location' : undefined}
              onClick={() => onJump(i)}
            >
              {numbered(s.step, s.label)}
            </a>
          </li>
        ))}
        <li className="toc-rail" role="presentation" aria-hidden="true">
          <svg width={rail?.width ?? 0} height={rail?.height ?? 0}>
            <path ref={track} className="toc-track" d={rail?.d} />
            {rail && span && (
              <path
                className="toc-marker"
                d={rail.d}
                style={{
                  strokeDasharray: `${span.end - span.start} ${rail.length}`,
                  strokeDashoffset: -span.start,
                }}
              />
            )}
          </svg>
        </li>
      </ol>
    </nav>
  )
}

function drawRail(list: HTMLOListElement, path: SVGPathElement, stops: Stop[]): Rail {
  const links = [...list.querySelectorAll('a')]
  const xs = stops.map((s) => (s.sub ? INDENT + 1 : 1))
  let d = ''
  const measure = () => {
    path.setAttribute('d', d)
    return path.getTotalLength()
  }

  const spans = links.map((link, i) => {
    const x = xs[i]
    const edge = link.offsetTop
    const bendsIn = i > 0 && xs[i - 1] !== x
    const bendsOut = i < xs.length - 1 && xs[i + 1] !== x
    const top = edge + (bendsIn ? BEND : 0)
    const bottom = edge + link.offsetHeight - (bendsOut ? BEND : 0)
    if (i === 0) d = `M${x} ${top}`
    else if (bendsIn) d += `C${xs[i - 1]} ${edge} ${x} ${edge} ${x} ${top}`
    else d += `L${x} ${top}`
    const start = measure()
    d += `L${x} ${bottom}`
    return { start, end: measure() }
  })

  const last = links.at(-1)
  return {
    d,
    spans,
    width: INDENT + 2,
    height: last ? last.offsetTop + last.offsetHeight : 0,
    length: spans.at(-1)?.end ?? 0,
  }
}

function TabBar({ tabs, active, onJump }: { tabs: Stop[]; active: number; onJump: (tab: number) => void }) {
  const scroller = useRef<HTMLDivElement>(null)
  const [clip, setClip] = useState<string>()
  const ready = useReady(clip !== undefined)

  useIsoLayoutEffect(() => {
    const box = scroller.current
    const list = box?.firstElementChild
    if (!box || !(list instanceof HTMLElement)) return
    const place = () => {
      const link = list.querySelectorAll('a')[active]
      if (!link || !list.offsetWidth) return
      const left = link.offsetLeft
      const right = list.offsetWidth - left - link.offsetWidth
      setClip(`inset(0 ${right}px 0 ${left}px round 999px)`)
      box.scrollTo({ left: left - (box.clientWidth - link.offsetWidth) / 2 })
    }
    place()
    const observer = new ResizeObserver(place)
    observer.observe(box)
    observer.observe(list)
    return () => observer.disconnect()
  }, [active])

  const labels = tabs.map((s) => numbered(s.step, s.short ?? s.label))

  return (
    <nav className="tabbar" aria-label="Sections" data-ready={ready}>
      <div className="tabbar-scroll" ref={scroller}>
        <div className="tabbar-list">
          {tabs.map((s, i) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              aria-current={i === active ? 'location' : undefined}
              onClick={() => onJump(i)}
            >
              {labels[i]}
            </a>
          ))}
        </div>
        <div className="tabbar-list tabbar-highlight" aria-hidden="true" style={{ clipPath: clip, opacity: clip ? 1 : 0 }}>
          {tabs.map((s, i) => <span key={s.id}>{labels[i]}</span>)}
        </div>
      </div>
    </nav>
  )
}
