"""Recolour the character's base-colour texture into avatar variants.

The texture is flat-painted, so every pixel is close to one of a few known
swatches. Each pixel is soft-assigned to those swatches (Gaussian weights on
RGB distance) and moved by a per-channel ratio toward the target colour for
that swatch, which keeps painted detail (blush, seams, lashes) and
anti-aliased boundaries intact.
"""
import io
import json
import struct

import numpy as np
from PIL import Image

# Swatches measured from texture 0 of character-v2.glb.
SWATCH = {
    'suit': (255, 255, 255),
    'hair': (102, 52, 65),
    'hair_hi': (136, 83, 82),
    'skin': (251, 207, 187),
    # Lips and blush follow the skin shift (else lips snap to the trim colour).
    'lip': (227, 118, 114),
    'lip_hi': (231, 138, 130),
    'blush': (245, 170, 156),
    'trim': (243, 138, 71),
    # Kept as they are; listed so nearby pixels are not pulled elsewhere.
    'navy': (56, 56, 73),
    'brown': (81, 40, 30),
    'cream': (245, 237, 225),
}

VARIANTS = {
    1: {},  # original
    2: {  # espresso suit, apricot trim, black hair, warm tan skin
        'suit': (66, 42, 30), 'trim': (255, 186, 128), 'hair': (30, 24, 24),
        'hair_hi': (52, 42, 40), 'skin': (214, 160, 128)},
    3: {  # terracotta suit, cream trim, dark brown hair, deep skin
        'suit': (192, 96, 64), 'trim': (244, 235, 221), 'hair': (52, 33, 24),
        'hair_hi': (78, 52, 38), 'skin': (156, 104, 78)},
    4: {  # sand suit, deep teal-green trim, auburn hair, light-medium skin
        'suit': (222, 194, 156), 'trim': (47, 93, 87), 'hair': (118, 50, 30),
        'hair_hi': (150, 74, 46), 'skin': (238, 188, 156)},
}


def base_texture(glb_path):
    b = open(glb_path, 'rb').read()
    n = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + n])
    start = 20 + n + 8
    mat = j['materials'][0]
    tex = j['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]
    src = tex.get('extensions', {}).get('EXT_texture_webp', {}).get('source', tex.get('source'))
    bv = j['bufferViews'][j['images'][src]['bufferView']]
    off = start + bv.get('byteOffset', 0)
    return Image.open(io.BytesIO(b[off:off + bv['byteLength']])).convert('RGBA')


def recolor(img, variant, sigma=13.0):
    targets = VARIANTS[variant]
    if not targets:
        return img
    arr = np.asarray(img).astype(np.float32)
    rgb, a = arr[..., :3], arr[..., 3:]
    names = list(SWATCH)
    cents = np.array([SWATCH[k] for k in names], np.float32)
    d2 = ((rgb[..., None, :] - cents) ** 2).sum(-1)  # H, W, K
    w = np.exp(-(d2 - d2.min(-1, keepdims=True)) / (2 * sigma ** 2))
    w /= w.sum(-1, keepdims=True)
    skin_ratio = np.array(targets.get('skin', SWATCH['skin']), np.float32) / np.array(SWATCH['skin'], np.float32)
    out = np.zeros_like(rgb)
    for k, name in enumerate(names):
        if name in ('lip', 'lip_hi', 'blush'):
            ratio = skin_ratio
        else:
            t = np.array(targets.get(name, SWATCH[name]), np.float32)
            ratio = t / np.maximum(cents[k], 1)
        out += w[..., k:k + 1] * np.clip(rgb * ratio, 0, 255)
    return Image.fromarray(np.concatenate([out, a], -1).round().astype(np.uint8), 'RGBA')


def write_variants(glb_path, dest_dir):
    base = base_texture(glb_path)
    paths = {}
    for v in VARIANTS:
        p = f'{dest_dir}/variant-{v}.png'
        recolor(base, v).save(p)
        paths[v] = p
    return paths


if __name__ == '__main__':
    import sys
    write_variants(sys.argv[1], sys.argv[2])
