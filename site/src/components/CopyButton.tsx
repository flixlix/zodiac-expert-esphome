import { useEffect, useRef, useState } from 'react'

import { track } from '../track'

export function CopyButton({ text, label, name }: { text: string; label: string; name: string }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      return
    }
    setCopied(true)
    track('Copy', { what: name, how: 'Button' })
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 1600)
  }

  return (
    <button type="button" className="btn swap" data-on={copied} onClick={copy}>
      <span aria-hidden={copied}>{label}</span>
      <span aria-hidden={!copied}>Copied</span>
    </button>
  )
}
