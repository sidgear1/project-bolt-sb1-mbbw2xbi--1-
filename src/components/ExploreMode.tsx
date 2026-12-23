import { useCallback } from 'react'
import VillageExplore from '../../explore/VillageExplore'
import type { ExploreServices } from '../../explore/services'
import { useSpeech, type VoiceGender } from '../hooks/useSpeech'
import { progressStorage } from '../utils/progressStorage'
import {
  isMasterMuted,
  masterAudioDestination,
  setMasterMuted,
  subscribeMasterAudio,
} from '../utils/masterAudio'

const services: ExploreServices = {
  storage: progressStorage,
  isMuted: isMasterMuted,
  setMuted: setMasterMuted,
  subscribeAudio: subscribeMasterAudio,
  audioDestination: masterAudioDestination,
}

export default function ExploreMode({
  slot,
  onMenu,
  voice = 'female',
}: {
  slot: number
  onMenu: () => void
  voice?: VoiceGender
}) {
  const { speak, cancel, enabled, toggle } = useSpeech()
  const say = useCallback((text: string, onEnd?: () => void) => speak(text, voice, onEnd), [speak, voice])
  return (
    <VillageExplore
      slot={slot}
      onMenu={onMenu}
      services={services}
      speech={{
        speak: say,
        cancel,
        enabled,
        toggle,
      }}
    />
  )
}
