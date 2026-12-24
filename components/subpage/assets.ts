import { createHash } from 'node:crypto'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { basename, extname, join } from 'node:path'

const inPublic = (src: string) => existsSync(join(process.cwd(), 'public', src))

/** One short stamp per picture, made from its content; read again only when the file changes. */
const stamps = new Map<string, string>()
function stamp(src: string) {
  const file = join(process.cwd(), 'public', src)
  const key = `${file}:${statSync(file).mtimeMs}`
  let made = stamps.get(key)
  if (!made) {
    made = createHash('md5').update(readFileSync(file)).digest('hex').slice(0, 8)
    stamps.set(key, made)
  }
  return made
}

/**
 * The file to show for a picture slot, or undefined while there is none.
 *
 * A final image in public/images/final/ with the same name (any of .webp .jpg
 * .jpeg .png) wins over the stand-in, so delivering an image is dropping a file
 * in one folder. Checked on the server at build time, so nothing jumps.
 *
 * The address ends in a stamp of the content (?v=...). A picture replaced under
 * the same name gets a new address, so no browser goes on showing the old one.
 */
export function pictureFor(src: string) {
  const name = basename(src, extname(src))
  const final = ['.webp', '.jpg', '.jpeg', '.png'].map((ext) => `/images/final/${name}${ext}`).find(inPublic)
  const file = final ?? (inPublic(src) ? src : undefined)
  return file && `${file}?v=${stamp(file)}`
}
