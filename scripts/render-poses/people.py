#!/usr/bin/env python3
"""Render the people cutouts, the waving mascot and the four step illustrations.

Usage (from the repo root):
  python3 scripts/render-poses/people.py [--only person-1,mascot-wave,download]
Outputs (transparent WebP):
  public/images/people/person-1..8.webp   1100px tall
  public/images/melo/mascot-wave.webp     waist up, 1100px tall
  public/images/steps/<step>.webp         1000x1000
"""
import argparse
import os
import shutil
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from render import REPO, contact_sheet, decode, downscale, make_site, save_webp, serve, tight, touches_edge  # noqa: E402

IMG = os.path.join(REPO, 'public', 'images')
PEOPLE = [f'person-{i}' for i in range(1, 9)]
STEPS = ['download', 'login', 'avatar', 'journey']
CHROME = dict(executable_path='/usr/bin/google-chrome',
              args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])


def square(img, size, margin=0.06):
    """Centre the picture, shadow included, in a square with a clear margin."""
    x0, y0, x1, y1 = img.getchannel('A').point(lambda v: 255 if v > 3 else 0).getbbox()
    side = round(max(x1 - x0, y1 - y0) / (1 - 2 * margin))
    out = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    out.paste(img.crop((x0, y0, x1, y1)), ((side - (x1 - x0)) // 2, (side - (y1 - y0)) // 2))
    return downscale(out, (size, size))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--only', default='')
    ap.add_argument('--sheet', default='')
    args = ap.parse_args()
    names = args.only.split(',') if args.only else PEOPLE + ['mascot-wave'] + STEPS
    for d in ('people', 'steps', 'melo'):
        os.makedirs(os.path.join(IMG, d), exist_ok=True)
    site = make_site()
    httpd = serve(site)
    root = f'http://127.0.0.1:{httpd.server_address[1]}'
    done = []

    def save(img, path):
        size, q = save_webp(img, path)
        done.append(path)
        print(f'{os.path.relpath(path, IMG)}  {img.width}x{img.height}  {size / 1024:.0f}KB  q={q}', flush=True)

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(**CHROME)
            page = browser.new_page()
            page.set_default_timeout(600_000)
            page.on('pageerror', lambda e: print('  [page error]', e))
            if any(n != 'mascot-wave' for n in names):
                page.goto(f'{root}/people.html')
                page.evaluate('window.ready')
            for n in names:
                if n in PEOPLE:
                    img = decode(page.evaluate('(n) => window.renderPerson(n)', n))
                    if touches_edge(img):
                        print(f'  WARNING {n}: touches the canvas edge')
                    save(tight(img, 1100), os.path.join(IMG, 'people', f'{n}.webp'))
                elif n in STEPS:
                    img = decode(page.evaluate('(n) => window.renderStep(n)', n))
                    if touches_edge(img):
                        print(f'  WARNING {n}: touches the canvas edge')
                    save(square(img, 1000), os.path.join(IMG, 'steps', f'{n}.webp'))
            if 'mascot-wave' in names:
                page.goto(f'{root}/render.html')
                page.evaluate('window.ready')
                img = decode(page.evaluate('(o) => window.renderShot(o)', dict(pose=5, yaw=14, kind='full', size=4400)))
                x0, y0, x1, y1 = img.getchannel('A').getbbox()
                cut = img.crop((x0, y0, x1, y0 + int((y1 - y0) * 0.47)))
                bb = cut.getchannel('A').getbbox()
                cut = cut.crop((bb[0], 0, bb[2], cut.height))
                pad = int(cut.height * 0.04)
                out = Image.new('RGBA', (cut.width + 2 * pad, cut.height + pad), (0, 0, 0, 0))
                out.paste(cut, (pad, pad))
                save(downscale(out, (round(out.width * 1100 / out.height), 1100)), os.path.join(IMG, 'melo', 'mascot-wave.webp'))
            browser.close()
    finally:
        httpd.shutdown()
        shutil.rmtree(site, ignore_errors=True)
    if args.sheet:
        contact_sheet(done, args.sheet)


if __name__ == '__main__':
    main()
