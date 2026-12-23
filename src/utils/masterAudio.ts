import { progressStorage as localStorage } from './progressStorage';
const STORAGE_KEY = 'taletalk-master-muted';
const CHANGE_EVENT = 'taletalk-master-audio-change';
let muted = localStorage.getItem(STORAGE_KEY) === 'true';
let installed = false;
const destinations = new Map<AudioContext, GainNode>();

export function isMasterMuted() { return muted; }

export function subscribeMasterAudio(listener: () => void) {
  window.addEventListener(CHANGE_EVENT, listener);
  return () => window.removeEventListener(CHANGE_EVENT, listener);
}

// A separate output gain leaves every sound's timeline and scene-specific
// volume/mute preference intact. Never suspend contexts or strand task audio.
export function masterAudioDestination(context: AudioContext): GainNode {
  const existing = destinations.get(context);
  if (existing) return existing;
  const gain = context.createGain();
  gain.gain.value = muted ? 0 : 1;
  gain.connect(context.destination);
  destinations.set(context, gain);
  const removeClosed = () => {
    if (context.state !== 'closed') return;
    destinations.delete(context);
    context.removeEventListener('statechange', removeClosed);
  };
  context.addEventListener('statechange', removeClosed);
  return gain;
}

export function setMasterMuted(next: boolean) {
  muted = next;
  localStorage.setItem(STORAGE_KEY, String(next));
  for (const [context, gain] of destinations) {
    if (context.state === 'closed') destinations.delete(context);
    else gain.gain.setValueAtTime(next ? 0 : 1, context.currentTime);
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: next }));
}

// Installed before React so this shortcut also works in loaders and modal
// focus traps. It is a local personal preference, not part of a save slot.
export function installMasterAudio() {
  if (installed) return;
  installed = true;
  const descriptor = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'muted')!;
  const desired = new WeakMap<HTMLMediaElement, boolean>();
  const playing = new Set<HTMLMediaElement>();
  const tracked = new WeakSet<HTMLMediaElement>();
  const apply = (media: HTMLMediaElement) => {
    if (!desired.has(media)) desired.set(media, descriptor.get!.call(media));
    descriptor.set!.call(media, muted || desired.get(media));
  };
  // Cover detached new Audio(), React audio/video, and later scene attempts
  // to unmute. Retain the requested state separately from the master gate.
  Object.defineProperty(HTMLMediaElement.prototype, 'muted', {
    ...descriptor,
    set(value: boolean) {
      desired.set(this, Boolean(value));
      descriptor.set!.call(this, muted || Boolean(value));
    },
  });
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    apply(this); playing.add(this);
    if (!tracked.has(this)) {
      tracked.add(this);
      this.addEventListener('ended', () => playing.delete(this));
    }
    return play.call(this);
  };
  const pause = HTMLMediaElement.prototype.pause;
  HTMLMediaElement.prototype.pause = function () {
    playing.delete(this); return pause.call(this);
  };
  document.addEventListener('play', event => {
    if (event.target instanceof HTMLMediaElement) { apply(event.target); playing.add(event.target); }
  }, true);
  document.addEventListener('ended', event => {
    if (event.target instanceof HTMLMediaElement) playing.delete(event.target);
  }, true);
  const observer = new MutationObserver(() => document.querySelectorAll<HTMLMediaElement>('audio,video').forEach(apply));
  observer.observe(document.documentElement, { childList: true, subtree: true });
  document.querySelectorAll<HTMLMediaElement>('audio,video').forEach(apply);

  const synthesis = window.speechSynthesis;
  let activeUtterance: SpeechSynthesisUtterance | null = null;
  const speak = synthesis.speak.bind(synthesis);
  synthesis.speak = utterance => {
    if (muted) utterance.volume = 0;
    activeUtterance = utterance;
    const onend = utterance.onend, onerror = utterance.onerror;
    let finished = false;
    utterance.onend = event => {
      if (finished) return; finished = true;
      if (activeUtterance === utterance) activeUtterance = null;
      onend?.call(utterance, event);
    };
    utterance.onerror = event => {
      if (finished) return; finished = true;
      if (activeUtterance === utterance) activeUtterance = null;
      onerror?.call(utterance, event);
    };
    speak(utterance);
  };
  window.addEventListener(CHANGE_EVENT, () => {
    playing.forEach(apply);
    document.querySelectorAll<HTMLMediaElement>('audio,video').forEach(apply);
    if (muted && activeUtterance) {
      const utterance = activeUtterance;
      activeUtterance = null;
      // Native speech cannot reliably change volume once it has begun.
      // Silence it immediately and finish its callback exactly once.
      synthesis.cancel();
      queueMicrotask(() => utterance.onend?.(new SpeechSynthesisEvent('end', { utterance })));
    }
  });
  window.addEventListener('storage', event => {
    if (event.key === STORAGE_KEY) setMasterMuted(event.newValue === 'true');
  });
}
