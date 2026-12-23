import { useCallback, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import VillageExplore from './VillageExplore'
import type { ExploreServices } from './services'

const storage = {
  getItem: (key: string) => localStorage.getItem('explore:' + key),
  setItem: (key: string, value: string) => localStorage.setItem('explore:' + key, value),
}
const muteKey = 'taletalk-master-muted'
const audioChange = new EventTarget()
const services: ExploreServices = {
  storage,
  isMuted: () => storage.getItem(muteKey) === 'true',
  setMuted(muted) {
    storage.setItem(muteKey, String(muted))
    audioChange.dispatchEvent(new Event('mute'))
  },
  subscribeAudio(listener) {
    audioChange.addEventListener('mute', listener)
    return () => audioChange.removeEventListener('mute', listener)
  },
  audioDestination(context) {
    const gain = context.createGain()
    gain.connect(context.destination)
    const sync = () => {
      gain.gain.value = services.isMuted() ? 0 : 1
    }
    sync()
    const unsubscribe = services.subscribeAudio(sync)
    context.addEventListener('statechange', () => {
      if (context.state === 'closed') unsubscribe()
    })
    return gain
  },
}

function ExploreApp() {
  const [enabled, setEnabled] = useState(true)
  const cancel = useCallback(() => window.speechSynthesis?.cancel(), [])
  const speak = useCallback(
    (text: string, onEnd?: () => void) => {
      if (!enabled || !window.speechSynthesis) return
      cancel()
      const line = new SpeechSynthesisUtterance(text)
      line.lang = 'ko-KR'
      if (onEnd) line.onend = onEnd
      window.speechSynthesis.speak(line)
    },
    [enabled, cancel],
  )
  useEffect(
    () =>
      services.subscribeAudio(() => {
        if (services.isMuted()) cancel()
      }),
    [cancel],
  )
  return (
    <VillageExplore
      slot={1}
      services={services}
      speech={{
        enabled,
        speak,
        cancel,
        toggle: () => setEnabled((value) => !value),
      }}
    />
  )
}

createRoot(document.getElementById('root')!).render(<ExploreApp />)
