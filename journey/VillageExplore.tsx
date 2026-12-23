import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Crosshair,
  CircleDot,
  Zap,
  HeartPulse,
  Send,
  ScrollText,
  Sparkles,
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
import { species, type Species } from './creatures'
import { exits, trailsByArea, wild, type Exit } from './routes'
import { quests, fragmentId, completedId } from './expeditions'
import { delays } from './wildlife'
import './village.css'

type Save = {
  beaten: string[]
  found: string[]
  done: string[]
  area: Area
  start: Point
  caught: string[]
  partner?: string
}
type Panel = 'team' | 'map' | 'book' | Encounter | null
const initial: Save = { beaten: [], found: [], done: [], area: 'grove', start: groveStart, caught: [] }
function load(key: string, progressStorage: ExploreServices['storage']): Save {
  try {
    const data = JSON.parse(progressStorage.getItem(key) || 'null')
    if (!data || !Array.isArray(data.done)) return initial
    // Older slots have no collection. Introduce the park once and keep learned phrases.
    const visited = Array.isArray(data.caught)
    const area: Area = visited && Object.hasOwn(places, data.area) ? data.area : 'grove'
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
      beaten: species
        .filter(
          (s) => data.caught?.includes(s.id) || (Array.isArray(data.beaten) && data.beaten.includes(s.id)),
        )
        .map((s) => s.id),
      found: Array.isArray(data.found) ? data.found.filter((k: unknown) => typeof k === 'string') : [],
      area,
      partner:
        visited && data.caught.includes(data.partner) && species.some((s) => s.id === data.partner)
          ? data.partner
          : undefined,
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
  found,
  done,
  caught,
  go,
  walk,
}: {
  area: Area
  found: string[]
  here: Point
  done: string[]
  caught: string[]
  go: (e: Encounter) => void
  walk: (e: Exit) => void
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
            </>
          ) : area === 'harbour' || area === 'ridge' ? (
            <>
              {area === 'harbour' ? (
                <>
                  <rect x="-25" y="-17" width="50" height="34" fill="#dfb587" />
                  <rect x="-25" y="9.5" width="50" height="8" fill="#3195aa" />
                  {[-14, 1, 14].map((x) => (
                    <rect key={x} x={x - 2} y="9.4" width="4" height="8" fill="#ae7351" />
                  ))}
                  {[-16, -10, -4].map((x) => (
                    <rect key={x} x={x - 2} y="-8" width="4" height="3" rx=".4" fill="#c45345" />
                  ))}
                  <circle cx="20" cy="3" r="1.8" fill="#f3f1e5" stroke="#c63f40" />
                </>
              ) : (
                <>
                  <rect x="-24" y="-17" width="48" height="34" fill="#60956e" />
                  {[-15, -9].map((x) => (
                    <path key={x} d={'M' + x + ' -3 l2 4 h-4z'} fill="#ffb535" />
                  ))}
                  <circle cx="-10" cy="6" r="1.25" fill="#f88046" />
                </>
              )}
              {trailsByArea[area].map((d) => (
                <path key={d} d={d} stroke="#ffe0a2" strokeWidth="2" fill="none" />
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
          {quests[area].roads.map((d) => (
            <path key={d} d={d} fill="none" stroke="#fdd895" strokeWidth="2.4" />
          ))}
          {quests[area].sites.map((site, i) => (
            <g key={site.title} transform={'translate(' + site.x + ' ' + site.z + ')'}>
              <circle
                r="2.15"
                fill={found.includes(fragmentId(area, i)) ? '#209564' : '#a35a19'}
                stroke="#fff1bc"
                strokeWidth=".45"
              />
              <text textAnchor="middle" fill="#fff" y="1.08" fontSize="3.3" fontWeight="bold">
                {found.includes(fragmentId(area, i)) ? '✓' : '?'}
              </text>
            </g>
          ))}
          {species
            .filter((s) => s.area === area && found.includes(s.id) && !caught.includes(s.id))
            .map((s) => (
              <circle key={s.id} cx={s.x} cy={s.z} r=".86" fill={s.coat} stroke="#fff9e9" strokeWidth=".35" />
            ))}
          <circle cx={here.x} cy={here.z} r="1.25" fill="#e05b36" stroke="white" strokeWidth=".6" />
        </svg>
        {exits[area].map((gate) => (
          <button
            key={gate.to}
            className="bv-gate-pin"
            title={places[gate.to].title}
            aria-label={'Route to ' + places[gate.to].title}
            onClick={() => walk(gate)}
            style={{ left: 50 + (gate.x * 50) / b.x + '%', top: 50 + (gate.z * 50) / b.z + '%' }}
          >
            {gate.x === 54 ? '→' : gate.x === -54 ? '←' : gate.z === 42 ? '↓' : '↑'}
          </button>
        ))}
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

function CreaturePractice({
  team,
  roman,
  listen,
  children,
}: {
  team: Species[]
  roman: boolean
  listen: (line: Line) => ReactNode
  children: ReactNode
}) {
  const [round, setRound] = useState<{ word: Species; options: Species[] }>()
  const [choice, setChoice] = useState<Species>()
  function next() {
    const pool = team.filter((s) => team.length === 1 || s !== round?.word)
    const word = pool[Math.floor(Math.random() * pool.length)]
    const other = species.filter((s) => s !== word)
    const take = () => other.splice(Math.floor(Math.random() * other.length), 1)[0]
    const options = [take(), take()]
    options.splice(Math.floor(Math.random() * 3), 0, word)
    setRound({ word, options })
    setChoice(undefined)
  }
  if (!round)
    return (
      <>
        {team.length > 0 && (
          <button className="bv-errand" onClick={next}>
            <BookOpen size={16} /> Practise creature words
          </button>
        )}
        {children}
      </>
    )
  const { word, options } = round
  const won = choice === word
  return (
    <section className="bv-word">
      <p>Which English word matches this Korean name?</p>
      <div>
        <strong lang="ko">{word.ko}</strong> {listen([word.ko, word.reading, word.id])}
      </div>
      {roman && <small>{word.reading}</small>}
      <div>
        {options.map((s) => (
          <button
            key={s.id}
            disabled={won}
            aria-pressed={choice === s}
            className="bv-deploy"
            onClick={() => setChoice(s)}
          >
            {s.id}
          </button>
        ))}
      </div>
      <p role="status">
        {won
          ? 'Correct! ' + word.ko + ' means ' + word.id.toLowerCase() + '.'
          : choice
            ? 'Try again. ' + choice.id + ' is ' + choice.ko + '.'
            : ' '}
      </p>
      {won && team.length > 1 && (
        <button className="bv-next" onClick={next}>
          Next word <ArrowRight size={16} />
        </button>
      )}
      <button className="bv-errand" onClick={() => setRound(undefined)}>
        <ArrowLeft size={16} /> Back to companions
      </button>
    </section>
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
  const [{ area, done, start, caught, partner, found, beaten }, setSave] = useState(() =>
    load(key, progressStorage),
  )
  const xp = beaten.length * 10
  const level = 1 + Math.floor(xp / 50)
  const [petHP, setPetHP] = useState(100)
  const [cooldowns, setCooldowns] = useState<Record<string, number>>({})
  const quest = quests[area],
    giver = encounters.find((e) => e.id === quest.giver)!
  const begun = done.includes(quest.giver),
    solved = found.includes(completedId(area))
  const pieces = quest.sites.map((s, i) => i).filter((i) => found.includes(fragmentId(area, i)))
  const [order, setOrder] = useState<number[]>([])
  const [hp, setHp] = useState(100)
  const localSpecies = species.filter((s) => s.area === area)
  const team = species.filter((s) => caught.includes(s.id))
  const active = team.find((s) => s.id === partner)
  const hunting = wild(area)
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
  const voice = useRef(speech)
  voice.current = speech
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
  const walkExit = (gate: Exit) => {
    close()
    game.current?.walkExit(gate)
  }
  const choose = (id?: string) => {
    close()
    game.current?.hunt?.deploy(id)
    const s = team.find((item) => item.id === id)
    if (s) say([s.ko, s.reading, s.id])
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
  const saveRef = useRef<Save>({ area, done, start, caught, partner, found, beaten })
  useEffect(() => {
    game.current?.progress(done, found)
    saveRef.current = { area, done, caught, start, partner, found, beaten }
    const at = game.current?.position() ?? start
    progressStorage.setItem(key, JSON.stringify({ ...saveRef.current, start: at }))
  }, [key, area, done, start, caught, partner, found, beaten, progressStorage])

  useEffect(() => {
    const persist = () => {
      const save = saveRef.current
      if (game.current)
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
          partner: saveRef.current.partner,
          onPartner(id) {
            setSave((prev) => (prev.partner === id ? prev : { ...prev, partner: id }))
          },
          onHealth: setHp,
          beaten: saveRef.current.beaten,
          onWin(id) {
            setSave((prev) => (prev.beaten.includes(id) ? prev : { ...prev, beaten: [...prev.beaten, id] }))
          },
          onPet: setPetHP,
          onCooldown(name, remaining) {
            setCooldowns((prev) => ({ ...prev, [name]: remaining }))
          },
          onFind(id) {
            setSave((prev) => (prev.found.includes(id) ? prev : { ...prev, found: [...prev.found, id] }))
          },
          onExit(next, position) {
            setOrder([])
            setRiding(false)
            setDest(undefined)
            setSave((prev) => ({ ...prev, area: next, start: position }))
          },
          onCatch(id) {
            setSave((prev) => (prev.caught.includes(id) ? prev : { ...prev, caught: [...prev.caught, id] }))
            const animal = species.find((s) => s.id === id)
            if (animal && !services.isMuted() && voice.current.enabled) voice.current.speak(animal.ko)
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
        game.current.progress(saveRef.current.done, saveRef.current.found)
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
  }, [key, progressStorage])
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
      } else if (!who && event.code === 'KeyQ') {
        event.preventDefault()
        cancel()
        setPanel(panel === 'team' ? null : 'team')
      } else if (who && !required && !won && event.key === 'ArrowRight') {
        event.preventDefault()
        answer(who, who.answer)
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
  }, [panel, who, canRide, cancel, onMenu, hunting, required, won, muted, enabled])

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
    if (area === 'city') cityReturn.current = game.current?.position() ?? cityStart
    const at =
      destination === 'grove'
        ? groveStart
        : destination === 'city'
          ? cityReturn.current
          : destination === 'egypt'
            ? { x: 0, z: 0.6 }
            : { x: 13, z: 0.7 }
    game.current?.travel(destination, at)
  }
  function buildWord(i: number) {
    const sequence = [...order, i]
    setOrder(sequence)
    const word = sequence.map((j) => quest.word[0][j]).join('')
    if (word === quest.word[0]) {
      setSave((prev) => ({ ...prev, found: [...prev.found, completedId(area)] }))
      chime(false)
      say(quest.word)
    }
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
      <div ref={host} className="bv-view" />
      {error && (
        <div className="bv-error">
          This 3D area needs WebGL 2. Turn on hardware acceleration and reopen Explore.
        </div>
      )}
      <div className="bv-labels" hidden={!!panel || !zone}>
        {encounters.map((e) => (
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
            {quests[e.area].giver === e.id && !done.includes(e.id) ? (
              <b className="bv-bang">!</b>
            ) : done.includes(e.id) ? (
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
        <button
          className={'bv-tracker' + (solved ? ' solved' : '')}
          onClick={() => setPanel('map')}
          title="Open local quest"
        >
          <ScrollText size={20} />
          <span>
            <b>{solved ? quest.word[0] : begun ? 'Find the ' + quest.word[2] : 'Word hunt'}</b>
            <small>
              {solved
                ? 'Complete'
                : !begun
                  ? 'Talk to ' + name(giver)
                  : pieces.length === quest.sites.length
                    ? 'Arrange syllables'
                    : pieces.length + ' / ' + quest.sites.length + ' syllables'}
            </small>
          </span>
        </button>
      )}
      {!panel && (
        <div className="bv-vitals" aria-label="Battle status">
          <div>
            <span>♥</span> <b>{hp}</b>
            <small>/ 100</small>
          </div>
          <div
            className="bv-life"
            role="meter"
            aria-label="Health"
            aria-valuenow={hp}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div style={{ width: hp + '%' }} />
          </div>
          {active && (
            <button onClick={() => setPanel('team')} title="Change companion">
              <i style={{ background: active.coat }} />
              {active.ko} · {active.id} {petHP}
            </button>
          )}
          {active && (
            <div
              className="bv-life pet"
              role="meter"
              aria-label="Companion health"
              aria-valuenow={petHP}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div style={{ width: petHP + '%' }} />
            </div>
          )}
        </div>
      )}
      {!panel && (
        <footer className="bv-foot bv-actions">
          {dest ? (
            <button className="bv-talk" aria-label="Stop walking" onClick={() => game.current?.stop()}>
              <Footprints size={15} />
              {name(dest)} <X size={15} />
            </button>
          ) : near ? (
            <button className="bv-talk" onClick={() => go(near)}>
              <kbd>E</kbd>
              {name(near)} <ChevronRight size={16} />
            </button>
          ) : null}
          <div className="bv-dock">
            <div className="bv-belt" role="group" aria-label="Abilities">
              {(
                [
                  ['laser', 'Laser', 'Aim and fire · Space or right-click', Crosshair],
                  ['catch', 'Throw ball', 'Catch a weakened creature · F', CircleDot],
                  [
                    'throw',
                    active ? 'Recall' : 'Throw companion',
                    active ? 'Recall ' + active.id : 'Send your companion ahead',
                    Send,
                  ],
                  ['pulse', 'Power shot', 'Fire a stronger laser for 23 damage', Zap],
                  ['heal', 'Mend', 'Restore 35 health to you and your companion', HeartPulse],
                  ['team', 'Creature collection', 'Select a companion or practise words', PawPrint],
                ] as const
              ).map(([id, label, hint, Icon], index) => {
                const remaining = cooldowns[id] ?? 0
                return (
                  <button
                    key={id}
                    className={'bv-slot ' + id}
                    aria-label={label}
                    data-tip={label + ' · ' + hint}
                    title={hint}
                    aria-pressed={id === 'throw' ? !!active : undefined}
                    onClick={() =>
                      id === 'team' || (id === 'throw' && !caught.length)
                        ? setPanel('team')
                        : game.current?.hunt.use(index + 1, true)
                    }
                  >
                    {id === 'catch' ? (
                      <svg viewBox="0 0 36 36" aria-hidden="true">
                        <circle cx="18" cy="18" r="15" fill="#fff1b7" stroke="#432644" strokeWidth="2" />
                        <path d="M3 18 A15 15 0 0 1 33 18Z" fill="#f35128" stroke="#432644" strokeWidth="2" />
                        <path
                          d="M10 12Q12 8 17 8"
                          stroke="white"
                          fill="none"
                          strokeWidth="2.6"
                          strokeLinecap="round"
                        />
                        <circle cx="18" cy="18" r="6" fill="#5cf6e7" stroke="#432644" strokeWidth="3" />
                      </svg>
                    ) : (
                      <Icon size={29} strokeWidth={2.25} />
                    )}
                    <kbd>{id === 'team' ? 'Q' : index + 1}</kbd>
                    {remaining > 0 && (
                      <em
                        style={{
                          background:
                            'conic-gradient(#101528dc ' +
                            Math.min(100, (remaining / delays[id]) * 100) +
                            '%, #161a2452 0)',
                        }}
                      >
                        {remaining < 1 ? remaining.toFixed(1) : Math.ceil(remaining)}
                      </em>
                    )}
                    {id === 'team' && <small>{caught.length}</small>}
                  </button>
                )
              })}
            </div>
            <div
              className="bv-xp"
              title={xp + ' XP earned'}
              role="progressbar"
              aria-label="Experience"
              aria-valuenow={xp % 50}
              aria-valuemax={50}
            >
              <i style={{ width: (xp % 50) * 2 + '%' }} />
              <b>Lv {level}</b>
              <span>{xp % 50} / 50 XP</span>
            </div>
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
            aria-label={
              who?.role ?? (panel === 'map' ? 'Map' : panel === 'team' ? 'Companions' : 'Phrasebook')
            }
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
                ) : panel === 'team' ? (
                  <>
                    <PawPrint size={21} /> Companions · {caught.length}/{species.length}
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
            {panel === 'team' && (
              <>
                {scriptToggle}
                <CreaturePractice team={team} roman={roman} listen={listen}>
                  <p>
                    {team.length
                      ? 'Deploy one companion. Hit a wild creature and your partner will keep attacking it alongside you.'
                      : 'Weaken a wild creature with your laser and press F to catch it. Then choose a companion here.'}
                  </p>
                  <div className="bv-team">
                    {team.map((s) => (
                      <div key={s.id}>
                        <i style={{ background: s.coat }} />
                        <span>
                          <b lang="ko">{s.ko}</b> {s.id}
                          {roman && <small>{s.reading}</small>}
                        </span>
                        {listen([s.ko, s.reading, s.id])}
                        <button
                          className="bv-deploy"
                          aria-pressed={partner === s.id}
                          onClick={() => choose(partner === s.id ? undefined : s.id)}
                        >
                          {partner === s.id ? 'Recall' : 'Deploy'} {s.id}
                        </button>
                      </div>
                    ))}
                  </div>
                  <button className="bv-next" onClick={() => setPanel('map')}>
                    Find wild creatures <MapIcon size={16} />
                  </button>
                </CreaturePractice>
              </>
            )}
            {panel === 'map' && (
              <>
                <section className="bv-hunt">
                  <strong>
                    <Sparkles size={16} /> {name(giver)} · {quest.word[2]}
                  </strong>
                  {!begun ? (
                    <button className="bv-errand" onClick={() => go(giver)}>
                      Talk to {name(giver)} <ChevronRight size={16} />
                    </button>
                  ) : solved ? (
                    <div className="bv-solved">
                      <Check size={18} />
                      {quest.word[0]} {roman && quest.word[1]} · {quest.word[2]} {listen(quest.word)}
                    </div>
                  ) : pieces.length < quest.sites.length ? (
                    <>
                      <p>Explore the marked places and collect the golden syllables.</p>
                      <div>
                        {quest.sites.map((site, i) => (
                          <button
                            key={site.title}
                            className="bv-errand"
                            disabled={pieces.includes(i)}
                            onClick={() => {
                              close()
                              game.current?.walkTo(site)
                            }}
                          >
                            {pieces.includes(i) ? quest.word[0][i] + ' ✓' : '?'} {site.title}
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <>
                      <p>
                        Put the syllables in order to spell “{quest.word[2]}”. {listen(quest.word)}
                      </p>
                      <strong lang="ko">{order.map((j) => quest.word[0][j]).join('') || '···'}</strong>
                      <div>
                        {[...pieces].reverse().map((i) => (
                          <button
                            className="bv-deploy"
                            key={i}
                            disabled={order.includes(i)}
                            onClick={() => buildWord(i)}
                          >
                            {quest.word[0][i]}
                          </button>
                        ))}
                        <button className="bv-errand" onClick={() => setOrder([])}>
                          {order.length === pieces.length ? 'Try again' : 'Reset'}
                        </button>
                      </div>
                    </>
                  )}
                </section>
                <p>Choose a stop to {riding ? 'cycle' : 'walk'} there. The orange dot marks your position.</p>
                {area === 'village' &&
                  errands.map((e) => (
                    <button className="bv-errand" key={e.id} onClick={() => go(e)}>
                      <Footprints size={15} /> Take {e.id === 'pier' ? 'water' : 'an apple'} to {name(e)}{' '}
                      <ChevronRight size={14} />
                    </button>
                  ))}
                {exits[area].length > 0 && (
                  <div className="bv-routes">
                    {exits[area].map((gate) => (
                      <button key={gate.to} onClick={() => walkExit(gate)}>
                        <Footprints size={17} />
                        <span>
                          Walk to {places[gate.to].title}
                          <small>{places[gate.to].ko}</small>
                        </span>
                        <ChevronRight size={16} />
                      </button>
                    ))}
                  </div>
                )}
                {area === 'city' && (
                  <button className="bv-errand" onClick={() => travel('grove')}>
                    <Bus size={16} /> Bus to Lotus Park <ChevronRight size={16} />
                  </button>
                )}
                {area !== 'city' && (
                  <button className="bv-errand" onClick={() => travel('city')}>
                    {hunting ? <Bus size={16} /> : <Hourglass size={16} />}
                    {hunting ? 'Bus to Seoul' : 'Return to present-day Seoul'} <ChevronRight size={16} />
                  </button>
                )}
                <Atlas
                  area={area}
                  caught={caught}
                  found={found}
                  done={done}
                  go={go}
                  walk={walkExit}
                  here={game.current?.position() ?? start}
                />
                {hunting && (
                  <section className="bv-collection">
                    <div>
                      <strong>
                        {place.title} · {localSpecies.filter((s) => caught.includes(s.id)).length}/
                        {localSpecies.length} creatures
                      </strong>
                      {scriptToggle}
                    </div>
                    <p>
                      {localSpecies.every((s) => caught.includes(s.id))
                        ? 'Area complete. Choose a creature to hear its Korean name.'
                        : 'Explore to reveal creatures. Weaken one with your laser, then throw a ball.'}
                    </p>
                    <div className="bv-species">
                      {localSpecies.map((s) => {
                        const owned = caught.includes(s.id)
                        if (!owned && !found.includes(s.id))
                          return (
                            <div className="bv-unknown" key={s.id}>
                              ? · Undiscovered
                            </div>
                          )
                        return (
                          <button
                            key={s.id}
                            className={owned ? 'found' : ''}
                            aria-label={(owned ? 'Caught ' : 'Find ') + s.id}
                            onClick={() => {
                              if (!owned) {
                                close()
                                game.current?.walkTo({ x: s.x + 1.93, z: s.z })
                              }
                              say([s.ko, s.reading, s.id])
                            }}
                          >
                            <span style={{ background: s.coat }}>
                              {owned ? <Check size={16} /> : <Footprints size={15} />}
                            </span>
                            <span>
                              <strong lang="ko">{s.ko}</strong> {roman && <small>{s.reading}</small>}
                              <small>{s.id}</small>
                            </span>
                          </button>
                        )
                      })}
                    </div>
                    <button className="bv-next" onClick={() => setPanel('team')}>
                      Choose companion <PawPrint size={17} />
                    </button>
                  </section>
                )}
              </>
            )}
            {panel === 'book' &&
              Object.entries(quests)
                .filter(([a]) => found.includes(completedId(a as Area)))
                .map(([a, q]) => (
                  <div key={a} className="bv-learned">
                    {phrase(q.word)}
                  </div>
                ))}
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
                  {who.id === quest.giver && !solved && (
                    <button className="bv-quest-offer" onClick={() => setPanel('map')}>
                      <ScrollText size={19} /> Help me find the syllables for “{quest.word[2]}”.{' '}
                      <ChevronRight size={18} />
                    </button>
                  )}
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
