import { ExercisePlayer } from './player'
import * as account from './account'
import * as rest from './rest'
import * as log from './log'
import { muscles as muscleNames, mistakes as mistakeNames } from './labels'
import scheduleFile from './schedule.json'
import catalogFile from './catalog.json'

interface Item {
  ex: string
  sets: number
  reps: string
  ar?: string
  near?: string
  cue?: string
  each?: string
  /** "s" if the exercise is held for seconds. */
  unit?: string
  video?: string
  warm?: string
  tech?: string
  early?: string
  last?: string
  rest?: string
  /** Repetitions left in reserve at the end of a set. */
  spare?: string
  safety?: string
  /** The hint of the day does not suit this exercise. */
  plain?: boolean
}
interface Exercise { ar: string; en: string; clips: string[]; near: string; cue: string; alts: string[]; load?: string }
interface Day { name: string; when?: string; focus?: string; weeks: Item[][] }
interface Schedule {
  weeks: number
  plans: { id: string; name: string; days: string[] }[]
  days: Record<string, Day>
  exercises: Record<string, Exercise>
}
interface Motion {
  muscles: { name: string; share: number }[]
  mistakes: { id: string; region: string; label: string }[]
  files: string[]
}

const schedule = scheduleFile as unknown as Schedule
const catalog = catalogFile as unknown as Record<string, Motion>
const DATA = './data'

const TECH: Record<string, [name: string, hint: string]> = {
  Failure: ['للفشل', 'أكمل حتى لا تستطيع تكرارًا صحيحًا آخر.'],
  'Failure + LLPs (Extend set)': ['للفشل + تكرارات جزئية', 'بعد الفشل أكمل بتكرارات جزئية في وضع الاستطالة.'],
  'Myo-reps': ['مايو ريبس', 'خذ 3–5 أنفاس ثم كرّر 3–5 مرات بنفس الوزن، وأعد ذلك حتى لا تكمل العدد.'],
  'Static Stretch (30s)': ['إطالة ثابتة 30 ثانية', 'بعد آخر تكرار اثبت في وضع الإطالة 30 ثانية.'],
}
const FOCUS: Record<string, [name: string, hint: string]> = {
  stretch: ['استطالة', 'انزل ببطء، وخذ أكبر مدى مريح، واثبت لحظة عند أقصى إطالة.'],
  squeeze: ['انقباض', 'اعصر العضلة واثبت لحظة عند نهاية الرفع، ثم انزل بتحكم.'],
}

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const view = $('view')
const details = $('details')

type Child = Node | string | null | false | undefined
type Props = Record<string, string | number | boolean | EventListener | undefined>
function h(tag: string, props: Props = {}, ...children: Child[]) {
  const node = document.createElement(tag)
  for (const [name, value] of Object.entries(props)) {
    if (typeof value === 'function') node.addEventListener(name, value)
    else if (value !== undefined && value !== false) node.setAttribute(name, value === true ? '' : String(value))
  }
  node.append(...children.filter((c): c is Node | string => Boolean(c)))
  return node
}
/** Keeps "8-10" and English names in their own direction. */
const ltr = (text: string) => h('bdi', { dir: 'ltr' }, text)

// ---- What is open ----

interface Place { plan: string; week: Record<string, number> }
const PLACE = 'tamarini-place-v1'
const place: Place = { plan: schedule.plans[0].id, week: {} }
try {
  const saved = JSON.parse(localStorage.getItem(PLACE) ?? '{}') as Partial<Place>
  if (schedule.plans.some((p) => p.id === saved.plan)) place.plan = saved.plan!
  for (const p of schedule.plans) {
    const week = Number(saved.week?.[p.id])
    if (week >= 1 && week <= log.LAST_WEEK) place.week[p.id] = Math.floor(week)
  }
} catch {
  // Without storage the app starts at the first week.
}
function remember() {
  try {
    localStorage.setItem(PLACE, JSON.stringify(place))
  } catch {
    // Only a convenience.
  }
}

const planOf = (day: string) => schedule.plans.find((p) => p.days.includes(day))!
const weekOf = (plan: string) => place.week[plan] ?? 1
/** After its last week a plan starts again, so week 13 is the first week of the second round. */
const itemsOf = (day: string, week: number) => {
  const { weeks } = schedule.days[day]
  return weeks[(week - 1) % weeks.length]
}
const nameOf = (item: Item) => item.ar ?? schedule.exercises[item.ex].ar
const filled = (sets: log.SetEntry[] = []) => sets.filter(([, reps]) => reps).length

const finished = (day: string, week: number) => itemsOf(day, week).every((item) => filled(log.get(day, week, item.ex)?.sets) >= item.sets)

const date = new Intl.DateTimeFormat('ar-u-ca-gregory-nu-latn', { day: 'numeric', month: 'short' })

function describe([weight, reps]: log.SetEntry, unit?: string) {
  const amount = unit === 's' ? `${reps || '–'} ثانية` : `${reps || '–'} تكرار`
  return weight ? `${weight} كجم، ${amount}` : amount
}

// ---- Days ----

function showDay(day: string) {
  const plan = planOf(day)
  const week = weekOf(plan.id)
  const { name, focus } = schedule.days[day]
  const items = itemsOf(day, week)
  const done = items.filter((item) => filled(log.get(day, week, item.ex)?.sets) >= item.sets).length

  const weeks = h('div', { class: 'weeks', role: 'group', 'aria-label': 'الأسبوع' })
  // The next round appears once the last week of a round is open or was logged.
  const rounds = Math.floor(Math.max(week, log.latestWeek(plan.days)) / schedule.weeks) + 1
  for (let n = 1; n <= Math.min(rounds * schedule.weeks, log.LAST_WEEK); n++) {
    weeks.append(h('button', { type: 'button', 'aria-pressed': String(n === week), 'aria-label': `الأسبوع ${n}`, click: () => {
      place.week[plan.id] = n
      remember()
      showDay(day)
    } }, String(n)))
  }

  view.replaceChildren(...[
    h('header', {},
      h('h1', {}, 'تماريني'),
      h('nav', {}, h('a', { href: '#progress' }, 'التقدم'), h('button', { type: 'button', click: openBackup }, 'نسخة احتياطية'))),
    h('div', { class: 'plans', role: 'group', 'aria-label': 'الجدول' },
      ...schedule.plans.map((p) => h('a', { href: `#${p.days[0]}`, 'aria-current': p === plan && 'true' }, p.name))),
    h('div', { class: 'week' }, h('span', {}, 'الأسبوع'), weeks),
    h('div', { class: 'days', role: 'group', 'aria-label': 'اليوم' },
      ...plan.days.map((d) => h('a', { href: `#${d}`, 'aria-current': d === day && 'true' },
        h('b', {}, schedule.days[d].name, finished(d, week) && h('span', { role: 'img', 'aria-label': 'مكتمل' }, ' ✓')), schedule.days[d].when && h('small', {}, schedule.days[d].when!)))),
    h('section', { class: 'day' },
      h('div', { class: 'title' },
        h('h2', {}, name, focus && h('em', {}, FOCUS[focus][0])),
        h('span', {}, `${done} من ${items.length}`)),
      focus && h('p', { class: 'hint' }, FOCUS[focus][1]),
      h('ol', {}, ...items.map((item, i) => {
        const count = filled(log.get(day, week, item.ex)?.sets)
        return h('li', { class: count >= item.sets && 'done' },
          h('a', { href: `#${day}-${i + 1}` },
            h('span', { class: 'what' }, h('b', {}, nameOf(item)), amount(item)),
            h('span', { class: 'count', 'aria-label': `سجلت ${count} من ${item.sets} مجموعات` }, ltr(`${count}/${item.sets}`))))
      }))),
    plan.days.every((d) => finished(d, week)) && week < log.LAST_WEEK && h('button', { type: 'button', class: 'main wide', click: () => {
      place.week[plan.id] = week + 1
      remember()
      location.hash === `#${plan.days[0]}` ? showDay(plan.days[0]) : (location.hash = plan.days[0])
    } }, `أكملت الأسبوع ${week}. ابدأ الأسبوع ${week + 1}`),
    account.state !== 'safe' && account.state !== 'busy' && log.backupDue() && h('p', { class: 'near' }, 'سجلاتك على هذا الجهاز فقط، ولم تنسخها منذ أسبوع. ', h('button', { type: 'button', click: openBackup }, 'انسخها الآن')),
    warmUp(),
    h('p', { class: 'hint', id: 'where' }, where()),
    h('footer', {}, h('p', {}, 'نماذج الحركة من TalktoFit وgym3d برخصة MIT. ',
      h('a', { href: `${DATA}/talktofit-LICENSE.txt`, target: '_blank', rel: 'noopener' }, 'رخصة TalktoFit'), ' ', h('a', { href: `${DATA}/equipment/gym3d-LICENSE.txt`, target: '_blank', rel: 'noopener' }, 'رخصة gym3d'))),
  ].filter((c): c is HTMLElement => Boolean(c)))
  const chosen = weeks.children[week - 1] as HTMLElement
  weeks.scrollLeft += chosen.getBoundingClientRect().left - weeks.getBoundingClientRect().left - (weeks.clientWidth - chosen.clientWidth) / 2
  warm(day, week)
}

const WHERE: Record<account.State, string> = {
  off: 'سجلاتك محفوظة على هذا الجهاز فقط.',
  wait: 'سجلاتك على جهازك. جارٍ الاتصال بحسابك…',
  busy: 'سجلاتك على جهازك. جارٍ نسخها إلى حسابك…',
  safe: 'متصل بحسابك. لا توجد سجلات فيه بعد.',
  failed: 'سجلاتك على جهازك. تعذر نسخها إلى حسابك، وستُعاد المحاولة عند فتح التطبيق.',
}

function where() {
  const count = account.held()
  return account.state === 'safe' && count ? `محفوظ على جهازك وفي حسابك ✓ عدد التمارين المسجلة في حسابك: ${count}` : WHERE[account.state]
}

/** The warm-up of the program file. */
function warmUp() {
  const sets: [string, string[]][] = [
    ['مجموعة واحدة', ['60% × 6–10']],
    ['مجموعتان', ['50% × 6–10', '70% × 4–6']],
    ['3 مجموعات', ['45% × 6–10', '65% × 4–6', '85% × 3–4']],
    ['4 مجموعات', ['45% × 6–10', '60% × 4–6', '75% × 3–5', '85% × 2–4']],
  ]
  return h('details', {}, h('summary', {}, 'طريقة الإحماء'),
    h('p', {}, '5–10 دقائق كارديو خفيف، ثم 10 تكرارات لكل جهة: أرجحة الذراعين، دوائر الذراعين، أرجحة الأرجل للأمام والخلف ثم للجانبين.'),
    h('p', {}, 'بعدها مجموعات الإحماء المكتوبة في كل تمرين، بالترتيب: النسبة من وزن التمرين × التكرارات.'),
    h('dl', {}, ...sets.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, ...v.map((step) => h('div', {}, ltr(step))))))))
}

function amount(item: Item) {
  return h('small', {}, `${item.sets} × `, ltr(item.reps), item.unit === 's' && ' ثانية', item.each && ` ${item.each}`)
}

/** A sandboxed page may not even ask for the service worker. */
function worker() {
  try {
    return navigator.serviceWorker as ServiceWorkerContainer | undefined
  } catch {
    return undefined
  }
}

/** Fetches the motions of a day, so that they also play in a gym without a signal. */
let warmed = ''
function warm(day: string, week: number) {
  const id = `${day}/${week}`
  if (warmed === id || !worker()?.controller) return
  warmed = id
  const files = new Set(itemsOf(day, week).flatMap((item) => schedule.exercises[item.ex].clips.flatMap((clip) => catalog[clip].files)))
  void (async () => {
    for (const file of files) {
      if (warmed !== id) return
      await fetch(`${DATA}/${file}`).then((r) => r.arrayBuffer()).catch(() => undefined)
    }
  })()
}

// ---- One exercise ----

let player: ExercisePlayer | undefined
function getPlayer() {
  return (player ??= new ExercisePlayer($<HTMLCanvasElement>('stage'), { data: DATA, accent: 0xff5a45 }))
}

function say(text: string) {
  $('message').textContent = text
}

function controls() {
  $('play').textContent = running ? 'إيقاف' : 'تشغيل'
  $('slow').setAttribute('aria-pressed', String(slow))
}
let running = true
let slow = false
$('play').onclick = () => {
  running = !running
  if (running) player?.play()
  else player?.pause()
  controls()
}
$('slow').onclick = () => {
  slow = !slow
  if (player) player.speed = slow ? 0.4 : 1
  controls()
}

let wanted = ''
async function load(clip: string) {
  wanted = clip
  say('جارٍ تحميل الحركة…')
  try {
    const stage = getPlayer()
    running = true
    stage.speed = slow ? 0.4 : 1
    stage.play()
    controls()
    await stage.load(clip, 'male', catalog[clip].muscles.map((m) => m.share))
    if (wanted === clip) say('')
  } catch (error) {
    if (wanted !== clip || (error instanceof DOMException && error.name === 'AbortError')) return
    console.error(error)
    say('تعذر تحميل الحركة. تأكد من الاتصال ثم افتح التمرين مرة ثانية.')
  }
}

function showExercise(day: string, index: number) {
  const plan = planOf(day)
  const week = weekOf(plan.id)
  const items = itemsOf(day, week)
  const item = items[index]
  const exercise = schedule.exercises[item.ex]
  const { focus, name: dayName } = schedule.days[day]
  const near = item.near ?? exercise.near
  const cue = item.cue ?? exercise.cue
  const tech = item.tech ? TECH[item.tech] : undefined

  const anatomy = h('div', { class: 'anatomy' })
  const open = (clip: string) => {
    anatomy.replaceChildren(...motionInfo(clip))
    void load(clip)
  }
  const heights = exercise.clips.length > 1 && h('div', { class: 'chips', role: 'group', 'aria-label': 'ارتفاع الكيبل' },
    ...exercise.clips.map((clip, i) => h('button', { type: 'button', 'aria-pressed': String(i === 0), click: (e: Event) => {
      choose(e.currentTarget as HTMLElement)
      open(clip)
    } }, ['منخفض', 'وسط', 'عالٍ'][i])))

  const facts: [string, Child][] = [
    ['المجموعات', String(item.sets)],
    [item.unit === 's' ? 'الثواني' : 'التكرارات', h('span', {}, ltr(item.reps), item.each && h('small', {}, item.each))],
    ['الراحة', item.rest && h('span', {}, ltr(item.rest.split(' ')[0]), item.rest.endsWith(' s') ? ' ث' : ' د')],
    ['توقف قبل الفشل بـ', item.spare && ltr(week === 1 ? '2-3' : item.spare)],
    ['الإحماء', item.warm && h('span', {}, ltr(item.warm), ' مجموعة')],
    ['جهد المجموعات الأولى', item.sets > 1 && item.early && h('span', {}, ltr(item.early.replace('~', '')), ' من 10')],
    ['جهد الأخيرة', item.last && h('span', {}, ltr(item.last.replace('~', '')), ' من 10')],
  ]

  details.replaceChildren(...[
    h('div', { class: 'title' }, h('div', {}, h('h1', {}, nameOf(item)), h('small', {}, ltr(exercise.en))),
      h('a', { class: 'back', href: `#${day}` }, dayName)),
    near && h('p', { class: 'near' }, h('b', {}, 'حركة مشابهة: '), near),
    heights,
    h('dl', {}, ...facts.filter(([, v]) => v).map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v)))),
    tech && h('p', {}, h('b', {}, `آخر مجموعة ${tech[0]}: `), tech[1]),
    item.safety && h('p', { class: 'near' }, h('b', {}, 'السلامة: '), item.safety),
    cue && h('p', {}, h('b', {}, 'الأداء: '), cue),
    week === 1 && item.spare && h('p', { class: 'hint' }, 'الأسبوع الأول للتعوّد: اترك 2–3 تكرارات، وثبّت أوزانك قبل أن تقترب من الفشل.'),
    logger(day, week, item),
    focus && !item.plain && h('p', {}, h('b', {}, `${FOCUS[focus][0]}: `), FOCUS[focus][1]),
    anatomy,
    item.video && h('p', {}, h('a', { class: 'video', href: item.video, target: '_blank', rel: 'noopener' }, 'فيديو شرح التمرين في يوتيوب')),
    exercise.alts.length > 0 && h('div', {}, h('b', {}, 'البدائل في برنامجك'), ...exercise.alts.map((a) => h('div', {}, ltr(a)))),
    h('nav', { class: 'steps' },
      index > 0 && h('a', { href: `#${day}-${index}` }, 'السابق'),
      index < items.length - 1 ? h('a', { class: 'main', href: `#${day}-${index + 2}` }, 'التمرين التالي')
        : h('a', { class: 'main', href: `#${day}` }, 'إنهاء اليوم')),
  ].filter((c): c is HTMLElement => Boolean(c)))
  open(exercise.clips[0])
}

function choose(button: HTMLElement) {
  for (const other of button.parentElement!.children) other.setAttribute('aria-pressed', String(other === button))
}

function motionInfo(clip: string) {
  const { muscles, mistakes } = catalog[clip]
  const forms = h('div', { class: 'chips', hidden: true, role: 'group', 'aria-label': 'المقارنة' })
  const wrongs = h('div', { class: 'chips', role: 'group', 'aria-label': 'الأخطاء الشائعة' })
  const parts = h('div', { class: 'chips', role: 'group', 'aria-label': 'العضلات' })
  const reset = (group: HTMLElement) => [...group.children].forEach((b) => b.setAttribute('aria-pressed', 'false'))

  parts.append(...muscles.map((m, i) => h('button', { type: 'button', 'aria-pressed': 'false', click: (e: Event) => {
    const button = e.currentTarget as HTMLElement
    const on = button.getAttribute('aria-pressed') === 'true'
    reset(parts)
    reset(wrongs)
    forms.hidden = true
    button.setAttribute('aria-pressed', String(!on))
    player?.compare(null)
    player?.select(on ? 0 : i + 1)
  } }, muscleNames[m.name] ?? m.name)))

  wrongs.append(...mistakes.map((m) => h('button', { type: 'button', 'aria-pressed': 'false', click: (e: Event) => {
    const button = e.currentTarget as HTMLElement
    const on = button.getAttribute('aria-pressed') === 'true'
    reset(wrongs)
    reset(parts)
    player?.select(0)
    button.setAttribute('aria-pressed', String(!on))
    forms.hidden = on
    player?.compare(on ? null : m)
    forms.replaceChildren(...(on ? [] : [true, false].map((bad) => h('button', { type: 'button', class: bad ? 'bad' : 'good', 'aria-pressed': String(bad), click: (f: Event) => {
      choose(f.currentTarget as HTMLElement)
      player?.compare(m, bad)
    } }, bad ? 'الخطأ' : 'الصحيح'))))
  } }, mistakeNames[m.label] ?? m.label)))

  return [
    h('h2', {}, 'العضلات العاملة'), parts,
    ...(mistakes.length ? [h('h2', {}, 'أخطاء شائعة'), wrongs, forms] : []),
  ]
}

/** Tells the open exercise that the log or the state of the account changed. */
let sync = (_merged: boolean) => {}

function logger(day: string, week: number, item: Item) {
  const saved = log.get(day, week, item.ex)
  const sets: log.SetEntry[] = Array.from({ length: Math.max(item.sets, saved?.sets.length ?? 0) }, (_, i) => [...(saved?.sets[i] ?? ['', ''])] as log.SetEntry)
  // Other days have other repetitions, so the same day comes first.
  const others = log.history(item.ex).filter((e) => e.id !== `${day}/${week}/${item.ex}`)
  const last = others.find((e) => e.day === day) ?? others[0]
  const note = h('p', { class: 'saved', role: 'status' })
  const past = h('div')
  const rows = h('div', { class: 'sets' })
  const many = item.unit === 's' ? 'ثانية' : 'تكرار'

  let onDevice = true
  let touched = false
  const tell = () => {
    if (!touched) return
    if (account.state === 'safe') note.textContent = onDevice ? 'محفوظ على جهازك وفي حسابك' : 'محفوظ في حسابك'
    else if (account.state === 'busy' || account.state === 'wait') note.textContent = 'جارٍ الحفظ في حسابك…'
    else note.textContent = onDevice ? 'محفوظ على جهازك' : 'لم يُحفظ: المتصفح يمنع التخزين. اخرج من التصفح الخاص.'
  }
  const keep = () => {
    touched = true
    onDevice = log.save(day, week, item.ex, sets)
    account.push()
    tell()
    past.replaceChildren(...pastTable(day, item))
  }
  const field = (set: number, part: 0 | 1, label: string, hint: string) => {
    const input = h('input', {
      id: `s${set}-${part}`, type: 'text', inputmode: part ? 'numeric' : 'decimal', autocomplete: 'off', enterkeyhint: 'next', maxlength: 6,
      placeholder: hint, 'aria-label': `المجموعة ${set + 1}: ${label}`,
    }) as HTMLInputElement
    input.value = sets[set][part]
    input.addEventListener('input', () => {
      const value = part ? log.number(input.value).split('.')[0] : log.number(input.value)
      if (value !== input.value) input.value = value
      sets[set][part] = value
      keep()
    })
    input.addEventListener('focus', () => input.select())
    input.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return
      const all = [...rows.querySelectorAll('input')]
      const next = all[all.indexOf(input) + 1]
      if (next) next.focus()
      else input.blur()
    })
    return h('label', {}, input, h('span', {}, label))
  }
  const row = (i: number) => h('div', { class: 'set' }, h('b', {}, String(i + 1)),
    field(i, 0, 'كجم', last?.sets[i]?.[0] || ''), field(i, 1, many, last?.sets[i]?.[1] || item.reps))
  rows.append(...sets.map((_, i) => row(i)))
  // Another copy arrived while this page is open. The field being typed in is left alone.
  sync = (merged) => {
    if (merged) {
      const now = log.get(day, week, item.ex)?.sets ?? []
      while (sets.length < now.length) {
        sets.push(['', ''])
        rows.append(row(sets.length - 1))
      }
      sets.forEach((set, i) => ([0, 1] as const).forEach((part) => {
        const input = rows.querySelector<HTMLInputElement>(`#s${i}-${part}`)!
        if (input !== document.activeElement) input.value = set[part] = now[i]?.[part] ?? ''
      }))
      past.replaceChildren(...pastTable(day, item))
    }
    tell()
  }
  past.append(...pastTable(day, item))

  return h('section', { class: 'log' },
    h('div', { class: 'title' }, h('h2', {}, 'سجّل مجموعاتك'), h('span', {}, `الأسبوع ${week}`)),
    last && h('p', { class: 'last' }, h('b', {}, `آخر مرة، ${last.day === day ? '' : `${schedule.days[last.day]?.name}، `}${date.format(last.at)}: `), describe(log.best(last.sets) ?? ['', ''], item.unit)),
    schedule.exercises[item.ex].load && h('p', { class: 'last' }, `سجّل: ${schedule.exercises[item.ex].load}`),
    last?.day === day && ready(last.sets, item) && h('p', { class: 'ready' }, 'وصلت لأعلى التكرارات في كل المجموعات. ارفع الوزن بأصغر زيادة متاحة.'),
    rows,
    h('div', { class: 'under' }, h('button', { type: 'button', click: () => {
      sets.push(['', ''])
      rows.append(row(sets.length - 1))
    } }, 'أضف مجموعة'),
      item.rest && h('button', { type: 'button', click: () => rest.start(rest.secondsOf(item.rest!)) }, 'ابدأ الراحة ', ltr(rest.time(rest.secondsOf(item.rest))))),
    note,
    past)
}

/** True if every set of the plan reached the top of its range: time to add weight. */
function ready(sets: log.SetEntry[], item: Item) {
  const top = Number(item.reps.split('-')[1])
  const done = sets.slice(0, item.sets)
  return item.unit !== 's' && done.length === item.sets && done.every(([weight, reps]) => weight && Number(reps) >= top)
}

/** Best set of each time on this day, with the change since the time before. */
function pastTable(day: string, item: Item) {
  const all = log.history(item.ex).filter((e) => e.day === day).flatMap((e) => {
    const top = log.best(e.sets)
    return top ? [{ ...e, top }] : []
  })
  if (!all.length) return []
  return [h('h2', {}, 'أفضل مجموعة كل مرة'), h('table', {},
    h('thead', {}, h('tr', {}, ...['التاريخ', 'الأسبوع', 'كجم', item.unit === 's' ? 'ثانية' : 'تكرار', 'الفرق'].map((t) => h('th', { scope: 'col' }, t)))),
    h('tbody', {}, ...all.map((e, i) => h('tr', {},
      h('td', {}, date.format(e.at)), h('td', {}, String(e.week)),
      h('td', {}, e.top[0] || '–'), h('td', {}, e.top[1] || '–'), h('td', {}, change(e.top, all[i + 1]?.top, item.unit))))))]
}

/** The change in weight, or in repetitions if the weight stayed the same. */
function change(now: log.SetEntry, before: log.SetEntry | undefined, unit?: string): Child {
  if (!before) return '–'
  const kilos = Math.round((Number(now[0]) - Number(before[0])) * 100) / 100
  const by = kilos || Number(now[1]) - Number(before[1])
  if (!by) return 'ثابت'
  return h('span', { class: by > 0 ? 'up' : 'down' }, ltr(by > 0 ? `+${by}` : `−${-by}`), kilos ? ' كجم' : unit === 's' ? ' ث' : ' تكرار')
}

// ---- Progress ----

function showProgress() {
  // The same exercise on another day has other repetitions, so each day is a line of its own.
  const rows = Object.entries(schedule.days).flatMap(([day, { name, weeks }]) =>
    [...new Map(weeks.flat().map((item) => [item.ex, item])).values()].flatMap((item) => {
      const tops = log.history(item.ex).filter((e) => e.day === day).flatMap((e) => {
        const top = log.best(e.sets)
        return top ? [{ at: e.at, top }] : []
      })
      return tops.length ? [{ name, item, tops }] : []
    })).sort((a, b) => b.tops[0].at - a.tops[0].at)
  const cell = ([weight, reps]: log.SetEntry) => h('td', {}, ltr(weight ? `${weight} × ${reps || '–'}` : reps))

  view.replaceChildren(
    h('header', {}, h('h1', {}, 'التقدم'), h('nav', {}, h('a', { href: `#${home()}` }, 'التمارين'))),
    rows.length
      ? h('section', { class: 'day' }, h('p', { class: 'hint' }, 'أفضل مجموعة في أول مرة وآخر مرة: الوزن بالكيلو × التكرارات.'),
        h('table', {},
          h('thead', {}, h('tr', {}, ...['التمرين', 'أول', 'آخر', 'الفرق'].map((t) => h('th', { scope: 'col' }, t)))),
          h('tbody', {}, ...rows.map(({ name, item, tops }) => {
            const first = tops[tops.length - 1].top
            return h('tr', {}, h('th', { scope: 'row' }, nameOf(item), h('small', {}, `${name}، المرات: ${tops.length}`)),
              cell(first), cell(tops[0].top), h('td', {}, tops.length > 1 ? change(tops[0].top, first, item.unit) : '–'))
          }))))
      : h('section', { class: 'day' }, h('p', {}, 'لا توجد سجلات بعد. افتح أي تمرين واكتب الوزن والتكرارات، وسيظهر تطورك هنا.')),
  )
}

// ---- Backup ----

const dialog = $<HTMLDialogElement>('backup')
const text = $<HTMLTextAreaElement>('backup-text')
function openBackup() {
  text.value = log.dump()
  $('backup-note').textContent = ''
  $('backup-where').textContent = where()
  dialog.showModal()
}
$('backup-close').onclick = () => dialog.close()
$('backup-copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(log.dump())
    log.backedUp()
    $('backup-note').textContent = 'تم النسخ.'
  } catch {
    text.value = log.dump()
    text.select()
    $('backup-note').textContent = 'حدد النص وانسخه يدويًا.'
  }
}
$('backup-restore').onclick = () => {
  try {
    $('backup-note').textContent = `تمت استعادة ${log.restore(text.value)} سجل.`
    account.push()
    route()
  } catch {
    $('backup-note').textContent = 'النص ليس نسخة صالحة. الصق النص كاملًا كما نسخته.'
  }
}

// ---- Addresses: #u1 is a day, #u1-3 its third exercise ----

/** Today's day if the plan names one, otherwise the first that is not finished this week. */
function home() {
  const { id, days } = schedule.plans.find((p) => p.id === place.plan)!
  const today = new Intl.DateTimeFormat('ar', { weekday: 'long' }).format()
  return days.find((d) => schedule.days[d].when === today) ?? days.find((d) => !finished(d, weekOf(id))) ?? days[0]
}

function route() {
  const hash = location.hash.slice(1)
  const [day, number] = hash.split('-')
  const known = Object.hasOwn(schedule.days, day)
  const index = known ? Number(number) - 1 : -1
  const exercise = known && Boolean(itemsOf(day, weekOf(planOf(day).id))[index])
  view.hidden = exercise
  details.hidden = $('player').hidden = !exercise
  if (!exercise) {
    wanted = ''
    player?.pause()
  }
  if (known) {
    place.plan = planOf(day).id
    remember()
  }
  if (exercise) showExercise(day, index)
  else if (hash === 'progress') showProgress()
  else showDay(known ? day : home())
}
let before = ''
// The stage comes back only after the tap that ended the typing. Sooner, it would slide under the finger and take the tap.
details.addEventListener('focusin', (e) => {
  if (e.target instanceof HTMLInputElement) document.body.classList.add('typing')
})
details.addEventListener('focusout', () => setTimeout(() => {
  if (!(document.activeElement instanceof HTMLInputElement)) document.body.classList.remove('typing')
}, 400))

addEventListener('hashchange', () => {
  route()
  // Changing the day keeps the place on the page.
  const kind = location.hash.replace(/^#[a-z0-9]+$/, '#')
  if (kind !== before) scrollTo(0, 0)
  before = kind
})
route()
void account.connect((merged) => {
  if (view.hidden) sync(merged)
  else if (merged) route()
  else {
    const line = document.getElementById('where')
    if (line) line.textContent = where()
  }
})

if (import.meta.env.PROD) void worker()?.register('./sw.js').catch(() => undefined)
void (async () => navigator.storage?.persist?.())().catch(() => undefined)
