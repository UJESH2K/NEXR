"""Renders the drawings in index.html to public/images/clay/*.webp.

Run from the project folder:  python3 scripts/render-clay/render.py
Needs Playwright for Python, Pillow, numpy and Chrome.
"""
import asyncio, base64, io, os, shutil, subprocess, sys, time
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright

OUT = 'public/images/clay'
NAMES = {
    'connect': 'start-1', 'experience': 'start-2', 'setup': 'start-3', 'integrate': 'start-4',
    'scenario': 'what-1', 'world': 'what-2', 'chairs': 'what-3',
    'lock': 'thought-1', 'empty': 'thought-2', 'unplugged': 'thought-3', 'wilt': 'thought-4', 'letter': 'connect-1',
}

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path=os.environ.get('CHROME') or shutil.which('google-chrome'),
                                          args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        page = await browser.new_page(viewport={'width': 900, 'height': 900})
        await page.goto('http://localhost:8123/scripts/render-clay/index.html')
        await page.wait_for_function('window.ready', timeout=60000)
        for model, file in NAMES.items():
            data = await page.evaluate('name => shot(name)', model)
            pixels = np.array(Image.open(io.BytesIO(base64.b64decode(data.split(',')[1]))).convert('RGBA'))
            pixels[..., :3] = (pixels[..., :3] * np.array([.955, .895, .83])).astype('uint8')  # white becomes cream
            image = Image.fromarray(pixels)
            image = image.crop(image.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox())
            image.thumbnail((620, 620))
            image.save(f'{OUT}/{file}.webp', quality=90)
        await browser.close()

server = subprocess.Popen([sys.executable, '-m', 'http.server', '8123'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    asyncio.run(main())
finally:
    server.kill()
