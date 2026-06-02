import React, { useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Activity,
  BatteryCharging,
  Bell,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Home,
  Lightbulb,
  Lock,
  Menu,
  Moon,
  Plug,
  Power,
  Shield,
  SlidersHorizontal,
  Snowflake,
  SunMedium,
  ThermometerSun,
  Unlock,
  Wifi,
} from 'lucide-react'
import './styles.css'

type View = 'Dashboard' | 'Rooms' | 'Scenes' | 'Schedule'
type DeviceType = 'light' | 'climate' | 'lock' | 'plug' | 'sensor'
type IconComponent = typeof Activity

type Device = {
  id: string
  name: string
  room: string
  type: DeviceType
  isOn: boolean
  value?: number
  unit?: string
  status: string
  offline?: boolean
}

type Scene = {
  id: string
  name: string
  tone: string
  icon: IconComponent
  description: string
  targets: Array<Pick<Device, 'id'> & Partial<Device>>
}

type ScheduleItem = {
  id: string
  time: string
  title: string
  detail: string
  repeat: string
  enabled: boolean
}

const seedDevices: Device[] = [
  { id: 'kitchen-pendants', name: 'Pendant lights', room: 'Kitchen', type: 'light', isOn: true, value: 72, unit: '%', status: 'Warm white' },
  { id: 'living-climate', name: 'Climate', room: 'Living Room', type: 'climate', isOn: true, value: 21.5, unit: 'C', status: 'Eco cooling' },
  { id: 'front-lock', name: 'Front door', room: 'Entry', type: 'lock', isOn: true, status: 'Locked' },
  { id: 'garage-plug', name: 'Garage plug', room: 'Garage', type: 'plug', isOn: false, value: 0, unit: 'W', status: 'Idle' },
  { id: 'bedroom-lamps', name: 'Bedside lamps', room: 'Bedroom', type: 'light', isOn: false, value: 0, unit: '%', status: 'Off' },
  { id: 'hall-sensor', name: 'Hallway motion', room: 'Hallway', type: 'sensor', isOn: true, status: 'Clear' },
]

const scenes: Scene[] = [
  {
    id: 'morning',
    name: 'Good Morning',
    tone: 'Comfort',
    icon: SunMedium,
    description: 'Brighten the kitchen and bring climate to a comfortable start.',
    targets: [
      { id: 'kitchen-pendants', isOn: true, value: 86, status: 'Bright warm' },
      { id: 'living-climate', isOn: true, value: 21.5, status: 'Comfort' },
      { id: 'bedroom-lamps', isOn: false, value: 0, status: 'Off' },
    ],
  },
  {
    id: 'away',
    name: 'Away',
    tone: 'Security',
    icon: Shield,
    description: 'Secure doors, reduce lighting, and lower energy demand.',
    targets: [
      { id: 'kitchen-pendants', isOn: false, value: 0, status: 'Off' },
      { id: 'bedroom-lamps', isOn: false, value: 0, status: 'Off' },
      { id: 'front-lock', isOn: true, status: 'Locked' },
      { id: 'garage-plug', isOn: false, value: 0, status: 'Idle' },
    ],
  },
  {
    id: 'movie',
    name: 'Movie Night',
    tone: 'Relax',
    icon: Moon,
    description: 'Dim lights, keep climate quiet, and keep perimeter security armed.',
    targets: [
      { id: 'kitchen-pendants', isOn: true, value: 24, status: 'Dimmed' },
      { id: 'bedroom-lamps', isOn: true, value: 18, status: 'Soft glow' },
      { id: 'living-climate', isOn: true, value: 20.5, status: 'Quiet cooling' },
    ],
  },
  {
    id: 'sleep',
    name: 'Sleep',
    tone: 'Night',
    icon: Lock,
    description: 'Turn shared spaces down and confirm the home is secured.',
    targets: [
      { id: 'kitchen-pendants', isOn: false, value: 0, status: 'Off' },
      { id: 'bedroom-lamps', isOn: true, value: 10, status: 'Night light' },
      { id: 'front-lock', isOn: true, status: 'Locked' },
    ],
  },
]

const seedSchedule: ScheduleItem[] = [
  { id: 'morning-auto', time: '6:30 AM', title: 'Good Morning', detail: 'Kitchen lights and climate preheat', repeat: 'Weekdays', enabled: true },
  { id: 'away-auto', time: '8:45 AM', title: 'Away Mode', detail: 'Lock doors, reduce climate, arm sensors', repeat: 'Weekdays', enabled: true },
  { id: 'evening-auto', time: '7:00 PM', title: 'Evening Settle', detail: 'Living room lights to 55%', repeat: 'Daily', enabled: true },
  { id: 'sleep-auto', time: '10:30 PM', title: 'Sleep', detail: 'Dim bedroom and secure entry', repeat: 'Daily', enabled: false },
]

const navItems: Array<[View, IconComponent]> = [
  ['Dashboard', Activity],
  ['Rooms', SlidersHorizontal],
  ['Scenes', Moon],
  ['Schedule', CalendarClock],
]

const deviceIcon: Record<DeviceType, IconComponent> = {
  light: Lightbulb,
  climate: ThermometerSun,
  lock: Lock,
  plug: Plug,
  sensor: Shield,
}

function App() {
  const [activeView, setActiveView] = useState<View>('Dashboard')
  const [homeMode, setHomeMode] = useState<'Home' | 'Away'>('Home')
  const [showMobileNav, setShowMobileNav] = useState(false)
  const [devices, setDevices] = useState(seedDevices)
  const [schedule, setSchedule] = useState(seedSchedule)
  const [activity, setActivity] = useState([
    'Morning comfort scene completed',
    'Front door locked automatically',
    'Living Room climate adjusted to 21.5 C',
    'Garage plug entered idle mode',
  ])

  const rooms = useMemo(() => Array.from(new Set(devices.map((device) => device.room))), [devices])
  const nextAutomation = useMemo(() => getNextAutomation(schedule), [schedule])
  const summary = useMemo(() => {
    const activeDevices = devices.filter((device) => device.isOn).length
    const secured = devices.filter((device) => device.type === 'lock' || device.type === 'sensor').every((device) => device.isOn)
    const energyWatts = 760 + devices.reduce((total, device) => total + (device.isOn ? deviceEnergy(device) : 0), 0)
    const climateDevice = devices.find((device) => device.type === 'climate')
    const climate = climateDevice?.isOn ? `${climateDevice.value ?? 21} C` : 'Off'
    const onlineDevices = devices.filter((device) => !device.offline).length

    return { activeDevices, climate, energyWatts, onlineDevices, secured }
  }, [devices])

  function addActivity(message: string) {
    setActivity((current) => [message, ...current].slice(0, 6))
  }

  function updateDevice(id: string, patch: Partial<Device>, reason: string) {
    setDevices((current) =>
      current.map((device) => {
        if (device.id !== id || device.offline) return device
        return { ...device, ...patch }
      })
    )
    addActivity(reason)
  }

  function runScene(scene: Scene) {
    setDevices((current) =>
      current.map((device) => {
        const target = scene.targets.find((candidate) => candidate.id === device.id)
        return target && !device.offline ? { ...device, ...target } : device
      })
    )
    setHomeMode(scene.id === 'away' ? 'Away' : 'Home')
    addActivity(`${scene.name} scene ran across ${scene.targets.length} devices`)
  }

  function toggleSchedule(id: string) {
    setSchedule((current) =>
      current.map((item) => (item.id === id ? { ...item, enabled: !item.enabled } : item))
    )
    const item = schedule.find((candidate) => candidate.id === id)
    if (item) addActivity(`${item.title} schedule ${item.enabled ? 'paused' : 'enabled'}`)
  }

  return (
    <main className="app-shell">
      <aside className="sidebar" aria-label="Main navigation">
        <div className="brand-mark">
          <Home size={22} aria-hidden="true" />
          <span>Aura Home</span>
        </div>
        <Navigation activeView={activeView} setActiveView={setActiveView} />
      </aside>

      <section className="workspace">
        <header className="topbar">
          <button
            className="icon-button compact-menu"
            onClick={() => setShowMobileNav((current) => !current)}
            aria-expanded={showMobileNav}
            aria-controls="mobile-navigation"
            aria-label="Toggle navigation"
          >
            <Menu size={20} />
          </button>
          <div>
            <p className="eyebrow">Smart home command center</p>
            <h1>Everything important is steady.</h1>
          </div>
          <button className="mode-toggle" onClick={() => setHomeMode(homeMode === 'Home' ? 'Away' : 'Home')}>
            <Power size={18} aria-hidden="true" />
            <span>{homeMode}</span>
          </button>
        </header>

        <div className={showMobileNav ? 'mobile-nav open' : 'mobile-nav'} id="mobile-navigation">
          <Navigation activeView={activeView} setActiveView={setActiveView} />
        </div>

        {activeView === 'Dashboard' && (
          <Dashboard
            activity={activity}
            devices={devices}
            homeMode={homeMode}
            nextAutomation={nextAutomation}
            schedule={schedule}
            summary={summary}
            setActiveView={setActiveView}
          />
        )}

        {activeView === 'Rooms' && (
          <RoomsView
            devices={devices}
            rooms={rooms}
            updateDevice={updateDevice}
          />
        )}

        {activeView === 'Scenes' && (
          <ScenesView runScene={runScene} />
        )}

        {activeView === 'Schedule' && (
          <ScheduleView schedule={schedule} toggleSchedule={toggleSchedule} />
        )}
      </section>
    </main>
  )
}

function Navigation({ activeView, setActiveView }: { activeView: View; setActiveView: (view: View) => void }) {
  return (
    <nav>
      {navItems.map(([label, Icon]) => (
        <button className={label === activeView ? 'nav-item active' : 'nav-item'} key={label} onClick={() => setActiveView(label)}>
          <Icon size={18} aria-hidden="true" />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  )
}

function Dashboard({
  activity,
  devices,
  homeMode,
  nextAutomation,
  schedule,
  setActiveView,
  summary,
}: {
  activity: string[]
  devices: Device[]
  homeMode: 'Home' | 'Away'
  nextAutomation?: ScheduleItem
  schedule: ScheduleItem[]
  setActiveView: (view: View) => void
  summary: { activeDevices: number; climate: string; energyWatts: number; onlineDevices: number; secured: boolean }
}) {
  return (
    <>
      <section className="hero-panel" aria-label="Home status summary">
        <div className="hero-copy">
          <div className="status-pill">
            <Wifi size={16} aria-hidden="true" />
            <span>{summary.onlineDevices} devices online</span>
          </div>
          <h2>{homeMode === 'Home' ? 'Home mode is balancing comfort and efficiency.' : 'Away mode is securing the property.'}</h2>
          <p>Security, energy, and climate are visible from one calm surface with no backend dependency.</p>
        </div>
        <div className="home-visual" aria-hidden="true">
          <div className="roof" />
          <div className="house-grid">
            <span className={devices.find((device) => device.id === 'kitchen-pendants')?.isOn ? 'room lit' : 'room idle'} />
            <span className="room cool" />
            <span className={summary.secured ? 'room secure' : 'room idle'} />
            <span className={devices.find((device) => device.id === 'bedroom-lamps')?.isOn ? 'room lit' : 'room idle'} />
          </div>
        </div>
      </section>

      <section className="metrics-grid" aria-label="Key metrics">
        <Metric icon={CheckCircle2} label="Active devices" value={summary.activeDevices.toString()} detail={`of ${devices.length} tracked`} />
        <Metric icon={BatteryCharging} label="Energy load" value={`${summary.energyWatts} W`} detail="estimated live demand" />
        <Metric icon={Shield} label="Security" value={summary.secured ? 'Armed' : 'Review'} detail="doors and sensors clear" />
        <Metric icon={Snowflake} label="Climate" value={summary.climate} detail={summary.climate === 'Off' ? 'system idle' : 'living room target'} />
      </section>

      <section className="content-grid">
        <div className="panel large-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Rooms</p>
              <h3>Primary devices</h3>
            </div>
            <button className="text-button" onClick={() => setActiveView('Rooms')}>
              View rooms
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
          <div className="device-list">
            {devices.map((device) => (
              <DeviceRow key={device.id} device={device} />
            ))}
          </div>
        </div>

        <div className="side-stack">
          <SchedulePanel schedule={schedule} nextAutomation={nextAutomation} />
          <ActivityPanel activity={activity} />
        </div>
      </section>
    </>
  )
}

function RoomsView({
  devices,
  rooms,
  updateDevice,
}: {
  devices: Device[]
  rooms: string[]
  updateDevice: (id: string, patch: Partial<Device>, reason: string) => void
}) {
  return (
    <section className="rooms-grid">
      {rooms.map((room) => {
        const roomDevices = devices.filter((device) => device.room === room)
        const activeCount = roomDevices.filter((device) => device.isOn).length

        return (
          <article className="panel room-panel" key={room}>
            <div className="section-heading">
              <div>
                <p className="eyebrow">{activeCount} active</p>
                <h3>{room}</h3>
              </div>
              <button
                className="text-button"
                onClick={() => roomDevices.forEach((device) => {
                  if (device.type !== 'lock' && device.type !== 'sensor') {
                    updateDevice(device.id, { isOn: false, value: device.type === 'light' ? 0 : device.value, status: 'Off' }, `${room} all-off command sent`)
                  }
                })}
              >
                All off
              </button>
            </div>
            <div className="control-stack">
              {roomDevices.map((device) => (
                <DeviceControl key={device.id} device={device} updateDevice={updateDevice} />
              ))}
            </div>
          </article>
        )
      })}
    </section>
  )
}

function DeviceControl({
  device,
  updateDevice,
}: {
  device: Device
  updateDevice: (id: string, patch: Partial<Device>, reason: string) => void
}) {
  const Icon = deviceIcon[device.type]
  const disabled = Boolean(device.offline)
  const canSlide = device.type === 'light' || device.type === 'climate'

  function toggle() {
    const isOn = !device.isOn
    const status = device.type === 'lock' ? (isOn ? 'Locked' : 'Unlocked') : isOn ? 'On' : 'Off'
    updateDevice(device.id, { isOn, status, value: device.type === 'light' && !isOn ? 0 : device.value }, `${device.name} ${status.toLowerCase()}`)
  }

  return (
    <article className={disabled ? 'control-card disabled' : 'control-card'}>
      <div className="control-head">
        <div className={device.isOn ? 'device-icon on' : 'device-icon'}>
          {device.type === 'lock' && !device.isOn ? <Unlock size={19} aria-hidden="true" /> : <Icon size={19} aria-hidden="true" />}
        </div>
        <div>
          <strong>{device.name}</strong>
          <span>{device.status}</span>
        </div>
        <button className={device.isOn ? 'switch on' : 'switch'} onClick={toggle} disabled={disabled} aria-label={`Toggle ${device.name}`}>
          <span />
        </button>
      </div>

      {canSlide && (
        <label className="slider-row">
          <span>{device.type === 'climate' ? 'Target' : 'Brightness'}</span>
          <input
            type="range"
            min={device.type === 'climate' ? 17 : 0}
            max={device.type === 'climate' ? 25 : 100}
            step={device.type === 'climate' ? 0.5 : 1}
            value={device.value ?? 0}
            disabled={disabled || !device.isOn}
            onChange={(event) => {
              const value = Number(event.target.value)
              updateDevice(device.id, { value, status: device.type === 'climate' ? 'Manual target' : value > 0 ? 'Adjusted' : 'Off', isOn: value > 0 }, `${device.name} set to ${value}${device.unit ?? ''}`)
            }}
          />
          <strong>{device.value ?? 0}{device.unit}</strong>
        </label>
      )}
    </article>
  )
}

function ScenesView({ runScene }: { runScene: (scene: Scene) => void }) {
  return (
    <section className="scene-grid">
      {scenes.map((scene) => {
        const Icon = scene.icon

        return (
          <article className="panel scene-card" key={scene.id}>
            <div className="scene-icon">
              <Icon size={24} aria-hidden="true" />
            </div>
            <p className="eyebrow">{scene.tone}</p>
            <h3>{scene.name}</h3>
            <p>{scene.description}</p>
            <div className="target-list">
              {scene.targets.map((target) => (
                <span key={target.id}>{target.id.replace(/-/g, ' ')}</span>
              ))}
            </div>
            <button className="primary-action" onClick={() => runScene(scene)}>
              Run scene
            </button>
          </article>
        )
      })}
    </section>
  )
}

function ScheduleView({ schedule, toggleSchedule }: { schedule: ScheduleItem[]; toggleSchedule: (id: string) => void }) {
  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Schedule</p>
          <h3>Upcoming automations</h3>
        </div>
        <CalendarClock size={20} aria-hidden="true" />
      </div>
      <div className="schedule-table">
        {schedule.map((item) => (
          <article className="schedule-row" key={item.id}>
            <strong>{item.time}</strong>
            <div>
              <span>{item.title}</span>
              <p>{item.detail}</p>
            </div>
            <span className="repeat-pill">{item.repeat}</span>
            <button className={item.enabled ? 'switch on' : 'switch'} onClick={() => toggleSchedule(item.id)} aria-label={`Toggle ${item.title} schedule`}>
              <span />
            </button>
          </article>
        ))}
      </div>
    </section>
  )
}

function SchedulePanel({ schedule, nextAutomation }: { schedule: ScheduleItem[]; nextAutomation?: ScheduleItem }) {
  return (
    <div className="panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Next automations</p>
          <h3>{nextAutomation ? nextAutomation.title : 'Nothing enabled'}</h3>
        </div>
        <Bell size={19} aria-hidden="true" />
      </div>
      <div className="schedule-list">
        {schedule.slice(0, 3).map((item) => (
          <div className={item.enabled ? 'schedule-item' : 'schedule-item muted'} key={item.time}>
            <strong>{item.time}</strong>
            <span>{item.title}</span>
            <p>{item.detail}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function ActivityPanel({ activity }: { activity: string[] }) {
  return (
    <div className="panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Activity</p>
          <h3>Recent changes</h3>
        </div>
        <Activity size={19} aria-hidden="true" />
      </div>
      <ul className="activity-list">
        {activity.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  )
}

function Metric({ icon: Icon, label, value, detail }: { icon: IconComponent; label: string; value: string; detail: string }) {
  return (
    <article className="metric-card">
      <Icon size={21} aria-hidden="true" />
      <span>{label}</span>
      <strong>{value}</strong>
      <p>{detail}</p>
    </article>
  )
}

function DeviceRow({ device }: { device: Device }) {
  const Icon = deviceIcon[device.type]

  return (
    <article className="device-row">
      <div className={device.isOn ? 'device-icon on' : 'device-icon'}>
        {device.type === 'lock' && !device.isOn ? <Unlock size={19} aria-hidden="true" /> : <Icon size={19} aria-hidden="true" />}
      </div>
      <div>
        <strong>{device.name}</strong>
        <span>{device.room}</span>
      </div>
      <div className="device-state">
        <span>{device.status}</span>
        {device.value !== undefined && <strong>{device.value}{device.unit}</strong>}
      </div>
    </article>
  )
}

function deviceEnergy(device: Device) {
  if (device.type === 'light') return Math.round((device.value ?? 50) * 0.7)
  if (device.type === 'climate') return 210
  if (device.type === 'plug') return device.value ?? 80
  return 12
}

function getNextAutomation(schedule: ScheduleItem[]) {
  const enabled = schedule.filter((item) => item.enabled)
  if (enabled.length === 0) return undefined

  const now = new Date()
  const minutesNow = now.getHours() * 60 + now.getMinutes()
  const sorted = [...enabled].sort((left, right) => timeToMinutes(left.time) - timeToMinutes(right.time))
  return sorted.find((item) => timeToMinutes(item.time) >= minutesNow) ?? sorted[0]
}

function timeToMinutes(time: string) {
  const match = time.match(/^(\d{1,2}):(\d{2})\s(AM|PM)$/)
  if (!match) return 0

  const [, rawHour, rawMinute, period] = match
  const hour = Number(rawHour)
  const minute = Number(rawMinute)
  const hour24 = period === 'AM' ? hour % 12 : (hour % 12) + 12
  return hour24 * 60 + minute
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
