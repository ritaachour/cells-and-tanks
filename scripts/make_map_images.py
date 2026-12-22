#!/usr/bin/env python3
"""Rebuild assets/map.png and assets/og.png from the live map page.

Serves the repository locally, renders map/index.html in headless Chromium,
and saves two pictures:
  assets/map.png  1368 px wide, the full map from its heading to the last row
  assets/og.png   1200 x 630 social preview card
Run from anywhere:  python3 scripts/make_map_images.py
"""
import functools
import http.server
import threading
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
MAP_OUT = ROOT / "assets" / "map.png"
OG_OUT = ROOT / "assets" / "og.png"

# Page furniture that should not appear in the pictures.
BASE_HIDE = "#map-key-new, .skip-link, .map-lede, .top-nav, h1, #colony-canvas, .map-info { display: none !important; }"
MAP_CSS = BASE_HIDE + " .map h2 { border-top: 0 !important; margin-top: 0 !important; }"
OG_CSS = BASE_HIDE + " #map-sticky { display: none !important; } .map h2 { border-top: 0 !important; margin-top: 0 !important; }"

MAP_PAD_TOP = 66      # CSS px of black above the heading
MAP_PAD_BOTTOM = 40   # CSS px of black below the last row
OG_HEADING_TOP = 75   # px from the top of the card to the heading text


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve():
    handler = functools.partial(QuietHandler, directory=str(ROOT))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server


def open_map(browser, port, width, height, scale, css):
    page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=scale)
    page.goto(f"http://127.0.0.1:{port}/map/")
    page.wait_for_selector("#map-chart .mk")
    page.add_style_tag(content=css)
    page.evaluate("() => document.fonts.ready")
    page.wait_for_timeout(500)
    return page


def box(page, selector):
    return page.evaluate(
        "(s) => { const r = document.querySelector(s).getBoundingClientRect();"
        " return { top: r.top + scrollY, bottom: r.bottom + scrollY }; }",
        selector,
    )


def content_top(path):
    """First row of pixels that is not black, used to place the heading."""
    im = Image.open(path).convert("L")
    w, h = im.size
    px = im.load()
    for y in range(h):
        if any(px[x, y] > 40 for x in range(w)):
            return y
    return 0


def main():
    server = serve()
    port = server.server_address[1]
    tmp_map = ROOT / "assets" / ".map_full.png"
    tmp_og = ROOT / "assets" / ".og_full.png"
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()

            # Full map: 684 CSS px wide at 2x, so 1368 px wide.
            page = open_map(browser, port, 684, 1800, 2, MAP_CSS)
            heading = box(page, ".map h2")
            chart = box(page, "#map-chart")
            page.screenshot(path=str(tmp_map), full_page=True)
            page.close()

            # Social card: 1200 CSS px wide at 1x.
            page = open_map(browser, port, 1200, 900, 1, OG_CSS)
            page.screenshot(path=str(tmp_og), full_page=True)
            page.close()
            browser.close()
    finally:
        server.shutdown()

    full = Image.open(tmp_map).convert("RGB")
    top = max(0, round((heading["top"] - MAP_PAD_TOP) * 2))
    bottom = min(full.size[1], round((chart["bottom"] + MAP_PAD_BOTTOM) * 2))
    full.crop((0, top, 1368, bottom)).save(MAP_OUT, optimize=True)

    card = Image.open(tmp_og).convert("RGB")
    og_top = max(0, content_top(tmp_og) - OG_HEADING_TOP)
    canvas = Image.new("RGB", (1200, 630), (0, 0, 0))
    canvas.paste(card.crop((0, og_top, 1200, og_top + 630)), (0, 0))
    canvas.save(OG_OUT, optimize=True)

    tmp_map.unlink()
    tmp_og.unlink()
    for out in (MAP_OUT, OG_OUT):
        print(out.relative_to(ROOT), Image.open(out).size)


if __name__ == "__main__":
    main()
