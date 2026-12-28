import { useEffect, useState } from 'react'
import { CopyButton } from './CopyButton'

function newKey() {
  return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))))
}

/** Makes an ESPHome API key in the browser. It is never sent anywhere. */
export function ApiKey() {
  const [key, setKey] = useState('')
  useEffect(() => setKey(newKey()), [])

  return (
    <div className="card key">
      <div>
        <span className="label">A fresh api_key for you</span>
        <code>{key || ' '}</code>
      </div>
      <div className="actions">
        <CopyButton text={key} label="Copy" />
        <button type="button" className="btn" onClick={() => setKey(newKey())}>New key</button>
      </div>
    </div>
  )
}
