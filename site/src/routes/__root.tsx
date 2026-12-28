import type { ReactNode } from 'react'
import { HeadContent, Link, Scripts, createRootRoute } from '@tanstack/react-router'

import { Analytics } from '../components/Analytics'
import { PageTitle } from '../components/Layout'
import { ScrollFade } from '../components/ScrollFade'
import styles from '../styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'color-scheme', content: 'only light' },
      { name: 'theme-color', content: '#f5f8f8' },
      { title: 'Zodiac eXPERT in Home Assistant' },
    ],
    links: [
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      { rel: 'stylesheet', href: styles },
    ],
  }),
  shellComponent: Document,
  notFoundComponent: NotFound,
})

function NotFound() {
  return (
    <div className="page">
      <main>
        <header>
          <PageTitle>Page not found</PageTitle>
          <p className="lead">
            This page does not exist. Go to the <Link to="/">guide</Link> or to <Link to="/setup">my HA setup</Link>.
          </p>
        </header>
      </main>
    </div>
  )
}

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
