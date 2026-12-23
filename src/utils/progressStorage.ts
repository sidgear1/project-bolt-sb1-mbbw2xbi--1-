// Korean retains its exact legacy keys. Japanese and Chinese use separate banks.
// Identity, language choice and whole-game audio remain shared.
type Backend = Pick<Storage, 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'>;
const sharedSuffixes = new Set(['native-language', 'learning-language']);
type Mode='ko'|'ja'|'zh'|'it'|'ga';
const outgoingModes = new Map<number, Mode>();
const validMode=(value:string|null):Mode=>value==='ja'||value==='zh'||value==='it'||value==='ga'?value:'ko';
export function storageLearningMode(slot = Number(window.localStorage.getItem('taletalk_active_save_slot') ?? '1')): Mode {
  return outgoingModes.get(slot) ?? validMode(window.localStorage.getItem(`taletalk-slot-${slot}-learning-language`));
}
export function freezeOutgoingLanguage(slot: number) { outgoingModes.set(slot, storageLearningMode(slot)); }
export function createProgressStorage(raw: Backend): Storage {
  const activeSlot = () => Number(raw.getItem('taletalk_active_save_slot') ?? '1');
  const mode = (slot: number) => outgoingModes.get(slot) ?? validMode(raw.getItem(`taletalk-slot-${slot}-learning-language`));
  const prefix=(slot:number)=>`taletalk-${mode(slot)}-`;
  const physical = (key: string) => {
    const profile = /^taletalk-slot-(\d+)-(.+)$/.exec(key);
    if (profile && !sharedSuffixes.has(profile[2]) && mode(Number(profile[1]))!=='ko') return `${prefix(Number(profile[1]))}slot-${profile[1]}-${profile[2]}`;
    const save = /^taletalk-save-slot-(\d+)$/.exec(key);
    if (save && mode(Number(save[1]))!=='ko') return `${prefix(Number(save[1]))}save-slot-${save[1]}`;
    if (key === 'taletalk-preview-section' && mode(activeSlot())!=='ko') return `${prefix(activeSlot())}slot-${activeSlot()}-preview-section`;
    if ((key === 'taletalk-romanisation-enabled' || key === 'taletalk-custom-task-bars-v2' || key.startsWith('taletalk-bus-task-') || key.startsWith('taletalk-mode-')) && mode(activeSlot())!=='ko') return `${prefix(activeSlot())}slot-${activeSlot()}-preference-${key}`;
    return key;
  };
  const keys = () => {
    const result: string[] = [];
    for (let index = 0; index < raw.length; index++) {
      const key = raw.key(index); if (!key) continue;
      if (/^taletalk-slot-\d+-(?:native-language|learning-language)$/.test(key)) continue;
      const scoped = /^taletalk-(ja|zh|it|ga)-slot-(\d+)-(.+)$/.exec(key);
      if (scoped) { if (mode(Number(scoped[2]))===scoped[1]) result.push(`taletalk-slot-${scoped[2]}-${scoped[3]}`); continue; }
      const save = /^taletalk-(ja|zh|it|ga)-save-slot-(\d+)$/.exec(key);
      if (save) { if (mode(Number(save[2]))===save[1]) result.push(`taletalk-save-slot-${save[2]}`); continue; }
      if (physical(key) === key) result.push(key);
    }
    return [...new Set(result)];
  };
  return {
    get length() { return keys().length; },
    key(index: number) { return keys()[index] ?? null; },
    getItem(key: string) { return raw.getItem(physical(String(key))); },
    setItem(key: string, value: string) { raw.setItem(physical(String(key)), String(value)); },
    removeItem(key: string) { raw.removeItem(physical(String(key))); },
    clear() { for (const key of keys()) raw.removeItem(physical(key)); },
  } as Storage;
}
export const progressStorage: Storage = createProgressStorage({
  get length() { return window.localStorage.length; },
  key: index => window.localStorage.key(index),
  getItem: key => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
  removeItem: key => window.localStorage.removeItem(key),
});
