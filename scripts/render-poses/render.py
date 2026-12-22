#!/usr/bin/env python3
"""Render the NEXR character's six poses as transparent WebP cutouts.

Usage (from the repo root):  python3 scripts/render-poses/render.py
Needs: playwright (python), Pillow, Google Chrome at /usr/bin/google-chrome.
Writes public/images/melo/*.webp and a QA contact sheet (see --sheet).
"""
import argparse
import base64
import functools
import http.server
import io
import os
import shutil
import tempfile
import threading

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

from recolor import write_variants

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(REPO, 'public', 'images', 'melo')

# Front three-quarter yaw, and the extra turn for the "side" variants.
YAW = 22
SIDE_YAW = YAW + 35
FULL_H = 1100        # output height of full-body images
BUST = 800           # output size of bust crops
SS = 2               # supersampling factor
PAD = 0.04           # padding around the tight crop
MAX_BYTES = 180_000

CREAM = (0xF4, 0xEB, 0xDD)
DARK = (0x2A, 0x1A, 0x10)


def make_site(variants=False):
    """Temp folder of symlinks: every page/module here plus three, draco and models."""
    d = tempfile.mkdtemp(prefix='render-poses-')
    links = {
        'three': os.path.join(REPO, 'node_modules', 'three'),
        'draco': os.path.join(REPO, 'public', 'draco'),
        'models': os.path.join(REPO, 'public', 'models'),
        'people': os.path.join(HERE, 'people'),
    }
    for f in os.listdir(HERE):
        if f.endswith(('.js', '.html')):
            links[f] = os.path.join(HERE, f)
    for name, target in links.items():
        os.symlink(target, os.path.join(d, name))
    if variants:
        os.makedirs(os.path.join(d, 'tex'))
        write_variants(os.path.join(REPO, 'public', 'models', 'character-v2.glb'),
                       os.path.join(d, 'tex'))
    return d


def serve(root):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass

    Quiet.extensions_map = {**Quiet.extensions_map, '.js': 'text/javascript',
                            '.wasm': 'application/wasm'}
    httpd = http.server.ThreadingHTTPServer(
        ('127.0.0.1', 0), functools.partial(Quiet, directory=root))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def decode(data_url):
    raw = base64.b64decode(data_url.split(',', 1)[1])
    return Image.open(io.BytesIO(raw)).convert('RGBA')


def downscale(img, size):
    # Resample in premultiplied space so edge pixels never pick up the black
    # of the transparent clear colour (that is what causes dark halos).
    return img.convert('RGBa').resize(size, Image.LANCZOS).convert('RGBA')


def clean_alpha(img):
    # Zero the colour of fully transparent pixels and drop near-invisible
    # specks; keeps WebP small and edges tidy.
    r, g, b, a = img.split()
    a = a.point(lambda v: 0 if v < 3 else v)
    mask = a.point(lambda v: 255 if v else 0)
    black = Image.new('RGB', img.size, (0, 0, 0))
    rgb = Image.composite(Image.merge('RGB', (r, g, b)), black, mask)
    return Image.merge('RGBA', (*rgb.split(), a))


def tight(img, height):
    """Crop to the alpha bounding box with PAD, then scale to `height`."""
    bbox = img.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    x0, y0, x1, y1 = bbox
    bw, bh = x1 - x0, y1 - y0
    p = int(round(max(bw, bh) * PAD))
    canvas = Image.new('RGBA', (bw + 2 * p, bh + 2 * p), (0, 0, 0, 0))
    canvas.paste(img.crop(bbox), (p, p))
    scale = height / canvas.height
    return downscale(canvas, (max(1, round(canvas.width * scale)), height))


def save_webp(img, path):
    img = clean_alpha(img)
    for q in (90, 86, 82, 78, 74, 70):
        buf = io.BytesIO()
        img.save(buf, 'WEBP', quality=q, alpha_quality=100, method=6, exact=False)
        if buf.tell() <= MAX_BYTES:
            break
    with open(path, 'wb') as f:
        f.write(buf.getvalue())
    return buf.tell(), q


def touches_edge(img):
    a = img.getchannel('A')
    w, h = a.size
    edges = [a.crop((0, 0, w, 1)), a.crop((0, h - 1, w, h)),
             a.crop((0, 0, 1, h)), a.crop((w - 1, 0, w, h))]
    return [i for i, e in enumerate(edges) if e.getextrema()[1] > 8]


def contact_sheet(paths, dest):
    tiles = []
    for p in paths:
        im = Image.open(p).convert('RGBA')
        s = 420 / im.height
        im = im.resize((round(im.width * s), 420), Image.LANCZOS)
        pair = Image.new('RGB', (im.width * 2 + 30, 470), (255, 255, 255))
        for i, bg in enumerate((CREAM, DARK)):
            tile = Image.new('RGB', (im.width + 10, 430), bg)
            tile.paste(im, (5, 5), im)
            pair.paste(tile, (5 + i * (im.width + 15), 5))
        ImageDraw.Draw(pair).text((8, 445), os.path.basename(p), fill=(0, 0, 0))
        tiles.append(pair)
    # Flow tiles into rows no wider than 2400px.
    rows, row, x = [], [], 0
    for t in tiles:
        if row and x + t.width > 2400:
            rows.append(row)
            row, x = [], 0
        row.append(t)
        x += t.width
    rows.append(row)
    width = max(sum(t.width for t in r) for r in rows)
    sheet = Image.new('RGB', (width, 470 * len(rows)), (255, 255, 255))
    for j, r in enumerate(rows):
        x = 0
        for t in r:
            sheet.paste(t, (x, j * 470))
            x += t.width
    sheet.save(dest)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--sheet', default='/home/claude/shots/poses_sheet.png')
    ap.add_argument('--only', default='', help='comma-separated names to render')
    args = ap.parse_args()
    os.makedirs(OUT, exist_ok=True)

    site = make_site(variants=True)
    httpd = serve(site)
    url = f'http://127.0.0.1:{httpd.server_address[1]}/render.html'
    jobs = [(f'pose-{i + 1}', dict(pose=i, yaw=YAW, kind='full')) for i in range(6)]
    jobs += [('pose-1-side', dict(pose=0, yaw=SIDE_YAW, kind='full')),
             ('pose-4-side', dict(pose=3, yaw=SIDE_YAW, kind='full')),
             ('bust-1', dict(pose=0, yaw=YAW, kind='bust')),
             ('bust-3', dict(pose=2, yaw=YAW, kind='bust')),
             # Recoloured avatars (palettes in recolor.py), each in its own pose.
             ('avatar-2', dict(pose=3, yaw=YAW, kind='full', variant=2)),
             ('avatar-3', dict(pose=1, yaw=-YAW, kind='full', variant=3)),
             ('avatar-4', dict(pose=5, yaw=YAW, kind='full', variant=4))]
    if args.only:
        keep = set(args.only.split(','))
        jobs = [j for j in jobs if j[0] in keep]
    written = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(
                executable_path='/usr/bin/google-chrome',
                args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader',
                      '--ignore-gpu-blocklist'])
            page = browser.new_page()
            page.on('console', lambda m: print('  [page]', m.text))
            page.on('pageerror', lambda e: print('  [page error]', e))
            page.goto(url)
            print('loaded:', page.evaluate('window.ready'))
            for name, opts in jobs:
                if opts['kind'] == 'full':
                    opts['size'] = int(FULL_H * 1.12 * SS)
                else:
                    opts['size'] = BUST * SS
                img = decode(page.evaluate('(o) => window.renderShot(o)', opts))
                if opts['kind'] == 'full':
                    clipped = touches_edge(img)
                    if clipped:
                        print(f'  WARNING {name}: figure touches canvas edge {clipped}')
                    out = tight(img, FULL_H)
                else:
                    out = downscale(img, (BUST, BUST))
                path = os.path.join(OUT, f'{name}.webp')
                size, q = save_webp(out, path)
                print(f'{name}.webp  {out.width}x{out.height}  {size / 1024:.0f}KB  q={q}')
                written.append(path)
            browser.close()
    finally:
        httpd.shutdown()
        shutil.rmtree(site, ignore_errors=True)
    if args.sheet:
        os.makedirs(os.path.dirname(args.sheet), exist_ok=True)
        contact_sheet(written, args.sheet)
        print('sheet:', args.sheet)


if __name__ == '__main__':
    main()
