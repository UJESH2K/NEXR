import { existsSync } from 'node:fs'
import { basename, extname, join } from 'node:path'

const inPublic = (src: string) => existsSync(join(process.cwd(), 'public', src))

/**
 * The file to show for a picture slot, or undefined while there is none.
 *
 * A final image in public/images/final/ with the same name (any of .webp .jpg
 * .jpeg .png) wins over the stand-in, so delivering an image is dropping a file
 * in one folder. Checked on the server at build time, so nothing jumps.
 */
export function pictureFor(src: string) {
  const name = basename(src, extname(src))
  const final = ['.webp', '.jpg', '.jpeg', '.png'].map((ext) => `/images/final/${name}${ext}`).find(inPublic)
  return final ?? (inPublic(src) ? src : undefined)
}
