import { useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'

export function HoverCard({ label, children }: { label: string; children: ReactNode }) {
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const card = useRef<HTMLSpanElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const pointer = useRef('')
  const [open, setOpen] = useState(false)

  useEffect(() => () => clearTimeout(timer.current), [])

  useEffect(() => {
    const el = card.current
    const button = trigger.current
    if (!open || !el?.showPopover || !button) return
    el.showPopover()

    function place() {
      if (!el || !button) return
      const at = button.getBoundingClientRect()
      const width = document.documentElement.clientWidth
      const above = at.bottom + 8 + el.offsetHeight > innerHeight - 12 && at.top > el.offsetHeight + 20
      const left = Math.max(12, Math.min(at.left + at.width / 2 - el.offsetWidth / 2, width - el.offsetWidth - 12))
      el.dataset.side = above ? 'top' : 'bottom'
      el.style.left = `${left + scrollX}px`
      el.style.top = `${(above ? at.top - el.offsetHeight - 8 : at.bottom + 8) + scrollY}px`
      el.style.setProperty('--from', `${at.left + at.width / 2 - left}px`)
    }

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }

    function onPointerDown(e: PointerEvent) {
      if (e.target instanceof Node && !el?.contains(e.target) && !button?.contains(e.target)) setOpen(false)
    }

    place()
    addEventListener('resize', place)
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      removeEventListener('resize', place)
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
      el.hidePopover()
    }
  }, [open])

  function hover(next: boolean, type: string) {
    if (type !== 'mouse') return
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setOpen(next), next ? 120 : 180)
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className="hover-trigger"
        aria-expanded={open}
        aria-controls={id}
        onPointerDown={(e) => { pointer.current = e.pointerType }}
        onPointerEnter={(e) => hover(true, e.pointerType)}
        onPointerLeave={(e) => hover(false, e.pointerType)}
        onFocus={(e) => e.currentTarget.matches(':focus-visible') && setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => {
          clearTimeout(timer.current)
          setOpen(pointer.current === 'mouse' || !open)
          pointer.current = ''
        }}
      >
        {label}
      </button>
      <span
        ref={card}
        id={id}
        popover="manual"
        role="tooltip"
        className="hover-card"
        onPointerEnter={(e) => hover(true, e.pointerType)}
        onPointerLeave={(e) => hover(false, e.pointerType)}
      >
        {children}
      </span>
    </>
  )
}
