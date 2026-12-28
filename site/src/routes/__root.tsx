import type { ReactNode } from 'react'
import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'

import { Analytics } from '../components/Analytics'
import { ScrollFade } from '../components/ScrollFade'
import styles from '../styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'color-scheme', content: 'only light' },
    ],
    links: [
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'stylesheet', href: styles },
    ],
  }),
  shellComponent: Document,
})

function Document({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
        <script defer src="https://assets.onedollarstats.com/stonks.js" />
      </head>
      <body>
        {children}
        <Analytics />
        <ScrollFade edge="top" />
        <ScrollFade edge="bottom" />
        <Scripts />
      </body>
    </html>
  )
}
