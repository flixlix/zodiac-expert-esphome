import { useEffect, useState } from 'react'

import { track } from '../track'
import { CopyButton } from './CopyButton'

function newKey() {
  return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))))
}

/** Makes an ESPHome API key in the browser. It is never sent anywhere. */
export function ApiKey() {
  const [key, setKey] = useState('')
  useEffect(() => setKey(newKey()), [])

  function replaceKey() {
    setKey(newKey())
    track('New API key')
  }

  return (
    <div className="card key" data-copy="API key">
      <div>
        <span className="label">New api_key</span>
        <code>{key || ' '}</code>
      </div>
      <div className="actions">
        <CopyButton text={key} label="Copy" name="API key" />
        <button type="button" className="btn" onClick={replaceKey}>New key</button>
      </div>
    </div>
  )
}
