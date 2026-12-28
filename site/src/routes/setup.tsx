import { Link, createFileRoute } from '@tanstack/react-router'

import dashboard from '../../../home-assistant/dashboard.yaml?raw'
import poolPackage from '../../../home-assistant/pool-package.yaml?raw'
import swimBadge from '../../../home-assistant/swim-badge.yaml?raw'
import { CopyButton } from '../components/CopyButton'
import { Footer, PageTitle, REPO, Section, Warning } from '../components/Layout'
import { Photo } from '../components/Photo'
import { Toc, type Stop } from '../components/Toc'
import dashboardMoreSmall from '../images/dashboard-more-small.webp'
import dashboardMore from '../images/dashboard-more.webp'
import dashboardSmall from '../images/dashboard-small.webp'
import dashboardImage from '../images/dashboard.webp'
import swimCheck from '../images/swim-check.webp'
import swimChilly from '../images/swim-chilly.webp'
import swimCold from '../images/swim-cold.webp'
import swimGreat from '../images/swim-great.webp'
import swimNone from '../images/swim-none.webp'
import swimStorm from '../images/swim-storm.webp'
import { pageHead } from '../pageHead'

export const Route = createFileRoute('/setup')({
  head: () =>
    pageHead({
      path: '/setup',
      title: 'Zodiac eXPERT automations and dashboard for Home Assistant',
      heading: 'My Zodiac eXPERT setup in Home Assistant',
      description:
        'The Home Assistant automations and dashboard I use with my Zodiac eXPERT salt chlorinator: pump schedule, chlorine, pH and alerts, ready to copy.',
      published: '2026-12-28',
      image: '/og-setup.png',
      imageAlt: 'My Zodiac eXPERT setup: a Home Assistant dashboard with water values, controls and energy.',
    }),
  component: Setup,
})

const FILES = import.meta.glob<string>('../../../home-assistant/automations/*.yaml', { query: '?raw', import: 'default', eager: true })
const code = (name: string) => FILES[`../../../home-assistant/automations/${name}.yaml`]

const STOPS: Stop[] = [
  { id: 'before', label: 'What you need' },
  { id: 'helpers', label: 'Add the helpers', short: 'Helpers', step: 1 },
  { id: 'automations', label: 'Add the automations', short: 'Automations', step: 2 },
  { id: 'pump', label: 'Pump', sub: true },
  { id: 'safety', label: 'Safety', sub: true },
  { id: 'water', label: 'Water', sub: true },
  { id: 'needed', label: 'Needed by the others', sub: true },
  { id: 'dashboard', label: 'Add the dashboard', short: 'Dashboard', step: 3 },
  { id: 'badge', label: 'Swim badge', sub: true },
]

const INCLUDE = `homeassistant:
  packages:
    pool: !include pool-package.yaml
`

const GROUPS = [
  {
    id: 'pump',
    title: 'Pump',
    items: [
      ['schedule', 'Daily schedule', 'Runs the pump from 20:00 to 00:00. In the pool season it also runs from 07:00 to 11:00.'],
      ['pump-did-not-start', 'Pump did not start', 'Sends a message if the pump should be running but has used no power for 10 minutes.'],
      ['pump-left-running', 'Pump left running', 'Sends a message if the pump runs for 2 hours outside its schedule.'],
      ['frost-protection', 'Frost protection', 'Runs the pump at 1 °C or below, until it is 3 °C again.'],
      ['heatwave', 'Heatwave', 'If the forecast reaches 36 °C, the pump runs longer and chlorine goes to 100%.'],
    ],
  },
  {
    id: 'safety',
    title: 'Safety',
    items: [
      ['safety-stop', 'Safety stop', 'Sets the chlorine output to 0% if chlorine is made while the pump is not running, and sends a message.'],
      ['problem-alert', 'Problem alert', 'Sends a message about real problems, such as no water flow. A problem only counts after 5 minutes, so short false alarms stay quiet.'],
    ],
  },
  {
    id: 'water',
    title: 'Water',
    items: [
      ['chlorine-by-temperature', 'Chlorine by temperature', 'Sets the chlorine output 20 minutes after the pump starts. Warm water needs more chlorine.'],
      ['ph-drift', 'pH drift', 'Sends a message if pH is more than 0.3 away from its target for 2 hours.'],
      ['ph-minus-forecast', 'pH minus forecast', 'Learns how fast pH minus is used and sends a message about a week before the bucket is empty.'],
      ['low-salt', 'Low salt', 'Sends everyone a message when the salt drops below 4 g/L, home or not, because someone has to buy it.'],
      ['filter-check', 'Filter check', 'A clogged filter lowers the power of the pump. Sends a message after two nights at 6% below normal.'],
    ],
  },
  {
    id: 'needed',
    title: 'Needed by the others',
    items: [
      ['remember-readings', 'Remember readings', 'Saves pH, temperature and salt while the water circulates, so the dashboard has real values when the pump is off. Salt is only saved at 50% chlorine output or more.'],
      ['buttons', 'Buttons', 'Makes the buttons in the messages and on the dashboard work, such as “I refilled it”.'],
    ],
  },
] as const

const CHLORINE = [
  ['Below 10 °C', '0%'],
  ['10 to 15 °C', '20%'],
  ['15 to 20 °C', '30%'],
  ['20 to 24 °C', '50%'],
  ['24 to 28 °C', '70%'],
  ['28 °C or more', '90%'],
]

const BADGES = [
  [swimGreat, 116, 'Pool is great', 'Water from 24 °C, air from 20 °C, and no rain'],
  [swimChilly, 116, 'Pool is chilly', 'Water from 20 to 24 °C, or cooler air, or rain'],
  [swimCold, 111, 'Pool is cold', 'Water below 20 °C'],
  [swimStorm, 160, 'Storm, no swimming', 'Thunderstorm'],
  [swimCheck, 142, 'Check pool water', 'pH below 6.9 or above 7.7, a pH alarm, or no chlorine made for 2 days'],
  [swimNone, 136, 'Pool: no reading', 'No new reading for a day and a half'],
] as const

function Setup() {
  return (
    <div className="page">
      <Toc stops={STOPS} />
      <main>
        <header>
          <PageTitle>My Zodiac eXPERT setup in Home Assistant</PageTitle>
          <p className="lead">
            This is how I use the chlorinator at home. You do not need any of it for the <Link to="/">guide</Link>. Copy
            what you like and change it to fit your pool.
          </p>
          <a className="full" href={dashboardImage} data-name="Dashboard, top">
            <Photo eager src={dashboardImage} width={824} height={599} small={{ src: dashboardSmall, width: 400, height: 595 }} alt="A Home Assistant dashboard with water values, controls, the pH minus level and the energy use of the pump." caption="My pool page in Home Assistant." />
          </a>
        </header>

        <Section id="before" title="What you need">
          <ul className="plain">
            <li>The chlorinator in Home Assistant, as shown in the <Link to="/">guide</Link></li>
            <li>A smart switch for the pool pump: <code>switch.pool_pump</code></li>
            <li>A meter for its power in W and energy in kWh: <code>sensor.pool_pump_power</code> and <code>sensor.pool_pump_energy</code></li>
            <li>A weather service: <code>weather.forecast_home</code></li>
            <li>The Home Assistant app on your phone, for the messages</li>
            <li>For the dashboard: <a href="https://github.com/piitaya/lovelace-mushroom">Mushroom cards</a> from HACS</li>
          </ul>
          <p>
            If your entities have other names, replace the names after copying. Home Assistant can also put the room in
            front, for example <code>sensor.pool_pool_chlorinator_ph</code>.
          </p>
          <Warning>
            These automations switch the pump and change the chlorine output. Read them before you use them, and test
            each one. They are a help, not a safety system.
          </Warning>
        </Section>

        <Section id="helpers" step={1} title="Add the helpers">
          <p>The automations and the dashboard share some helpers, calculated sensors and one script for the messages.</p>
          <ol className="steps">
            <li>Save this as <code>/config/pool-package.yaml</code>:</li>
          </ol>
          <Code text={poolPackage} name="Pool package" />
          <ol className="steps" start={2}>
            <li>At the bottom of that file, under <code>people</code>, enter your own persons and phones. Messages can be in English or Portuguese.</li>
            <li>Add this to <code>configuration.yaml</code>:</li>
          </ol>
          <Code text={INCLUDE} name="Include lines" />
          <ol className="steps" start={4}>
            <li>Restart Home Assistant.</li>
            <li>Set these three helpers once:</li>
          </ol>
          <div className="table">
            <table>
              <thead><tr><th>Helper</th><th>Mine</th></tr></thead>
              <tbody>
                <tr><td>Pool Season Start</td><td>1 June</td></tr>
                <tr><td>Pool Season End</td><td>30 September</td></tr>
                <tr><td>Pool pH Minus Bucket Hours</td><td>15, the hours the pH pump runs until a full bucket is empty</td></tr>
              </tbody>
            </table>
          </div>
          <p>My pump uses about 700 W, so it counts as running above 300 W. If yours is much smaller, change 300 everywhere.</p>
        </Section>

        <Section id="automations" step={2} title="Add the automations">
          <p>
            In Home Assistant, go to <b>Settings</b>, <b>Automations &amp; scenes</b>, and create a new automation. Open
            the menu at the top right, choose <b>Edit in YAML</b>, and paste the code.
          </p>
          {GROUPS.map((g) => (
            <div key={g.id} id={g.id} className="group">
              <h3>{g.title}</h3>
              {g.items.map(([file, name, text]) => (
                <article key={file} className="card auto" data-copy={`Automation: ${name}`}>
                  <header>
                    <h4>{name}</h4>
                    <CopyButton text={code(file)} label="Copy" name={`Automation: ${name}`} />
                  </header>
                  <p>{text}</p>
                  {file === 'chlorine-by-temperature' && (
                    <div className="table">
                      <table>
                        <thead><tr><th>Water</th><th>Chlorine output</th></tr></thead>
                        <tbody>{CHLORINE.map(([t, c]) => <tr key={t}><td>{t}</td><td>{c}</td></tr>)}</tbody>
                      </table>
                    </div>
                  )}
                  <details>
                    <summary>Show the code</summary>
                    <div><pre tabIndex={0}><code>{code(file)}</code></pre></div>
                  </details>
                </article>
              ))}
            </div>
          ))}
          <p className="hint">The chlorine values are my own choice for my pool. Check your water with a test kit and adjust them.</p>
        </Section>

        <Section id="dashboard" step={3} title="Add the dashboard">
          <ol className="steps">
            <li>Go to <b>Settings</b>, <b>Dashboards</b>, and add a new, empty dashboard called <b>Pool</b>.</li>
            <li>Open it, press the pencil, then open the menu and choose <b>Raw configuration editor</b>.</li>
            <li>Replace everything with this:</li>
          </ol>
          <Code text={dashboard} name="Dashboard" />
          <p>Further down, it also shows the last week, the automations and details about the chlorinator:</p>
          <a className="full" href={dashboardMore} data-name="Dashboard, bottom">
            <Photo src={dashboardMore} width={824} height={603} small={{ src: dashboardMoreSmall, width: 400, height: 599 }} alt="Two graphs with pH and water temperature of the last week, a list of automations, and the current, voltage and hours of the chlorinator." />
          </a>
          <h3 id="badge">A badge for your main dashboard</h3>
          <p>It shows whether the pool is good for swimming. It looks at pH, chlorine, water temperature and the weather.</p>
          <div className="table badges">
            <table>
              <thead><tr><th>Badge</th><th>When</th></tr></thead>
              <tbody>
                {BADGES.map(([src, width, name, when]) => (
                  <tr key={name}><td><img src={src} width={width} height={36} alt={name} loading="lazy" /></td><td>{when}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <Code text={swimBadge} name="Swim badge" />
        </Section>

        <Footer>
          <p>All files are in the <a href={`${REPO}/tree/main/home-assistant`}>home-assistant folder</a> on GitHub.</p>
          <p>Made by <a href="https://luca-felix.com">Luca Félix</a>.</p>
        </Footer>
      </main>
    </div>
  )
}

function Code({ text, name }: { text: string; name: string }) {
  return (
    <div className="code card" data-copy={name}>
      <CopyButton text={text} label="Copy" name={name} />
      <pre tabIndex={0}><code>{text}</code></pre>
    </div>
  )
}
