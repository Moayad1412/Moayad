/** What was lifted. It is kept on this device; account.ts keeps a second copy. */
export type SetEntry = [weight: string, reps: string]
export interface Entry {
  /** Time of the first save, in milliseconds. */
  at: number
  /** Time of the last change. The newer of two copies wins. */
  mod: number
  /** Empty if the entry was cleared, so that an older copy does not bring it back. */
  sets: SetEntry[]
}
type Log = Record<string, Entry>

const KEY = 'tamarini-log-v1'

function read(): Log {
  try {
    return clean(JSON.parse(localStorage.getItem(KEY) ?? '{}'))
  } catch {
    return {}
  }
}

let log = read()
/** Entries that this visit began. They may exist elsewhere already. */
const begun = new Set<string>()

export const all = (): Readonly<Log> => log
const shown = () => Object.entries(log).filter(([, entry]) => entry.sets.length)

/** Keeps only well formed entries, because a backup is pasted by hand. */
function clean(value: unknown): Log {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Not a log')
  const result: Log = {}
  for (const [key, entry] of Object.entries(value as Record<string, Partial<Entry>>)) {
    if (!/^[a-z0-9]+\/\d+\/[a-z0-9-]+$/.test(key) || !entry || typeof entry.at !== 'number' || !Array.isArray(entry.sets)) continue
    result[key] = { at: entry.at, mod: typeof entry.mod === 'number' ? entry.mod : entry.at, sets: entry.sets.map((s) => [number(String(s?.[0] ?? '')), number(String(s?.[1] ?? ''))]) }
  }
  return result
}

function write() {
  try {
    localStorage.setItem(KEY, JSON.stringify(log))
    return true
  } catch {
    return false
  }
}

/** Accepts Arabic digits and either decimal sign. */
export function number(text: string) {
  const latin = text
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0))
    .replace(/[٫,،]/g, '.')
    .replace(/[^\d.]/g, '')
  const [whole, ...rest] = latin.split('.')
  return rest.length ? `${whole || '0'}.${rest.join('')}` : whole
}

const key = (day: string, week: number, exercise: string) => `${day}/${week}/${exercise}`

export function get(day: string, week: number, exercise: string): Entry | undefined {
  const entry = log[key(day, week, exercise)]
  return entry?.sets.length ? entry : undefined
}

/** False if the browser refused to save. */
export function save(day: string, week: number, exercise: string, sets: SetEntry[]) {
  const id = key(day, week, exercise)
  const now = Date.now()
  if (!log[id]) begun.add(id)
  const some = sets.some(([w, r]) => w || r)
  log[id] = { at: get(day, week, exercise)?.at ?? now, mod: now, sets: some ? sets : [] }
  return write()
}

export const LAST_WEEK = 120

/** The latest week with an entry on one of these days, or 0. */
export const latestWeek = (days: string[]) =>
  Math.max(0, ...shown().map(([id]) => id.split('/')).filter(([day]) => days.includes(day)).map(([, week]) => Number(week)))

/** Every time this exercise was done, on any day, newest first. */
export function history(exercise: string) {
  return shown()
    .filter(([id]) => id.endsWith(`/${exercise}`))
    .map(([id, entry]) => ({ id, day: id.split('/')[0], week: Number(id.split('/')[1]), ...entry }))
    .sort((a, b) => b.at - a.at)
}

/** The heaviest set. With equal weight the one with more repetitions. */
export function best(sets: SetEntry[]): SetEntry | undefined {
  return sets.filter(([w, r]) => w || r).sort((a, b) => Number(b[0]) - Number(a[0]) || Number(b[1]) - Number(a[1]))[0]
}

const COPIED = 'tamarini-copied-v1'
export function backedUp() {
  try {
    localStorage.setItem(COPIED, String(Date.now()))
  } catch {
    // Only the reminder depends on it.
  }
}

/** True if something was logged over a week ago and no copy was made in the last week. */
export function backupDue() {
  const week = 7 * 24 * 3600 * 1000
  let copied = 0
  try {
    copied = Number(localStorage.getItem(COPIED))
  } catch {
    return false
  }
  const first = Math.min(...shown().map(([, e]) => e.at).filter((at) => at > copied))
  return Number.isFinite(first) && Date.now() - Math.max(first, copied) > week
}

export const dump = () => JSON.stringify(Object.fromEntries(shown()))

/** Adds a backup to the log. The backup wins where both have an entry. Returns how many entries it had. */
export function restore(text: string) {
  const backup = clean(JSON.parse(text))
  const now = Date.now()
  for (const entry of Object.values(backup)) entry.mod = now
  log = { ...log, ...backup }
  if (!write()) throw new Error('Not saved')
  return Object.keys(backup).length
}

/** Takes over what is newer in another copy. True if something changed. */
export function merge(copy: Record<string, unknown>) {
  let changed = false
  for (const [id, theirs] of Object.entries(clean(copy))) {
    const ours = log[id]
    if (ours && begun.has(id) && theirs.sets.length) {
      // Typed before the other copy arrived: what was typed stays, the rest is filled in.
      const sets = Array.from({ length: Math.max(ours.sets.length, theirs.sets.length) }, (_, i): SetEntry =>
        [ours.sets[i]?.[0] || theirs.sets[i]?.[0] || '', ours.sets[i]?.[1] || theirs.sets[i]?.[1] || ''])
      begun.delete(id)
      if (JSON.stringify(sets) === JSON.stringify(ours.sets)) continue
      log[id] = { at: Math.min(ours.at, theirs.at), mod: Date.now(), sets }
    } else if (!ours || theirs.mod > ours.mod) log[id] = theirs
    else continue
    changed = true
  }
  if (changed) write()
  return changed
}

/** After the first full answer an empty field was emptied on purpose. */
export const settle = () => begun.clear()
