import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Crosshair,
  CircleDot,
  Bus,
  PawPrint,
  Bike,
  Download,
  Check,
  ChevronRight,
  HelpCircle,
  Footprints,
  Hourglass,
  Map as MapIcon,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import type { ExploreServices, ExploreSpeech } from './services'
import { startWorld } from './world'
import { exploreAudio } from './streetAudio'
import { encounters, places, type Area, type Encounter, type Line, type Point } from './lessons'
import { river, bridges } from './terrain'
import { avenues, cityBlocks, cityStart, roadWidth, streets } from './cityPlan'
import { groveStart, trails } from './park'
import { species } from './creatures'
import { range } from './wildlife'
import './village.css'

type Save = { done: string[]; area: Area; start: Point; caught: string[] }
type Panel = 'map' | 'book' | Encounter | null
const initial: Save = { done: [], area: 'grove', start: groveStart, caught: [] }
function load(key: string, progressStorage: ExploreServices['storage']): Save {
  try {
    const data = JSON.parse(progressStorage.getItem(key) || 'null')
    if (!data || !Array.isArray(data.done)) return initial
    // Older slots have no collection. Introduce the park once and keep learned phrases.
    const visited = Array.isArray(data.caught)
    const area: Area = visited && data.area === 'city' ? 'city' : 'grove'
    const start =
      visited &&
      data.area === area &&
      data.start &&
      Number.isFinite(data.start.x) &&
      Number.isFinite(data.start.z)
        ? data.start
        : area === 'city'
          ? cityStart
          : groveStart
    return {
      start,
      area,
      caught: visited ? species.filter((s) => data.caught.includes(s.id)).map((s) => s.id) : [],
      done: encounters.filter((e) => data.done.includes(e.id)).map((e) => e.id),
    }
  } catch {
    return initial
  }
}
function name(e: Encounter) {
  return e.role.split(' · ')[0]
}

function Atlas({
  area,
  here,
  done,
  caught,
  go,
}: {
  area: Area
  here: Point
  done: string[]
  caught: string[]
  go: (e: Encounter) => void
}) {
  const b = places[area],
    list = encounters.filter((e) => e.area === area)
  const stream = Array.from({ length: 55 }, (_, i) => river(i - 27) + ',' + (i - 27)).join(' ')
  return (
    <div className="bv-atlas">
      <div className={'bv-plan ' + area}>
        <svg viewBox={[-b.x, -b.z, 2 * b.x, 2 * b.z].join(' ')} aria-hidden>
          {area === 'grove' ? (
            <>
              {trails.map((d) => (
                <path key={d} d={d} stroke="#ffe0a2" strokeWidth="2" fill="none" />
              ))}
              <ellipse cx="-5.8" cy="-4.4" rx="5.7" ry="4.3" fill="#33adc4" />
              <rect x="6" y="-8" width="6" height="4" rx=".7" fill="#45606c" />
              {species
                .filter((s) => !caught.includes(s.id))
                .map((s) => (
                  <circle
                    key={s.id}
                    cx={s.x}
                    cy={s.z}
                    r=".86"
                    fill={s.coat}
                    stroke="#fff9e9"
                    strokeWidth=".35"
                  />
                ))}
            </>
          ) : area === 'city' ? (
            <>
              <rect x="-40" y="-29" width="80" height="58" fill="#efe6d5" />
              <rect x="-40" y="11" width="17" height="12" rx="1.5" fill="#a2c67b" />
              <circle cx="-31" cy="17" r="2.6" fill="#47b4cd" stroke="#fff9ed" strokeWidth=".6" />
              <rect x="-7" y="12.5" width="14" height="9" rx="2" fill="#a2c67b" />
              <rect x="-40" y="25" width="80" height="4" fill="#92d7da" />
              <g stroke="#97a6b0" strokeWidth={roadWidth}>
                {avenues.map((x) => (
                  <path key={x} d={'M' + x + ' -29V25'} />
                ))}
                {streets.map((z) => (
                  <path key={z} d={'M-40 ' + z + 'H40'} />
                ))}
              </g>
              <g stroke="white" strokeWidth=".36" strokeDasharray="1 .6">
                {avenues.map((x) => (
                  <path key={x} d={'M' + x + ' -29V25'} />
                ))}
                {streets.map((z) => (
                  <path key={z} d={'M-40 ' + z + 'H40'} />
                ))}
              </g>
              {cityBlocks.map((b) => (
                <rect
                  key={b.name}
                  x={b.x - b.width / 2}
                  y={b.front - b.depth}
                  width={b.width}
                  height={b.depth}
                  rx=".6"
                  fill={b.wall}
                  stroke={b.accent}
                  strokeWidth=".36"
                />
              ))}
              <rect x="7.5" y="-2.55" width="3.54" height="4" fill="#209677" rx=".7" />
            </>
          ) : area === 'village' ? (
            <>
              <g stroke="#fce4b0" strokeWidth="2.1">
                {bridges.map((z) => (
                  <path key={z} d={'M-36 ' + z + 'h72'} />
                ))}
                {[-22, -5, 17, 30].map((x) => (
                  <path key={x} d={'M' + x + ' -27v54'} />
                ))}
              </g>
              <polyline stroke="#62bfc6" strokeWidth="5" points={stream} fill="none" />
              {bridges.map((z) => (
                <rect key={z} x={river(z) - 4} y={z - 1} width={8} height={2} fill="#b17649" />
              ))}
              {[
                [-1, -7],
                [-12, -11],
                [-30, 7],
                [-28, -22],
                [24, -8],
                [24, 5],
                [25, 22],
                [-13, 22],
                [25, -22],
                [-28, 22],
                [0, 22],
                [13, -6],
                [-11, -22],
              ].map(([x, z]) => (
                <rect
                  key={x + ',' + z}
                  x={x - 3.5}
                  y={z - 2}
                  width={7}
                  height={4}
                  rx=".7"
                  fill="#6c8271"
                  stroke="#f6e8b6"
                  strokeWidth=".55"
                />
              ))}
            </>
          ) : (
            <>
              <ellipse cx="18" cy="6" rx="5" ry="7" fill="#5bbec1" />
              <path fill="#f3d9a2" d="M-3 -10h6v27h-6z" />
              <path fill="#b68641" d="M-10 -10l9 -12 10 12zM-25 -7l6 -10 6 10zM10 -9l7 -10 7 10z" />
            </>
          )}
          <circle cx={here.x} cy={here.z} r="1.25" fill="#e05b36" stroke="white" strokeWidth=".6" />
        </svg>
        {list.map((e, i) => (
          <button
            key={e.id}
            title={e.role}
            aria-label={'Visit ' + e.role}
            onClick={() => go(e)}
            style={{ left: 50 + (e.x * 50) / b.x + '%', top: 50 + (e.z * 50) / b.z + '%' }}
            className={done.includes(e.id) ? 'visited' : ''}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <div className="bv-list">
        {list.map((e, i) => (
          <button key={e.id} onClick={() => go(e)}>
            <b>{i + 1}</b>
            <span>{e.role}</span>
            {e.travel && (area === 'grove' ? <Bus size={15} /> : <Hourglass size={15} />)}
            {done.includes(e.id) ? <Check size={16} /> : <ChevronRight size={16} />}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function VillageExplore({
  slot,
  onMenu,
  services,
  speech,
}: {
  slot: number
  onMenu?: () => void
  services: ExploreServices
  speech: ExploreSpeech
}) {
  const {
    storage: progressStorage,
    isMuted: isMasterMuted,
    setMuted: setMasterMuted,
    audioDestination: masterAudioDestination,
    subscribeAudio: subscribeMasterAudio,
  } = services
  const key = 'taletalk-slot-' + slot + '-explore-v1'
  const [{ area, done, start, caught }, setSave] = useState(() => load(key, progressStorage))
  const errands = encounters.filter((e) => e.needs && done.includes(e.needs) && !done.includes(e.id))
  const [panel, setPanel] = useState<Panel>(null)
  const [guess, setGuess] = useState<Line>()
  const [answers, setAnswers] = useState<Line[]>([])
  const [hint, setHint] = useState(false)
  const [riding, setRiding] = useState(false)
  const [runEnabled, setRunEnabled] = useState(false)
  const sprintPreference = useRef(false)
  const ambience = useRef<ReturnType<typeof exploreAudio>>()
  const [photo, setPhoto] = useState('')
  const canRide = area === 'city' && done.includes('bike')
  const [near, setNear] = useState<Encounter>()
  const [dest, setDest] = useState<Encounter>()
  const [zone, setZone] = useState('')
  const [error, setError] = useState(false)
  const [muted, setMuted] = useState(isMasterMuted)
  const game = useRef<ReturnType<typeof startWorld> | null>(null)
  const host = useRef<HTMLDivElement>(null)
  const labels = useRef(new Map<string, HTMLElement>())
  const sound = useRef<AudioContext | null>(null)
  const requested = useRef<Line>()
  const [roman, setRoman] = useState(
    () => progressStorage.getItem('taletalk-romanisation-enabled') !== 'false',
  )
  useEffect(() => {
    const sync = (event: Event) => setRoman((event as CustomEvent<boolean>).detail)
    window.addEventListener('taletalk-romanisation-change', sync)
    return () => window.removeEventListener('taletalk-romanisation-change', sync)
  }, [])
  const { speak, cancel, enabled, toggle } = speech
  const place = places[area]
  const who = panel && typeof panel !== 'string' ? panel : null
  const won = who && guess === who.answer
  const required =
    who?.needs && !done.includes(who.needs) ? encounters.find((e) => e.id === who.needs) : undefined
  const say = (line: Line, next?: Line) => {
    if (!muted && enabled && window.speechSynthesis) speak(line[0], next ? () => speak(next[0]) : undefined)
  }
  const close = () => {
    requested.current = undefined
    setPhoto('')
    setPanel(null)
    cancel()
    game.current?.pause(false)
  }
  const go = (e: Encounter) => {
    close()
    game.current?.visit(e)
  }
  const cityReturn = useRef(area === 'city' ? start : cityStart)
  useEffect(() => {
    const audio = exploreAudio(services)
    ambience.current = audio
    return () => {
      audio.dispose()
      ambience.current = undefined
    }
  }, [services])
  useEffect(() => {
    ambience.current?.area(area === 'city')
  }, [area])
  useEffect(() => {
    ambience.current?.dialogue(!!who)
  }, [who])
  const saveRef = useRef({ area, done, start, caught })
  useEffect(() => {
    game.current?.setItems(done)
    saveRef.current = {
      area: area === 'grove' ? 'grove' : 'city',
      done,
      caught,
      start: area === 'city' || area === 'grove' ? start : cityReturn.current,
    }
    progressStorage.setItem(key, JSON.stringify(saveRef.current))
  }, [key, area, done, start, caught, progressStorage])

  useEffect(() => {
    const persist = () => {
      const save = saveRef.current
      if (game.current && area === save.area)
        progressStorage.setItem(key, JSON.stringify({ ...save, start: game.current.position() }))
    }
    let cancelled = false
    // Wait until the container has its dimensions before allocating the renderer.
    const request = requestAnimationFrame(() => {
      if (cancelled || !host.current) return
      try {
        game.current = startWorld(host.current, area, start, {
          labels: labels.current,
          caught: saveRef.current.caught,
          onCatch(id) {
            setSave((prev) => ({ ...prev, caught: [...prev.caught, id] }))
          },
          audio: ambience.current,
          onNear: setNear,
          onZone: setZone,
          onMoving: setDest,
          onTalk(e) {
            const options = [...e.other]
            options.splice(Math.floor(Math.random() * 3), 0, e.answer)
            setAnswers(options)
            setGuess(undefined)
            setHint(false)
            setPanel(e)
          },
        })
        game.current.setItems(saveRef.current.done)
        game.current.sprint(sprintPreference.current)
      } catch (err) {
        console.error('Unable to render Explore', err)
        setError(true)
      }
    })
    window.addEventListener('pagehide', persist)
    return () => {
      cancelled = true
      cancelAnimationFrame(request)
      window.removeEventListener('pagehide', persist)
      persist()
      game.current?.dispose()
      game.current = null
    }
    // Sprint changes are applied to the active world by the separate control.
  }, [area, start, key, progressStorage])
  useEffect(() => {
    game.current?.ride(riding)
  }, [riding])
  useEffect(
    () => subscribeMasterAudio(() => setMuted(isMasterMuted())),
    [subscribeMasterAudio, isMasterMuted],
  )
  useEffect(
    () => () => {
      cancel()
      void sound.current?.close()
      sound.current = null
    },
    [cancel],
  )
  useEffect(() => {
    if (muted || !enabled || !window.speechSynthesis) return
    if (requested.current) {
      speak(requested.current[0])
      requested.current = undefined
    } else if (who && !required) speak(who.greeting[0])
  }, [who, muted, enabled, required, speak])
  useEffect(() => {
    game.current?.pause(!!panel)
    const keys = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
      if (event.key === 'Escape') {
        event.preventDefault()
        if (panel) {
          cancel()
          setPanel(null)
        } else onMenu?.()
      } else if (!panel && canRide && event.code === 'KeyR') {
        event.preventDefault()
        setRiding((r) => !r)
      } else if (!who && (event.code === 'KeyM' || event.code === 'KeyB')) {
        const next = event.code === 'KeyM' ? 'map' : 'book'
        cancel()
        setPanel(panel === next ? null : next)
      }
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  }, [panel, who, canRide, cancel, onMenu])

  function chime(bell: boolean) {
    if (muted || !window.AudioContext) return
    const ctx = sound.current ?? (sound.current = new AudioContext())
    if (ctx.state === 'suspended') void ctx.resume()
    const out = masterAudioDestination(ctx)
    const notes = bell ? [329.63, 329.63, 329.63] : [659.25, 987.77]
    notes.forEach((f, i) => {
      const t = ctx.currentTime + i * (bell ? 0.57 : 0.105)
      for (const ratio of [1, 2.01, 3.98]) {
        const osc = ctx.createOscillator(),
          gain = ctx.createGain()
        osc.frequency.value = f * ratio
        gain.gain.setValueAtTime(0.0001, t)
        gain.gain.exponentialRampToValueAtTime(0.079 / ratio, t + 0.012)
        gain.gain.exponentialRampToValueAtTime(0.0001, t + (bell ? 2 : 0.62))
        osc.connect(gain)
        gain.connect(out)
        osc.start(t)
        osc.stop(t + 2.1)
      }
    })
  }
  function answer(e: Encounter, line: Line) {
    setGuess(line)
    say(line, line === e.answer ? e.reply : undefined)
    if (line === e.answer) {
      if (e.id === 'bell') game.current?.ringBell()
      if (e.id === 'coffee') game.current?.takeaway()
      if (e.id === 'park') setPhoto(game.current?.portrait() ?? '')
      chime(e.id === 'bell')
      if (!done.includes(e.id)) setSave((s) => ({ ...s, done: [...s.done, e.id] }))
    }
  }
  function travel(destination?: Area) {
    close()
    if (!destination) return
    setRiding(false)
    if (area === 'city') cityReturn.current = game.current?.position() ?? cityStart
    setNear(undefined)
    setDest(undefined)
    setZone('')
    setSave({
      area: destination,
      done,
      caught,
      start:
        destination === 'grove'
          ? groveStart
          : destination === 'city'
            ? cityReturn.current
            : destination === 'egypt'
              ? { x: 0, z: 0.6 }
              : { x: 13, z: 0.7 },
    })
  }
  const scriptToggle = (
    <button
      className="bv-script"
      aria-pressed={roman}
      onClick={() => {
        progressStorage.setItem('taletalk-romanisation-enabled', String(!roman))
        window.dispatchEvent(new CustomEvent('taletalk-romanisation-change', { detail: !roman }))
      }}
    >
      {roman ? 'Hide romanisation' : 'Show romanisation'}
    </button>
  )
  const listen = (line: Line) => (
    <button
      className="bv-listen"
      type="button"
      aria-label={'Listen to ' + line[0]}
      title={muted ? 'Unmute game audio' : enabled ? 'Listen' : 'Enable voices'}
      onClick={() => {
        if (!muted && enabled) {
          say(line)
          return
        }
        requested.current = line
        if (muted) setMasterMuted(false)
        if (!enabled) toggle()
      }}
    >
      {enabled && !muted ? <Volume2 size={18} /> : <VolumeX size={18} />}
    </button>
  )
  const phrase = (line: Line) => (
    <div className="bv-phrase">
      <div>
        <strong lang="ko">{line[0]}</strong>
        {roman && <small>{line[1]}</small>}
        <span>{line[2]}</span>
      </div>
      {listen(line)}
    </div>
  )
  return (
    <main data-word-guide-exclude className="bv-game" aria-label="Journey">
      <div ref={host} className="bv-view" key={area} />
      {error && (
        <div className="bv-error">
          This 3D area needs WebGL 2. Turn on hardware acceleration and reopen Explore.
        </div>
      )}
      <div className="bv-labels" hidden={!!panel || !zone}>
        {encounters
          .filter((e) => e.area === area)
          .map((e) => (
            <button
              key={e.id}
              ref={(el) => {
                if (el) labels.current.set(e.id, el)
                else labels.current.delete(e.id)
              }}
              aria-label={e.role}
              title={e.role}
              className={'bv-pin' + (e.travel ? ' portal' : '') + (near?.id === e.id ? ' close' : '')}
              onClick={() => go(e)}
            >
              {done.includes(e.id) ? (
                <Check size={14} />
              ) : e.travel ? (
                area === 'grove' ? (
                  <Bus size={14} />
                ) : (
                  <Hourglass size={14} />
                )
              ) : e.look === 'object' ? (
                <MapPin size={14} />
              ) : (
                <MessageCircle size={14} />
              )}
              <span lang="ko">{e.name}</span>
            </button>
          ))}
      </div>
      <header className="bv-header">
        <div className="bv-place">
          {onMenu && (
            <button aria-label="Back to menu" title="Back to menu" onClick={onMenu}>
              <ArrowLeft size={21} />
            </button>
          )}
          <div>
            <small>
              {place.ko} <i /> {place.title}
            </small>
            <strong>{zone || place.title}</strong>
          </div>
        </div>
        <nav>
          <button
            aria-label={muted ? 'Unmute game audio' : 'Mute game audio'}
            title={muted ? 'Unmute game audio' : 'Mute game audio'}
            onClick={() => setMasterMuted(!muted)}
          >
            {muted ? <VolumeX size={19} /> : <Volume2 size={19} />}
          </button>
          <button title="Map (M)" aria-label="Map" onClick={() => setPanel('map')}>
            <MapIcon size={20} />
            <span>Map</span>
          </button>
          <button title="Phrasebook (B)" aria-label="Phrasebook" onClick={() => setPanel('book')}>
            <BookOpen size={20} />
            <span>Phrasebook</span>
            <em>
              {done.length}/{encounters.length}
            </em>
          </button>
        </nav>
      </header>
      {!panel && (
        <footer className={'bv-foot' + (area === 'grove' ? ' bv-park' : '')}>
          {area === 'grove' && (
            <div className="bv-tools">
              <button
                aria-label="Shoot"
                title="Shoot the nearest creature or click one to aim"
                aria-keyshortcuts="Space"
                onClick={() => game.current?.hunt?.autoFire()}
              >
                <Crosshair size={19} /> Shoot <kbd>Space</kbd>
              </button>
              <button
                aria-label="Throw ball"
                title="Catch a weakened creature"
                aria-keyshortcuts="F"
                onClick={() => game.current?.hunt?.capture()}
              >
                <CircleDot size={19} /> Throw ball <kbd>F</kbd>
              </button>
              <button aria-label="Creature collection" onClick={() => setPanel('map')}>
                <PawPrint size={17} />
                {caught.length}/{species.length}
              </button>
            </div>
          )}
          <div className="bv-help">
            {dest ? (
              <>
                <Footprints size={18} />
                {riding ? 'Cycling' : 'Walking'} to {name(dest)}
                <button aria-label="Stop walking" onClick={() => game.current?.stop()}>
                  <X size={16} />
                </button>
              </>
            ) : near ? (
              <button className="bv-talk" onClick={() => go(near)}>
                <kbd>E</kbd>
                {near.look === 'object' ? 'Use' : 'Talk to'} {name(near)} <ChevronRight size={18} />
              </button>
            ) : area === 'grove' ? (
              <>
                {caught.length === species.length ? (
                  'All six caught! Take the bus to Seoul.'
                ) : (
                  <>
                    <span className="bv-desktop">
                      WASD to move <i /> Right-click to fire <i />
                    </span>{' '}
                    {window.matchMedia('(pointer:coarse)').matches
                      ? 'Tap a creature to shoot'
                      : 'Click a creature to shoot'}{' '}
                    · {range} m
                  </>
                )}
              </>
            ) : (
              <>
                <span className="bv-desktop">
                  <kbd>WASD</kbd> Move <i /> <kbd>E</kbd> Interact <i />
                </span>
                <Footprints size={17} />{' '}
                {window.matchMedia('(pointer:coarse)').matches
                  ? riding
                    ? 'Tap to ride or talk'
                    : 'Tap to walk or talk'
                  : riding
                    ? 'Click to ride or talk'
                    : 'Click to walk or talk'}
              </>
            )}
          </div>
          {canRide && (
            <button
              className="bv-bike"
              aria-label={riding ? 'Get off' : 'Ride'}
              aria-keyshortcuts="R"
              aria-pressed={riding}
              title="Toggle bicycle (R)"
              onClick={() => setRiding(!riding)}
            >
              <Bike size={21} />
              {riding ? 'Get off' : 'Ride'}
              <kbd>R</kbd>
            </button>
          )}
          <div className="bv-zoom">
            {!riding && (
              <button
                className="bv-sprint"
                title="Sprint (hold Shift or toggle)"
                aria-label="Sprint"
                aria-pressed={runEnabled}
                onClick={() => {
                  const next = !runEnabled
                  sprintPreference.current = next
                  setRunEnabled(next)
                  game.current?.sprint(next)
                }}
              >
                <Footprints size={18} />
              </button>
            )}
            <button aria-label="Zoom out" onClick={() => game.current?.scale(0.86)}>
              <Minus size={17} />
            </button>
            <button aria-label="Zoom in" onClick={() => game.current?.scale(1 / 0.86)}>
              <Plus size={17} />
            </button>
          </div>
        </footer>
      )}
      {panel && (
        <div
          className={'bv-shade' + (who ? ' chat' : '')}
          onClick={(ev) => {
            if (ev.target === ev.currentTarget) close()
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={who?.role ?? (panel === 'map' ? 'Map' : 'Phrasebook')}
            className="bv-card"
          >
            <div className="bv-heading">
              <div>
                {who ? (
                  <>
                    <span className="bv-name" style={{ background: who.coat }} lang="ko">
                      {who.name}
                    </span>
                    {who.role}
                  </>
                ) : panel === 'map' ? (
                  <>
                    <MapIcon size={22} />
                    {place.title}
                  </>
                ) : (
                  <>
                    <BookOpen size={21} />
                    Phrasebook · {done.length}/{encounters.length}
                  </>
                )}
              </div>
              <button autoFocus onClick={close} aria-label="Close">
                <X size={20} />
              </button>
            </div>
            {who && scriptToggle}
            {panel === 'map' && (
              <>
                <p>Choose a stop to {riding ? 'cycle' : 'walk'} there. The orange dot marks your position.</p>
                {area === 'village' &&
                  errands.map((e) => (
                    <button className="bv-errand" key={e.id} onClick={() => go(e)}>
                      <Footprints size={15} /> Take {e.id === 'pier' ? 'water' : 'an apple'} to {name(e)}{' '}
                      <ChevronRight size={14} />
                    </button>
                  ))}
                {area === 'city' && (
                  <button className="bv-errand" onClick={() => travel('grove')}>
                    <MapPin size={16} /> Visit Lotus Park <ChevronRight size={16} />
                  </button>
                )}
                {area !== 'city' && (
                  <button className="bv-errand" onClick={() => travel('city')}>
                    {area === 'grove' ? <MapPin size={16} /> : <Hourglass size={16} />}
                    {area === 'grove' ? 'Go to Seoul' : 'Return to present-day Seoul'}
                    <ChevronRight size={16} />
                  </button>
                )}
                <Atlas
                  area={area}
                  caught={caught}
                  done={done}
                  go={go}
                  here={game.current?.position() ?? start}
                />
                {area === 'grove' && (
                  <section className="bv-collection">
                    <div>
                      <strong>
                        Park creatures · {caught.length}/{species.length}
                      </strong>
                      {scriptToggle}
                    </div>
                    <p>
                      {caught.length === species.length
                        ? 'All six caught. Choose a creature to hear its Korean name.'
                        : 'Pick a creature to walk to its coloured dot. Shoot until it says Ready, then throw a ball.'}
                    </p>
                    <div className="bv-species">
                      {species.map((s) => {
                        const found = caught.includes(s.id)
                        return (
                          <button
                            key={s.id}
                            className={found ? 'found' : ''}
                            aria-label={(found ? 'Caught ' : 'Find ') + s.id}
                            onClick={() => {
                              if (!found) {
                                close()
                                game.current?.walkTo({ x: s.x + 1.93, z: s.z })
                              }
                              say([s.ko, s.reading, s.id])
                            }}
                          >
                            <span style={{ background: s.coat }}>
                              {found ? <Check size={16} /> : <Footprints size={15} />}
                            </span>
                            <span>
                              <strong lang="ko">{s.ko}</strong> {roman && <small>{s.reading}</small>}
                              <small>{s.id}</small>
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </section>
                )}
              </>
            )}
            {panel === 'book' && (
              <div className="bv-book">
                {scriptToggle}
                {done.length === 0 && (
                  <>
                    <p>Talk to someone to collect your first Korean phrase.</p>
                    <button className="bv-next" onClick={() => setPanel('map')}>
                      Find people <MapIcon size={18} />
                    </button>
                  </>
                )}
                {done
                  .map((id) => encounters.find((e) => e.id === id)!)
                  .map((e) => (
                    <div key={e.id}>
                      <small>
                        {places[e.area].title} · {e.role}
                      </small>
                      {phrase(e.answer)}
                    </div>
                  ))}
              </div>
            )}
            {who &&
              (required ? (
                <>
                  <p>
                    Visit {required.role} first.{' '}
                    {who.id === 'pier' ? 'Jun needs a bottle of water.' : 'Bomi is looking for an apple.'}
                  </p>
                  <button className="bv-next" onClick={() => go(required)}>
                    <Footprints size={17} /> Walk to {name(required)}
                  </button>
                </>
              ) : won ? (
                <>
                  <div className="bv-your-line">
                    <span lang="ko">{who.answer[0]}</span> {who.answer[2]} {listen(who.answer)}
                  </div>
                  {phrase(who.reply)}
                  <div className="bv-feedback">
                    <Check size={18} />
                    <span>
                      {who.id === 'apple' && done.includes('orchard')
                        ? '하나 means one. You’ve already delivered Bomi’s apple.'
                        : who.id === 'well' && done.includes('pier')
                          ? '물 means water. Jun already has his bottle.'
                          : who.reward}
                    </span>
                  </div>
                  {errands
                    .filter((e) => e.needs === who.id)
                    .map((e) => (
                      <button className="bv-errand" key={e.id} onClick={() => go(e)}>
                        <Footprints size={16} /> Deliver to {name(e)} <ChevronRight size={16} />
                      </button>
                    ))}
                  {photo && (
                    <a href={photo} download="Bomnae-Park.jpg" className="bv-photo">
                      <img src={photo} alt="Your souvenir with Junho by the fountain" />
                      <span>
                        <b lang="ko">서울 · 봄내 공원</b>
                        <span>
                          <Download size={15} /> Save photo
                        </span>
                      </span>
                    </a>
                  )}
                  {who.id === 'bike' && !riding && (
                    <button
                      className="bv-next"
                      onClick={() => {
                        setRiding(true)
                        close()
                      }}
                    >
                      <Bike size={18} />
                      Ride the bike
                    </button>
                  )}
                  <button className="bv-next" onClick={() => travel(who.travel)}>
                    {who.travel ? 'Travel to ' + places[who.travel].title : 'Keep exploring'}
                    <ArrowRight size={18} />
                  </button>
                  {who.id === 'museum' && (
                    <button className="bv-next" onClick={() => travel('egypt')}>
                      Travel to Ancient Egypt <ArrowRight size={18} />
                    </button>
                  )}
                  {who.travel && area !== 'city' && area !== 'grove' && (
                    <button className="bv-next" onClick={() => travel('city')}>
                      Return to present-day Seoul <ArrowRight size={18} />
                    </button>
                  )}
                </>
              ) : (
                <>
                  {phrase(who.greeting)}
                  <div className="bv-cue">
                    <strong>{who.cue}</strong>
                    <button onClick={() => setHint(!hint)} aria-pressed={hint}>
                      <HelpCircle size={15} /> {hint ? 'Hide meanings' : 'Hint'}
                    </button>
                  </div>
                  <div className="bv-choices">
                    {answers.map((line) => (
                      <button
                        key={line[0]}
                        onClick={() => answer(who, line)}
                        className={guess === line ? 'miss' : ''}
                      >
                        <b lang="ko">{line[0]}</b>
                        {roman && <small>{line[1]}</small>}
                        {hint && <span>{line[2]}</span>}
                      </button>
                    ))}
                  </div>
                  {guess && <p role="status">That means “{guess[2]}” Try again.</p>}
                </>
              ))}
          </section>
        </div>
      )}
    </main>
  )
}
