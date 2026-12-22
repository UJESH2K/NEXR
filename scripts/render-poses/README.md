# render-poses

Every picture of the mascot, the people and MeloWorld is rendered from here: three.js in headless Chrome with SwiftShader. Needs Playwright for Python, Pillow, numpy, and Chrome at `/usr/bin/google-chrome`. Run from the repo root. All three scripts accept `--only name,name` and `--sheet path`.

| Script | Writes | Defined in |
|---|---|---|
| `world.py` | `public/images/world/`: 13 scenes | `world.js` |
| `people.py` | `public/images/people/`, `public/images/steps/`, `melo/mascot-wave.webp` | `people.js`, `steps.js` |
| `render.py` | `public/images/melo/`: mascot poses and busts, plus the retired recoloured `avatar-2..4` | `render.js` |

- **Who appears where.** The mascot (`public/models/character-v2.glb`, loaded by `common.js`) is NEXR's guide. In the scenes she appears in `one-on-one` only. Everyone else comes from `cast.js`.
- **`cast.js`** holds 14 adults. Each is assembled from parts of several base bodies, with their own build, head shape, colours and generated clothing (kurta, sari, headscarf, turban, beard, glasses, backpack, VR headset). To add someone, add an entry to `CAST`.
- **Posing.** `makePerson(id, { clip, t, legs, aim, palm, grip, head, wear })`. `aim` gives limb directions in the person's own frame: x = their left, y = up, z = ahead. Use `legs: 'IdleNeutral'` with the `Talk` clip, whose own stance is too wide.
- **`stage.js`** is the set (dusk sky, terrain, trees, light). **`props.js`** is the furniture and small objects.
- **`people/`** holds the base bodies and clips by Quaternius, CC0 1.0. See `people/LICENSE.txt`.
- Images are rendered at 2x and downscaled. Cutouts are resampled in premultiplied alpha, so edges have no dark halo. Random placement is seeded, so a re-run gives the same picture.
