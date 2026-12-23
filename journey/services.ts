export type ExploreSpeech = {
  enabled: boolean
  speak: (text: string, onEnd?: () => void) => void
  cancel: () => void
  toggle: () => void
}

export type ExploreServices = {
  storage: Pick<Storage, 'getItem' | 'setItem'>
  isMuted: () => boolean
  setMuted: (muted: boolean) => void
  subscribeAudio: (listener: () => void) => () => void
  audioDestination: (context: AudioContext) => AudioNode
}
