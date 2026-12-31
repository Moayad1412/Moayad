/** A second copy of the log in the private space this page has in the owner's Claude account. The device keeps the first. */
import * as log from './log'

interface Doc { id: string; data(): Record<string, unknown> | undefined; metadata: { fromCache: boolean; hasPendingWrites: boolean } }
interface Snapshot { docs: Doc[]; metadata: { fromCache: boolean } }
interface Collection {
  doc(id: string): { set(data: object): Promise<void>; get(): Promise<Doc> }
  onSnapshot(next: (snap: Snapshot) => void, error: (e: unknown) => void): () => void
}
interface Claude { use(name: 'db'): Promise<{ collection(path: string): Collection } | null>; use(name: 'user'): Promise<{ id(): Promise<string | null> } | null> }

/** off: this page has no account. wait: not reached yet. busy: changes are on their way. safe: everything is there. */
export type State = 'off' | 'wait' | 'busy' | 'safe' | 'failed'
export let state: State = 'off'

let changed = (_merged: boolean) => {}
let mine: Collection | undefined
let answered = false
let working = false
let timer = 0
/** What the account has confirmed: the time of the last change of every entry. */
const there = new Map<string, number>()

function become(next: State) {
  if (state === next) return
  state = next
  changed(false)
}

/** One document holds one day of one week: "u1-3" for "u1/3/…". */
const docOf = (id: string) => id.split('/').slice(0, 2).join('-')
/** How many exercises the account has confirmed to hold. */
export const held = () => Object.entries(log.all()).filter(([id, entry]) => entry.sets.length && there.has(id)).length

const missing = () => Object.entries(log.all()).filter(([id, entry]) => entry.mod > (there.get(id) ?? 0)).map(([id]) => docOf(id))

export async function connect(onChange: (merged: boolean) => void) {
  changed = onChange
  const claude = (window as { claude?: Claude }).claude
  if (!claude) return
  become('wait')
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')])
    const id = await user?.id()
    if (!db || !id) return become('off')
    mine = db.collection(`data/users/${id}`)
    mine.onSnapshot(receive, fail)
  } catch (error) {
    fail(error)
  }
}

function fail(error: unknown) {
  console.error(error)
  mine = undefined
  become('failed')
}

function receive(snap: Snapshot) {
  const entries: Record<string, unknown> = {}
  for (const doc of snap.docs) {
    const [day, week] = doc.id.split('-')
    const held = doc.data()?.entries
    if (!held || typeof held !== 'object') continue
    for (const [exercise, entry] of Object.entries(held)) {
      const id = `${day}/${week}/${exercise}`
      entries[id] = entry
      const mod = (entry as Partial<log.Entry> | null)?.mod
      if (!doc.metadata.fromCache && !doc.metadata.hasPendingWrites && typeof mod === 'number') there.set(id, mod)
    }
  }
  const merged = log.merge(entries)
  // An unconfirmed answer may be old, and a document is replaced as a whole, so nothing is sent before a confirmed one.
  if (!snap.metadata.fromCache) answered = true
  if (merged) changed(true)
  if (answered) log.settle()
  // While someone types, the timer of push() decides.
  if (answered && !timer) void send()
}

/** Call after every change. A burst of typing becomes one write. */
export function push() {
  if (!mine) return
  become(answered ? 'busy' : 'wait')
  clearTimeout(timer)
  timer = window.setTimeout(send, 1200)
}
addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') void send()
})

/** Reads the document back, so that "saved" is only ever said of what the account really holds. */
async function confirm(id: string, copy: Record<string, log.Entry>) {
  for (let attempt = 0; attempt < 4; attempt++) {
    if (attempt) await new Promise((done) => setTimeout(done, 700 * attempt))
    const doc = await mine!.doc(id).get()
    const found = doc.data()?.entries as Record<string, Partial<log.Entry>> | undefined
    if (!doc.metadata.fromCache && !doc.metadata.hasPendingWrites && Object.entries(copy).every(([key, entry]) => (found?.[key]?.mod ?? 0) >= entry.mod)) return
  }
  throw new Error(`The account does not show ${id}`)
}

async function send() {
  if (!mine || !answered) return
  if (working) {
    // The write under way ends first.
    clearTimeout(timer)
    timer = window.setTimeout(send, 400)
    return
  }
  working = true
  clearTimeout(timer)
  timer = 0
  try {
    for (let id = missing()[0]; id && !timer; id = missing()[0]) {
      become('busy')
      const own = Object.entries(log.all()).filter(([key]) => docOf(key) === id)
      const copy = structuredClone(Object.fromEntries(own.map(([key, entry]) => [key.split('/')[2], entry])))
      await mine.doc(id).set({ entries: copy })
      await confirm(id, copy)
      for (const [key] of own) there.set(key, copy[key.split('/')[2]].mod)
    }
    if (!missing().length) become('safe')
  } catch (error) {
    console.error(error)
    become('failed')
    // The device still has it. A full account or a refused write does not get better by hurrying.
    timer = window.setTimeout(send, 30_000)
  } finally {
    working = false
  }
}
