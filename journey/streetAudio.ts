import type { Point } from './lessons'
import farm from './audio/farm-music.mp3?url'
import farmA from './audio/farm-music-dec13-a.mp3?url'
import farmB from './audio/farm-music-dec13-b.mp3?url'
import farmEvening from './audio/farm-music-dec18.mp3?url'
import type { ExploreServices } from './services'

export function exploreAudio(services: ExploreServices) {
  const tracks = [farm, farmA, farmB, farmEvening]
  const music = new Audio()
  const syncMute = () => {
    music.muted = services.isMuted()
  }
  syncMute()
  const unsubscribe = services.subscribeAudio(syncMute)
  music.volume = 0.21
  let track = 0
  let played = 1
  const selectTrack = () => {
    music.src = tracks[track]
  }
  selectTrack()
  const next = () => {
    const choices = tracks.map((_, i) => i).filter((i) => i !== track && (i < 3 || played >= 2))
    track = choices[Math.floor(Math.random() * choices.length)]
    played++
    selectTrack()
    start()
  }
  let context: AudioContext | undefined
  let output: AudioNode | undefined
  let noise: AudioBuffer | undefined
  let motors: ReturnType<typeof motor>[] = []
  let fountain: GainNode | undefined
  let stepTime = 0
  let city = false
  let nextMix = 0

  function motor(detail: number) {
    const ctx = context!
    const tone = ctx.createOscillator()
    tone.type = 'triangle'
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 130 + detail * 45
    const level = ctx.createGain()
    const pan = ctx.createStereoPanner()
    level.gain.value = 0
    tone.connect(filter).connect(level).connect(pan).connect(output!)
    tone.start()
    const tyres = ctx.createBufferSource()
    tyres.buffer = noise!
    tyres.loop = true
    const roadFilter = ctx.createBiquadFilter()
    roadFilter.type = 'bandpass'
    roadFilter.frequency.value = 450 + detail * 110
    const roadLevel = ctx.createGain()
    roadLevel.gain.value = 0
    tyres.connect(roadFilter).connect(roadLevel).connect(level)
    tyres.start(0, detail * 0.51)
    return { tone, level, pan, roadLevel }
  }

  function start() {
    if (music.paused) void music.play().catch(() => {})
    if (!window.AudioContext) return
    if (!context) {
      context = new AudioContext()
      output = services.audioDestination(context)
      noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate)
      const pcm = noise.getChannelData(0)
      for (let i = 0; i < pcm.length; i++) pcm[i] = Math.random() * 2 - 1
      motors = Array.from({ length: 4 }, (_, i) => motor(i % 2))
      const flow = context.createBufferSource()
      flow.buffer = noise
      flow.loop = true
      const filter = context.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.value = 980
      fountain = context.createGain()
      fountain.gain.value = 0
      flow.connect(filter).connect(fountain).connect(output)
      flow.start()
    }
    if (context.state === 'suspended') void context.resume().catch(() => {})
  }
  function footstep(running: boolean) {
    const ctx = context!
    const source = ctx.createBufferSource()
    source.buffer = noise!
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 450 + Math.random() * 430
    const level = ctx.createGain()
    const now = ctx.currentTime
    level.gain.setValueAtTime(running ? 0.13 : 0.084, now)
    level.gain.exponentialRampToValueAtTime(0.001, now + 0.084)
    source.connect(filter).connect(level).connect(output!)
    source.start(now, Math.random())
    source.stop(now + 0.09)
  }

  music.addEventListener('ended', next)
  // Browsers allow playback after the first keyboard or pointer gesture.
  window.addEventListener('pointerdown', start)
  window.addEventListener('keydown', start)
  start()
  return {
    parkSound(cue: 'laser' | 'ready' | 'throw' | 'caught') {
      if (!context || !output) return
      const notes = { laser: [1160], ready: [660, 880], throw: [340], caught: [523, 659, 784, 1047] }[cue]
      for (const [i, n] of notes.entries()) {
        const t = context.currentTime + 0.085 * i
        const tone = context.createOscillator(),
          gain = context.createGain()
        tone.type = cue === 'laser' ? 'triangle' : 'sine'
        tone.frequency.setValueAtTime(n, t)
        if (cue === 'laser' || cue === 'throw')
          tone.frequency.exponentialRampToValueAtTime(cue === 'laser' ? 205 : 850, t + 0.135)
        gain.gain.setValueAtTime(0.0001, t)
        gain.gain.exponentialRampToValueAtTime(0.104, t + 0.008)
        gain.gain.exponentialRampToValueAtTime(0.0001, t + (cue === 'caught' ? 0.38 : 0.19))
        tone.connect(gain).connect(output)
        tone.start(t)
        tone.stop(t + 0.4)
      }
    },
    area(isCity: boolean) {
      city = isCity
      if (!city && context) {
        for (const { level } of motors) level.gain.setTargetAtTime(0, context.currentTime, 0.08)
        fountain?.gain.setTargetAtTime(0, context.currentTime, 0.08)
      }
    },
    dialogue(open: boolean) {
      music.volume = open ? 0.09 : 0.21
    },
    update(
      dt: number,
      player: Point,
      vehicles: { point: Point; bus: boolean; moving: boolean }[],
      walking: boolean,
      running: boolean,
    ) {
      if (!context || context.state !== 'running') return
      const now = context.currentTime
      if (city && now >= nextMix) {
        nextMix = now + 0.065
        vehicles.forEach(({ point, bus, moving }, i) => {
          const motor = motors[i]
          const dx = point.x - player.x
          const distance = Math.hypot(dx, point.z - player.z)
          const strength = Math.max(0, 1 - distance / 15)
          motor.level.gain.setTargetAtTime(strength ** 2 * (bus ? 0.088 : 0.061), now, 0.1)
          motor.roadLevel.gain.setTargetAtTime(moving ? 1.4 : 0, now, 0.11)
          motor.tone.frequency.setTargetAtTime((bus ? 53 : 83) * (moving ? 1.25 : 1), now, 0.13)
          motor.pan.pan.setTargetAtTime(Math.max(-0.88, Math.min(0.88, dx / 10)), now, 0.1)
        })
        const distance = Math.hypot(player.x + 31, player.z - 17)
        fountain?.gain.setTargetAtTime(Math.max(0, 1 - distance / 8) * 0.11, now, 0.12)
      }
      stepTime -= dt
      if (walking && stepTime <= 0) {
        footstep(running)
        stepTime = running ? 0.215 : 0.34
      }
    },
    dispose() {
      unsubscribe()
      window.removeEventListener('pointerdown', start)
      window.removeEventListener('keydown', start)
      music.removeEventListener('ended', next)
      music.pause()
      music.removeAttribute('src')
      music.load()
      if (context) void context.close()
    },
  }
}
