type Props = Record<string, string>

declare global {
  interface Window {
    stonks?: { event: (name: string, props?: Props) => void }
  }
}

export function track(name: string, props?: Props) {
  window.stonks?.event(name, props)
}
