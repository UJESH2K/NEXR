#!/usr/bin/env python3
"""Render the MeloWorld scenes (opaque WebP; 1600x1000, the story ones 1200x1200).

Usage (from the repo root):  python3 scripts/render-poses/world.py [--only gathering,play]
Scenes are defined in world.js; the people in them come from cast.js.
Outputs public/images/world/<scene>.webp and a contact sheet (--sheet).
"""
import argparse
import io
import os
import shutil
import sys

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from render import REPO, decode, make_site, serve  # noqa: E402

OUT = os.path.join(REPO, 'public', 'images', 'world')
SCENES = ['gathering', 'one-on-one', 'play', 'bubble', 'language', 'arrive',
          'alone', 'hesitate', 'relief',
          'workplace', 'campus', 'therapy', 'vr-practice']
MAX_BYTES = 220_000


def save_webp(img, path):
    for q in (88, 84, 80, 76, 72, 68, 64):
        buf = io.BytesIO()
        img.save(buf, 'WEBP', quality=q, method=6)
        if buf.tell() <= MAX_BYTES:
            break
    with open(path, 'wb') as f:
        f.write(buf.getvalue())
    return buf.tell(), q


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--only', default='')
    ap.add_argument('--sheet', default='/home/claude/shots/world_sheet.png')
    args = ap.parse_args()
    names = args.only.split(',') if args.only else SCENES
    os.makedirs(OUT, exist_ok=True)
    site = make_site()
    httpd = serve(site)
    url = f'http://127.0.0.1:{httpd.server_address[1]}/world.html'
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(
                executable_path='/usr/bin/google-chrome',
                args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader',
                      '--ignore-gpu-blocklist'])
            page = browser.new_page()
            page.set_default_timeout(600_000)
            page.on('pageerror', lambda e: print('  [page error]', e))
            page.on('console', lambda m: m.type == 'error' and '404' not in m.text and print('  [page]', m.text))
            page.goto(url)
            print('scenes:', page.evaluate('window.ready'))
            for name in names:
                img = decode(page.evaluate('(n) => window.renderScene(n)', name)).convert('RGB')
                img = img.resize((img.width // 2, img.height // 2), Image.LANCZOS)  # rendered at 2x
                size, q = save_webp(img, os.path.join(OUT, f'{name}.webp'))
                print(f'{name}.webp  {img.width}x{img.height}  {size / 1024:.0f}KB  q={q}', flush=True)
            browser.close()
    finally:
        httpd.shutdown()
        shutil.rmtree(site, ignore_errors=True)
    if args.sheet:
        # Rows of thumbnails at one height.
        th, gap, rows, row, x = 460, 10, [], [], 0
        for name in SCENES:
            path = os.path.join(OUT, f'{name}.webp')
            if not os.path.exists(path):
                continue
            im = Image.open(path).convert('RGB')
            im = im.resize((round(im.width * th / im.height), th), Image.LANCZOS)
            if row and x + im.width > 2250:
                rows.append(row)
                row, x = [], 0
            row.append((name, im, x))
            x += im.width + gap
        rows.append(row)
        sheet = Image.new('RGB', (max(r[-1][2] + r[-1][1].width for r in rows), (th + 24) * len(rows)), (255, 255, 255))
        for j, r in enumerate(rows):
            for name, im, x in r:
                sheet.paste(im, (x, j * (th + 24)))
                ImageDraw.Draw(sheet).text((x + 6, j * (th + 24) + th + 6), name, fill=(0, 0, 0))
        os.makedirs(os.path.dirname(args.sheet), exist_ok=True)
        sheet.save(args.sheet)
        print('sheet:', args.sheet)


if __name__ == '__main__':
    main()
