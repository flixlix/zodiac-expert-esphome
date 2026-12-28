import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'

export const REPO = 'https://github.com/flixlix/zodiac-expert-esphome'
const DONATE = 'https://ko-fi.com/flixlix'

export function PageTitle({ children }: { children: ReactNode }) {
  return (
    <>
      <nav className="top" aria-label="Pages">
        <Link to="/" activeOptions={{ exact: true }}>Guide</Link>
        <Link to="/automations">My HA automations</Link>
        <a href={REPO}>GitHub</a>
      </nav>
      <h1>{children}</h1>
    </>
  )
}

export function Section(props: { id: string; title: string; step?: number; optional?: boolean; children: ReactNode }) {
  return (
    <section id={props.id}>
      <h2>
        {props.step && <span className="depth"><span className="sr">Step </span>{props.step}</span>}
        {props.title}
        {props.optional && <small>Optional</small>}
      </h2>
      {props.children}
    </section>
  )
}

export function Footer({ children }: { children: ReactNode }) {
  return (
    <footer>
      <div>{children}</div>
      <a className="btn donate" href={DONATE}>
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M10 16.500S3 12.500 3 7.900A3.700 3.700 0 0 1 10 6.200a3.700 3.700 0 0 1 7 1.700c0 4.600-7 8.600-7 8.600z" />
        </svg>
        Donate
      </a>
    </footer>
  )
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="note">{children}</p>
}

export function Fold({ q, id, children }: { q: string; id?: string; children: ReactNode }) {
  return (
    <details id={id}>
      <summary>{q}</summary>
      <div>{children}</div>
    </details>
  )
}

export function Warning({ children }: { children: ReactNode }) {
  return (
    <p className="warning">
      <WarnIcon />
      <span>{children}</span>
    </p>
  )
}

export function WarnIcon() {
  return (
    <svg className="warn-icon" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M10 3l8 14H2zM10 8.500v4M10 14.700v.01" />
    </svg>
  )
}
