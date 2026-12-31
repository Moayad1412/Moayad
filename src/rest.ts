/** The countdown between sets. It stays at the bottom of every screen until it is closed. */
let end = 0
let tick = 0
let sound: AudioContext | undefined
let lock: { release(): Promise<void> } | undefined

const button = (text: string, click: () => void) => {
  const b = document.createElement('button')
  b.type = 'button'
  b.textContent = text
  b.onclick = click
  return b
}
const label = document.createElement('b')
const said = document.createElement('span')
said.setAttribute('role', 'status')
const clock = document.createElement('bdi')
clock.setAttribute('role', 'timer')
clock.dir = 'ltr'
label.append(said, ' ', clock)
const more = button('+30 ث', () => run(Math.max(end, Date.now()) + 30_000))
const bar = document.createElement('div')
bar.id = 'rest'
bar.hidden = true
bar.append(label, more, button('إنهاء', stop))
document.body.append(bar)

export const time = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

/** The short end of a rest in minutes, the long end of one in seconds: "2-3 min" is 120, "60-90 s" is 90. */
export function secondsOf(rest: string) {
  const [from, to = from] = rest.split(' ')[0].split('-').map(Number)
  return rest.endsWith(' s') ? to : from * 60
}

/** Must be called from a tap, or the phone keeps the sound off. */
export function start(seconds: number) {
  try {
    sound ??= new AudioContext()
    void sound.resume()
  } catch {
    // Without sound the bar still changes its color.
  }
  run(Date.now() + seconds * 1000)
}

function run(until: number) {
  end = until
  bar.hidden = false
  bar.classList.remove('over')
  said.textContent = 'الراحة'
  void awake()
  clearInterval(tick)
  tick = window.setInterval(show, 250)
  show()
}

function show() {
  // The clock is read each time, because a phone pauses timers of a page in the background.
  const left = Math.ceil((end - Date.now()) / 1000)
  clock.textContent = left > 0 ? time(left) : ''
  if (left > 0) return
  clearInterval(tick)
  said.textContent = 'انتهت الراحة. ابدأ مجموعتك.'
  bar.classList.add('over')
  beep()
  sleep()
}

function stop() {
  clearInterval(tick)
  bar.hidden = true
  sleep()
}

function beep() {
  if (!sound) return
  for (const at of [0, 0.25, 0.5]) {
    const tone = sound.createOscillator()
    const volume = sound.createGain()
    tone.frequency.value = 880
    volume.gain.value = 0.2
    tone.connect(volume).connect(sound.destination)
    tone.start(sound.currentTime + at)
    tone.stop(sound.currentTime + at + 0.15)
  }
}

/** Keeps the screen on while the countdown runs, where the browser allows it. */
async function awake() {
  try {
    lock ??= await (navigator as { wakeLock?: { request(type: 'screen'): Promise<{ release(): Promise<void> }> } }).wakeLock?.request('screen')
    if (bar.hidden) sleep()
  } catch {
    // The countdown is right again as soon as the screen is back on.
  }
}

function sleep() {
  void lock?.release().catch(() => undefined)
  lock = undefined
}
