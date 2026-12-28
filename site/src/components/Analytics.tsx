import { useEffect } from 'react'

import { track } from '../track'

export function Analytics() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.type === 'auxclick' && e.button !== 1) return
      const link = e.target instanceof Element && e.target.closest('a')
      if (!link) return
      if (link.classList.contains('full')) return track('Open screenshot', { image: link.dataset.name ?? '' })
      if (link.classList.contains('donate')) return track('Donate')
      if (link.host !== location.host) track('Open link', { to: link.host + link.pathname })
    }

    function onCopy() {
      const node = document.getSelection()?.anchorNode
      const from = (node instanceof Element ? node : node?.parentElement)?.closest<HTMLElement>('[data-copy]')
      track('Copy', { what: from?.dataset.copy ?? 'Text on the page', how: 'Selected' })
    }

    function onToggle(e: Event) {
      if (e.target instanceof HTMLDetailsElement && e.target.open) {
        const code = e.target.closest<HTMLElement>('[data-copy]')?.dataset.copy
        if (code) return track('Show code', { what: code })
        track('Open question', { question: e.target.querySelector('summary')?.textContent ?? '' })
      }
    }

    document.addEventListener('click', onClick)
    document.addEventListener('auxclick', onClick)
    document.addEventListener('copy', onCopy)
    document.addEventListener('toggle', onToggle, true)
    return () => {
      document.removeEventListener('click', onClick)
      document.removeEventListener('auxclick', onClick)
      document.removeEventListener('copy', onCopy)
      document.removeEventListener('toggle', onToggle, true)
    }
  }, [])

  return null
}
