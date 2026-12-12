"""Optional smoke test. Requires Playwright Python and Microsoft Edge."""
import json
from pathlib import Path
import sys

from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:5174/world/'
ROOT = Path(__file__).resolve().parents[1]
CATALOG = json.loads((ROOT / '_data/software.json').read_text(encoding='utf-8'))


def check(browser, width, height):
    page = browser.new_page(viewport=dict(width=width, height=height),
                            is_mobile=width < 600, has_touch=width < 600)
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    try:
        page.goto(URL, wait_until='domcontentloaded')
        page.wait_for_selector('.marker')
        page.click('#day')
        assert page.locator('body.day').count() == 1
        page.click('#day')
        page.click('#places')
        assert page.locator('.place').count() == 5
        for index in range(5):
            page.locator('.place').nth(index).click()
            assert page.locator('#inside h2').inner_text()
            if index == 0:
                assert page.locator('.entry').count() > 0
                page.fill('input[type=search]', 'no-match-000000000')
                assert page.locator('.entry').count() == 0
            if index == 1:
                links = page.locator('a.entry').evaluate_all('els=>els.map(e=>e.getAttribute("href"))')
                assert links == [item['siteUrl'] for item in CATALOG['products']]
            page.get_by_text('查看岛屿地图').click()
        assert '5 / 5' in page.locator('#inside').inner_text()
        page.click('#close')
        page.click('#ride')
        altitude = 3.3
        for score, goal in enumerate([5.25, 2.5, 4.7, 1.75, 3.9, 5.5, None], 1):
            page.wait_for_function("n=>document.querySelectorAll('#gems .lit').length===n",
                                   arg=score, timeout=20000)
            if goal is not None:
                page.mouse.move(width / 2, height * .47)
                page.mouse.down()
                page.mouse.move(width / 2, height * (.47 - (goal - altitude) / 10))
                page.mouse.up()
                altitude = goal
        page.wait_for_selector('.medal')
        with page.expect_download() as export:
            page.click('#inside .action')
        assert export.value.path().read_bytes()[:8] == bytes.fromhex('89504e470d0a1a0a')
        page.reload()
        page.click('#places')
        assert '星海领航员' in page.locator('#inside').inner_text()
        assert not errors, errors
        print(width, height, 'OK', flush=True)
    finally:
        page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        edge = pw.chromium.launch(channel='msedge', args=['--enable-unsafe-swiftshader'])
        try:
            check(edge, 1180, 740)
            check(edge, 390, 844)
        finally:
            edge.close()
