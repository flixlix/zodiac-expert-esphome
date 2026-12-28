import type { ReactNode } from 'react'
import { createFileRoute } from '@tanstack/react-router'

import config from '../../../pool-chlorinator.yaml?raw'
import { ApiKey } from '../components/ApiKey'
import { Checklist } from '../components/Checklist'
import { CopyButton } from '../components/CopyButton'
import { FindModbus } from '../components/FindModbus'
import { Gauge } from '../components/Gauge'
import { OpenBox } from '../components/OpenBox'
import { PumpDemo } from '../components/PumpDemo'
import { WiringPractice } from '../components/WiringPractice'

export const Route = createFileRoute('/')({ component: Guide })

const REPO = 'https://github.com/flixlix/zodiac-expert-esphome'

const RULES = [
  ['Power off first', 'Switch off the breaker. The screen must be dark before you open the box.', true],
  ['There are 230 V inside', 'If you are not sure what you are doing, ask an electrician.', true],
  ['Leave +12V empty', 'Only three wires are used.'],
  ['Keep the wires apart', 'Lead the thin wires away from the thick power cables.'],
  ['Never bypass the flow switch', 'Chlorine gas can build up in still water.'],
  ['pH minus is acid', 'Near the hose or bucket, wear gloves and eye protection, and let in fresh air.'],
] as const

const REGISTERS = [
  ['0x20 to 0x2F', 'Status and alarms', 'Bits'],
  ['0x40, bit 0', 'Making chlorine', ''],
  ['0x41, holding', 'Chlorine output, target', '1 %'],
  ['0x42', 'Chlorine output, now', '1 %'],
  ['0x43', 'Cell current', '0.01 A'],
  ['0x44', 'Cell voltage', '0.01 V'],
  ['0x45', 'Chlorine production', '0.1 g/h'],
  ['0x48, 0x49', 'Cell hours, low word first', '1 h'],
  ['0x51', 'pH', '0.01'],
  ['0x57, holding', 'pH target', '0.01'],
  ['0x5A', 'pH pump hours', '1 h'],
  ['0xB1', 'Water temperature', '0.1 °C'],
  ['0xC1', 'Salt', '0.01 g/L'],
]

function Guide() {
  return (
    <div className="page">
      <Gauge />
      <main>
        <header id="start">
          <div className="title">
            <h1>Zodiac eXPERT in Home Assistant</h1>
            <a href={REPO}>GitHub</a>
          </div>
          <p className="lead">
            See and control your salt chlorinator from your phone. All it takes is a small board and three thin wires.
            It works over your own Wi-Fi, without a cloud or an account.
          </p>
          <Note>Go on, switch the pump on.</Note>
          <PumpDemo />
          <p className="hint">
            A demo with example values, sped up. The lesson is real: with the pump off, you see the water standing in the
            pipe, not your pool.
          </p>
        </header>

        <Section id="safety" title="Read this first">
          <ul className="rules">
            {RULES.map(([name, text, hot]) => (
              <li key={name} data-hot={hot}>
                <b>{name}</b>
                <span>{text}</span>
              </li>
            ))}
          </ul>
          <p className="hint">
            This is a hobby project. It is not made or approved by Zodiac, and it was tested on one chlorinator: an eXPERT
            12 g/h with pH. You use it at your own risk.
          </p>
        </Section>

        <Section id="parts" title="What you need">
          <Note>Tick them off. The list remembers.</Note>
          <Checklist
            id="zodiac-guide-parts"
            items={[
              <>A Zodiac eXPERT with a connector called <b>MODBUS B</b> inside</>,
              <>A <a href="https://github.com/Xinyuan-LilyGO/T-CAN485">LILYGO T-CAN485</a> board</>,
              'A USB charger and cable for the board',
              'A thin cable with three wires, such as alarm cable',
              'A flat screwdriver',
              'A 3 mm Allen key',
              'Home Assistant with ESPHome 2026.12 or newer',
            ]}
          />
        </Section>

        <Section id="prepare" step={1} title="Prepare the board">
          <p>Do this at your desk, before you open anything.</p>
          <h3>Add four secrets</h3>
          <p>In ESPHome, open your secrets and add these four values:</p>
          <dl className="secrets">
            <dt>wifi_ssid</dt><dd>The name of your Wi-Fi</dd>
            <dt>wifi_password</dt><dd>Your Wi-Fi password</dd>
            <dt>fallback_password</dt><dd>A new password with at least 8 characters</dd>
            <dt>api_key</dt><dd>A new key, like the one below</dd>
          </dl>
          <Note>Made in your browser. It never leaves this page.</Note>
          <ApiKey />
          <h3>Install it</h3>
          <ol className="steps">
            <li>Create a new device in ESPHome and replace its text with this:</li>
          </ol>
          <div className="code card">
            <CopyButton text={config} label="Copy" />
            <pre tabIndex={0}><code>{config}</code></pre>
          </div>
          <ol className="steps" start={2}>
            <li>Connect the board to your computer with USB and install.</li>
            <li>Home Assistant finds the board. Add it. The values stay empty until the wires are connected.</li>
          </ol>
        </Section>

        <Section id="open" step={2} title="Open the box">
          <OpenBox />
        </Section>

        <Section id="find" step={3} title="Find MODBUS B">
          <p>There are two connectors that look the same. Can you find the right one?</p>
          <FindModbus />
          <h3>Four wires already there?</h3>
          <p>
            They go to the round plug under the box. If you do not use that plug, take a photo and then remove the wires.
          </p>
        </Section>

        <Section id="connect" step={4} title="Connect three wires">
          <p>Practice here first. The order is different on the two sides, so go by the printed names.</p>
          <Note>Mistakes are free here.</Note>
          <WiringPractice />
          <div className="table">
            <table>
              <thead><tr><th>Chlorinator</th><th>Board</th></tr></thead>
              <tbody>
                <tr><td>GND</td><td>GND</td></tr>
                <tr><td>B(−)</td><td>RS_B</td></tr>
                <tr><td>A(+)</td><td>RS_A</td></tr>
                <tr><td>+12V</td><td>Leave empty</td></tr>
              </tbody>
            </table>
          </div>
        </Section>

        <Section id="check" step={5} title="Close and check">
          <ol className="steps">
            <li>Put the lid and all 8 screws back.</li>
            <li>Plug the board into its USB charger.</li>
            <li>Switch the breaker back on.</li>
            <li>After about a minute, pH and water temperature show up in Home Assistant.</li>
          </ol>
          <p>Compare them with the screen of the chlorinator. They should match.</p>
        </Section>

        <Section id="help" title="It does not work?">
          <Fold q="The board is offline">Check the USB charger and your Wi-Fi password.</Fold>
          <Fold q="The board is online, but there are no values">
            Check that A and B are not swapped, and that you used MODBUS B, not MODBUS A.
          </Fold>
          <Fold q="“No flow” is on">This is normal while the pool pump is off.</Fold>
          <Fold q="Salt is empty">This is normal while no chlorine is being made.</Fold>
        </Section>

        <Section id="know" title="Good to know">
          <ul className="plain">
            <li><b>Give it time.</b> Salt needs about 10 minutes to settle after chlorine starts.</li>
            <li><b>“Salt too high” can flash up</b> for about 10 seconds when chlorine starts. For your own alerts, wait until an alarm has lasted 5 minutes.</li>
            <li><b>Do not use this as a safety system.</b> The protection built into the chlorinator must keep working.</li>
          </ul>
        </Section>

        <Section id="more" title="For the curious">
          <Fold q="Registers">
            <p>Modbus RTU, address 1, 9600 baud, 8E1. Values are read every 10 seconds. Settings are only sent when you change them.</p>
            <div className="table">
              <table>
                <thead><tr><th>Register</th><th>Meaning</th><th>Unit</th></tr></thead>
                <tbody>
                  {REGISTERS.map(([r, m, u]) => <tr key={r}><td><code>{r}</code></td><td>{m}</td><td>{u}</td></tr>)}
                </tbody>
              </table>
            </div>
          </Fold>
          <Fold q="What has been tested?">
            On a real chlorinator: all values, changing the chlorine output, and the alarms “no flow” and “salt too high”.
            Not yet: changing the pH target, and the other alarms.
          </Fold>
          <Fold q="Another board?">
            Copy the file in the <a href={`${REPO}/tree/main/boards`}>boards folder</a>, change the pins, and keep the id <code>rs485</code>.
          </Fold>
        </Section>

        <footer>
          <p>
            The list of registers comes from <a href="https://github.com/onemanfoundry/ha-idegis-astralpool">ha-idegis-astralpool</a>. Thank you!
          </p>
          <p>
            Made by <a href="https://luca-felix.com">Luca Félix</a>. <a href={`${REPO}/issues`}>Tell me</a> if it works with your chlorinator.
          </p>
        </footer>
      </main>
    </div>
  )
}

function Section(props: { id: string; title: string; step?: number; children: ReactNode }) {
  return (
    <section id={props.id}>
      <h2>
        {props.step && <span className="depth"><span className="sr">Step </span>{props.step}</span>}
        {props.title}
      </h2>
      {props.children}
    </section>
  )
}

function Note({ children }: { children: ReactNode }) {
  return <p className="note">{children}</p>
}

function Fold({ q, children }: { q: string; children: ReactNode }) {
  return (
    <details>
      <summary>{q}</summary>
      <div>{children}</div>
    </details>
  )
}
