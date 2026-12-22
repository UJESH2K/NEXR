"""Prints the real text sizes (px) of every text style, for docs/DESIGN-GUIDE.md.

Run the site on :3000, then:  python3 scripts/measure-type.py
Needs Playwright for Python and Chrome.
"""
import asyncio, os, shutil
from playwright.async_api import async_playwright

STYLES = {
    '/': ['beat-eyebrow', 'beat-title', 'beat-title--long', 'beat-title--tagline', 'beat-lead', 'beat-body',
          'aside-statement', 'aside-lead', 'aside-body', 'door__btn', 'door__question', 'door__body',
          'point__key', 'point__rest', 'scene-form__heading', 'scene-btn', 'template-note'],
    '/meloworld': None, '/melovr': None, '/about': None,
}
SIZES = [(1920, 970), (1440, 900), (390, 844)]
JS = """(only) => { const out = {}; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
while (w.nextNode()) { if (!w.currentNode.textContent.trim()) continue; const own = w.currentNode.parentElement
  if (own.closest('script,style,.sr-only,nextjs-portal')) continue
  for (let e = own, d = 0; e && d < 3; e = e.parentElement, d++) for (const c of e.classList) {
    if (only ? !only.includes(c) : !/^(sp-|btn-|scene-btn$|foot)/.test(c) || d > 0) continue
    const s = getComputedStyle(own); if (!e.getClientRects().length && !only) continue
    out[c] = [Math.round(parseFloat(s.fontSize) * 10) / 10, s.fontWeight, s.fontFamily.split(',')[0].replace(/["']|_\\w+/g, '')] } }
return out }"""

async def main():
    table = {}
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path=os.environ.get('CHROME') or shutil.which('google-chrome'))
        for w, h in SIZES:
            ctx = await browser.new_context(viewport={'width': w, 'height': h}, reduced_motion='reduce')
            page = await ctx.new_page()
            for path, only in STYLES.items():
                await page.goto('http://localhost:3000' + path, wait_until='networkidle')
                await page.wait_for_timeout(800)
                for name, (px, weight, font) in (await page.evaluate(JS, only)).items():
                    table.setdefault(name, {'font': font, 'weight': weight})[w] = px
            await ctx.close()
        await browser.close()
    print(f"{'style':28}{'font':14}{'weight':8}" + ''.join(f'{w:>8}' for w, _ in SIZES))
    for name, row in table.items():
        print(f"{name:28}{row['font'][:12]:14}{row['weight']:8}" + ''.join(f"{row.get(w, '-'):>8}" for w, _ in SIZES))

asyncio.run(main())
