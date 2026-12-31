// Copies only the 3D files that src/schedule.json needs out of a clone of
// https://github.com/cihataykas/talktofit-3d-exercises
// Usage: npm run data -- <path to the clone>
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const clone = process.argv[2]
if (!clone) throw new Error('Usage: npm run data -- <path to talktofit-3d-exercises>')
const from = join(clone, 'data')
const to = 'public/data'
const SEX = 'male'

const read = (path) => JSON.parse(readFileSync(path, 'utf8'))
const all = new Map(read(join(from, 'catalog.json')).map((e) => [e.id, e]))
const schedule = read('src/schedule.json')
const ids = new Set(Object.values(schedule.exercises).flatMap((e) => e.clips))

rmSync(to, { recursive: true, force: true })
const copied = new Set()
const copy = (file) => {
  if (copied.has(file)) return
  copied.add(file)
  mkdirSync(dirname(join(to, file)), { recursive: true })
  cpSync(join(from, file), join(to, file))
}

const catalog = {}
for (const id of [...ids].sort()) {
  const entry = all.get(id)
  if (!entry) throw new Error(`Unknown motion "${id}"`)
  const clip = `clips/${id}-${SEX}.bin`
  const bytes = readFileSync(join(from, clip))
  const header = JSON.parse(bytes.subarray(8, bytes.readUInt32LE(4)).toString('utf8'))
  const equipment = [header.prop, header.stationary, ...(header.pieces ?? []).map((p) => p[0]), ...(header.rigid ?? [])]
  const files = [
    clip,
    `skins/${SEX}.jpg`,
    ...[`rigs/${header.rig}`, ...equipment.filter(Boolean).map((name) => `equipment/${name}`)]
      .flatMap((name) => [`${name}.json`, `${name}.bin`]),
  ]
  files.forEach(copy)
  catalog[id] = { muscles: entry.muscles, mistakes: entry.mistakes, files: [...new Set(files)] }
}
copy('equipment/gym3d-LICENSE.txt')
cpSync(join(clone, 'LICENSE'), join(to, 'talktofit-LICENSE.txt'))
writeFileSync('src/catalog.json', JSON.stringify(catalog, null, 1) + '\n')
console.log(`${ids.size} motions, ${copied.size} files`)
