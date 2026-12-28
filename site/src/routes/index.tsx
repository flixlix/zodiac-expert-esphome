import { Link, createFileRoute } from '@tanstack/react-router'

import config from '../../../pool-chlorinator.yaml?raw'
import { ApiKey } from '../components/ApiKey'
import { Checklist } from '../components/Checklist'
import { CopyButton } from '../components/CopyButton'
import { HoverCard } from '../components/HoverCard'
import { Fold, Footer, Note, PageTitle, REPO, Section, WarnIcon, Warning } from '../components/Layout'
import { OpenBox } from '../components/OpenBox'
import { Photo } from '../components/Photo'
import { PumpDemo } from '../components/PumpDemo'
import { Toc, type Stop } from '../components/Toc'
import { WiringDiagram } from '../components/WiringDiagram'
import chlorinator from '../images/chlorinator.webp'
import haDiscovered from '../images/ha-discovered.webp'
import haValues from '../images/ha-values.webp'
import modbusClose from '../images/modbus-close.webp'
import openBox from '../images/open-box.webp'
import roundPlug from '../images/round-plug.webp'
import { SITE, pageHead } from '../pageHead'

const HOW_TO = {
  '@type': 'HowTo',
  '@id': `${SITE}/#howto`,
  name: 'Connect a Zodiac eXPERT salt chlorinator to Home Assistant',
  image: `${SITE}/og.png`,
  author: { '@id': `${SITE}/#author` },
  tool: [{ '@type': 'HowToTool', name: 'Flat screwdriver' }, { '@type': 'HowToTool', name: '3 mm Allen key' }],
  supply: [{ '@type': 'HowToSupply', name: 'ESP32 board with RS485, such as the LILYGO T-CAN485' }, { '@type': 'HowToSupply', name: 'Three thin wires' }],
  step: [
    ['prepare', 'Prepare the board', 'Install the ESPHome config on the ESP32 and add it to Home Assistant.'],
    ['open', 'Open the box', 'Switch off the power, then take off the cover, the 8 screws and the lid.'],
    ['find', 'Find MODBUS B', 'Find the connector with the name MODBUS B on the board.'],
    ['connect', 'Connect three wires', 'Connect A, B and GND to the ESP32. Leave +12V empty.'],
    ['check', 'Close and check', 'Close the box, switch the power on and compare the values with the screen.'],
  ].map(([id, name, text], i) => ({ '@type': 'HowToStep', position: i + 1, name, text, url: `${SITE}/#${id}` })),
}

export const Route = createFileRoute('/')({
  head: () =>
    pageHead({
      path: '/',
      title: 'Zodiac eXPERT in Home Assistant: a step by step guide',
      heading: 'Zodiac eXPERT in Home Assistant',
      description: 'Connect a Zodiac eXPERT salt chlorinator to Home Assistant through an ESP32 with ESPHome, and view and control it fully locally.',
      published: '2026-12-28',
      data: [HOW_TO],
      image: '/og.png',
      imageAlt: 'The chlorinator sends its values through a small board to Home Assistant.',
    }),
  component: Guide,
})

const STOPS: Stop[] = [
  { id: 'safety', label: 'Read this first' },
  { id: 'parts', label: 'What you need' },
  { id: 'prepare', label: 'Prepare the board', short: 'Prepare', step: 1 },
  { id: 'secrets', label: 'Add four secrets', sub: true },
  { id: 'install', label: 'Install it', sub: true },
  { id: 'plug', label: 'Use the round plug', short: 'Round plug' },
  { id: 'open', label: 'Open the box', short: 'Open', step: 2 },
  { id: 'find', label: 'Find MODBUS B', short: 'Find', step: 3 },
  { id: 'four-wires', label: 'Four wires already there?', sub: true },
  { id: 'connect', label: 'Connect three wires', short: 'Connect', step: 4 },
  { id: 'check', label: 'Close and check', short: 'Check', step: 5 },
  { id: 'help', label: 'It does not work?', short: 'Help' },
  { id: 'know', label: 'Good to know' },
  { id: 'more', label: 'For the curious' },
]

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
      <Toc stops={STOPS} />
      <main>
        <header>
          <PageTitle>Zodiac eXPERT in Home Assistant</PageTitle>
          <p className="lead">
            Connect your{' '}
            <HoverCard label="salt chlorinator">
              <span className="shot"><img fetchPriority="low" src={chlorinator} width={130} height={210} alt="A dark gray box with a black touch screen that shows pH and water temperature." /></span>
              <b>Zodiac eXPERT pH 12 g/h</b>
              <span>This is the one I have. It makes chlorine from salt, controls the pH, and is made for pools up to 50 m³.</span>
              <small>Photo: Zodiac</small>
            </HoverCard>{' '}
            to Home Assistant through an ESP32, and view and control it fully locally.
          </p>
          <Note>Try it: switch the pump on.</Note>
          <PumpDemo />
          <p className="hint">
            A demo with example values, sped up. With the pump off, you see the water standing in the pipe, not your pool.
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
          <Checklist
            id="zodiac-guide-parts-2"
            items={[
              'A Zodiac eXPERT salt chlorinator',
              <>A <a href="https://github.com/Xinyuan-LilyGO/T-CAN485">LILYGO T-CAN485</a>, or <a href="#other-board">any other ESP32 with RS485</a></>,
              'A power supply for the ESP32 board',
              'A thin cable with three wires',
              'A flat screwdriver and a 3 mm Allen key, to open the box',
              'Home Assistant with ESPHome 2026.12 or newer',
              <>Optional: a 4-pin plug that fits the <a href="#plug">round plug under the box</a>. With it, you do not have to open the box.</>,
            ]}
          />
        </Section>

        <Section id="prepare" step={1} title="Prepare the board">
          <p>You can do this at your desk, before you open anything.</p>
          <h3 id="secrets">Add four secrets</h3>
          <p>In ESPHome, open your secrets and add these four values, if they are not there already:</p>
          <dl className="secrets">
            <dt>wifi_ssid</dt><dd>The name of your Wi-Fi</dd>
            <dt>wifi_password</dt><dd>Your Wi-Fi password</dd>
            <dt>fallback_password</dt><dd>A new password with at least 8 characters</dd>
            <dt>api_key</dt><dd>A new key, like the one below</dd>
          </dl>
          <ApiKey />
          <h3 id="install">Install it</h3>
          <ol className="steps">
            <li>Create a new device in ESPHome and replace the config with this:</li>
          </ol>
          <div className="code card" data-copy="ESPHome config">
            <CopyButton text={config} label="Copy" name="ESPHome config" />
            <pre tabIndex={0}><code>{config}</code></pre>
          </div>
          <ol className="steps" start={2}>
            <li>Connect the board to your computer with USB and install.</li>
            <li>
              In Home Assistant, go to <b>Settings</b>, then <b>Devices &amp; services</b>. The board shows up under
              “Discovered”. Press <b>Add</b>.
            </li>
          </ol>
          <Photo src={haDiscovered} width={412} height={266} alt="Home Assistant shows a card named Pool Chlorinator (pool-chlorinator), ESPHome, with the buttons Ignore and Add." caption="This is what you should see. The values stay empty until the wires are connected." />
        </Section>

        <Section id="plug" title="Use the round plug" optional>
          <p>
            My chlorinator has a round 4-pin plug hanging under the box. It is wired to MODBUS B. If you have a matching
            plug, connect it to the board and go straight to <a href="#check">step 5</a>. You do not have to open the box.
          </p>
          <Photo src={roundPlug} width={751} height={605} alt="A black round plug with four small holes, under the chlorinator." marks={[{ x: 48, y: 42, w: 24, h: 31, label: 'Round plug', below: true }]} />
          <div className="table">
            <table>
              <thead><tr><th>Wire inside the box</th><th>Signal</th><th>Board</th></tr></thead>
              <tbody>
                <tr><td>Black</td><td>GND</td><td>GND</td></tr>
                <tr><td>Green</td><td>B(−)</td><td>RS_B</td></tr>
                <tr><td>Blue</td><td>A(+)</td><td>RS_A</td></tr>
                <tr className="danger"><td>Red</td><td>+12V</td><td><WarnIcon />Do not connect</td></tr>
              </tbody>
            </table>
          </div>
          <Warning>
            One of the four pins carries 12 volts, and I do not know which one. Find it with a multimeter before you
            connect the board. The two pins with about 12 V between them are +12V and GND. The other two are A and B. Then switch
            the breaker off, connect the board, and switch it on again.
          </Warning>
          <p className="hint">
            I connected mine inside the box, so I have not tested this way myself. If no values show up, swap A and B.
          </p>
        </Section>

        <Section id="open" step={2} title="Open the box">
          <OpenBox />
        </Section>

        <Section id="find" step={3} title="Find MODBUS B">
          <p>
            It is at the lower left, on the small green board under the black block. MODBUS A right next to it looks the
            same, so check the name printed on the board.
          </p>
          <div className="photos">
            <Photo src={openBox} width={1000} height={1814} alt="The open box. A large transformer at the top, the small green board at the lower left, the power board at the lower right." marks={[
              { x: 21, y: 59, w: 26, h: 11, label: 'Here', below: true },
              { x: 66, y: 59, w: 23, h: 25, label: '230 V', tone: 'warn' },
            ]} />
            <Photo src={modbusClose} width={1026} height={1063} alt="The small green board up close. Two green connectors, MODBUS A on the left and MODBUS B on the right." marks={[
              { x: 6.5, y: 60.5, w: 35.5, h: 24, label: 'Not this one', tone: 'off' },
              { x: 55.5, y: 60.5, w: 37.5, h: 24, label: 'MODBUS B' },
            ]} />
          </div>
          <p>If your box has no connector called MODBUS B, close it again. This guide is not for your model.</p>
          <h3 id="four-wires">Four wires already there?</h3>
          <p>
            They go to the <a href="#plug">round plug</a> under the box. The easiest way is to use that plug. If you want
            to connect your cable here instead, take a photo and then remove the four wires.
          </p>
        </Section>

        <Section id="connect" step={4} title="Connect three wires">
          <p>The order is different on the two sides, so go by the printed names. Any wire colors are fine.</p>
          <WiringDiagram />
          <div className="table">
            <table>
              <thead><tr><th>Chlorinator</th><th>Board</th></tr></thead>
              <tbody>
                <tr><td>GND</td><td>GND</td></tr>
                <tr><td>B(−)</td><td>RS_B</td></tr>
                <tr><td>A(+)</td><td>RS_A</td></tr>
                <tr className="danger"><td>+12V</td><td><WarnIcon />Do not connect. 12 V can break the board.</td></tr>
              </tbody>
            </table>
          </div>
        </Section>

        <Section id="check" step={5} title="Close and check">
          <ol className="steps">
            <li>Put the lid and all 8 screws back.</li>
            <li>Connect the board to its power supply.</li>
            <li>Switch the breaker back on.</li>
            <li>After about a minute, pH and water temperature show up in Home Assistant.</li>
          </ol>
          <Photo src={haValues} width={420} height={473} alt="The device page in Home Assistant with values such as chlorine output and pH." caption="The device page in Home Assistant, with example values." />
          <p>Compare them with the screen of the chlorinator. They should match.</p>
          <p>
            Want more? <Link to="/setup">See my HA setup</Link>, ready to copy.
          </p>
        </Section>

        <Section id="help" title="It does not work?">
          <Fold q="The board is offline">Check its power supply and your Wi-Fi password.</Fold>
          <Fold q="The board is online, but there are no values">
            Check that A and B are not swapped, and that you used MODBUS B, not MODBUS A.
          </Fold>
          <Fold q="“No flow” is on">This is normal while the pool pump is off.</Fold>
          <Fold q="Salt is empty or looks too high">
            The chlorinator only measures it well while it makes enough chlorine. Set the output to 50% or more and wait 10 minutes.
          </Fold>
        </Section>

        <Section id="know" title="Good to know">
          <ul className="plain">
            <li><b>Read salt at 50% output or more,</b> about 10 minutes after chlorine starts. At 30%, mine was empty or about 1 g/L too high.</li>
            <li><b>“Salt too high” can flash up</b> for about 10 seconds when chlorine starts. For your own alerts, wait until an alarm has lasted 5 minutes.</li>
            <li><b>Updates are up to you.</b> Your board stays on the version in your config. To update, change <code>ref</code> to the newest <a href={`${REPO}/releases`}>release</a> and install again.</li>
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
            On a real chlorinator: all values, changing the chlorine output and the pH target, and the alarms “no flow” and “salt too high”.
            Not yet: the other alarms.
          </Fold>
          <Fold q="Another board?" id="other-board">
            Any ESP32 board with RS485 should work. I only tested the T-CAN485. Copy the file in the <a href={`${REPO}/tree/main/boards`}>boards folder</a>, change the pins, and keep the id <code>rs485</code>.
          </Fold>
        </Section>

        <Footer>
          <p>
            The list of registers comes from <a href="https://github.com/onemanfoundry/ha-idegis-astralpool">ha-idegis-astralpool</a>. Thank you!
          </p>
          <p>
            Made by <a href="https://luca-felix.com">Luca Félix</a>. <a href={`${REPO}/issues`}>Tell me</a> if it works with your chlorinator.
          </p>
        </Footer>
      </main>
    </div>
  )
}

