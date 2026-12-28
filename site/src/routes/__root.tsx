import type { ReactNode } from 'react'
import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'

import { Analytics } from '../components/Analytics'
import { ScrollFade } from '../components/ScrollFade'
import styles from '../styles.css?url'

const title = 'Zodiac eXPERT in Home Assistant: a step by step guide'
const description =
  'Connect a Zodiac eXPERT salt chlorinator to Home Assistant with a small board and three wires. Local, without a cloud.'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'color-scheme', content: 'only light' },
      { title },
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:type', content: 'website' },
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
