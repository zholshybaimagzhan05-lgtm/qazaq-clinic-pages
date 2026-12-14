"""Run from a checkout with Python Playwright and Chromium. No live forms are submitted."""

import os
import tempfile
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def copyfile(self, source, target):
        try:
            super().copyfile(source, target)
        except (BrokenPipeError, ConnectionResetError):
            # Navigation cancels pending image downloads in Chromium.
            pass

    def log_message(self, *args):
        pass


def check(page, root):
    errors = []
    page.set_default_timeout(5000)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.route("https://**/*", lambda route: route.abort())
    page.emulate_media(reduced_motion="reduce")

    def visit(route):
        page.goto(root + route)
        page.wait_for_selector("main")
        page.evaluate("document.fonts.ready")

    # First paint should show only the header, hero and (on phones) the dock.
    for width, height, lang, title in [
        (390, 844, "kz", "ТАБИҒИ ШӨП ДӘРІЛЕРІМЕН КЕШЕНДІ ЕМДЕУ"),
        (1024, 552, "ru", "КОМПЛЕКСНОЕ ЛЕЧЕНИЕ ТРАВАМИ"),
    ]:
        page.set_viewport_size({"width": width, "height": height})
        visit(lang + "/")
        assert " ".join(page.locator(".cl-sky h1").inner_text().split()) == title
        assert page.evaluate("""() => {
            const box = selector => document.querySelector(selector).getBoundingClientRect();
            const hero = box('.cl-sky'), dock = box('.cl-dock');
            return Math.abs(hero.top - box('.cl-header').bottom) < 1
                && Math.abs(hero.bottom - (dock.height ? dock.top : innerHeight)) < 1
                && box('.cl-copy button').bottom <= hero.bottom
                && box('.cl-search').top >= hero.bottom
                && document.querySelector('.cl-scenery img').naturalWidth > 0;
        }"""), (width, height)
    page.set_viewport_size({"width": 390, "height": 844})
    visit("ru/")
    page.locator(".cl-location").click()
    page.locator(".cl-option").filter(has_text="Талдыкорган").click()
    page.locator(".tone-consult").click()
    detail = page.locator("#service-detail-consult")
    assert "Талдыкорган" in detail.inner_text()
    detail.locator(".btn").click()
    dialog = page.locator("dialog[open]")
    assert "Талдыкорган" in dialog.inner_text()
    page.keyboard.press("Escape")

    tabs = page.locator(".cl-filters button")
    tabs.last.click()
    assert page.locator(".cl-people a").count() >= 2
    tabs.first.click()
    search = page.locator(".cl-search input")
    for term in ("УЗИ", "УДЗ"):
        search.fill(term)
        assert page.locator(".cl-study").count() == 17, term
    search.fill("почки")
    assert page.locator(".cl-study").count() > 0
    page.locator(".cl-study summary").first.click()
    page.locator(".cl-study .cl-book").first.click()
    assert "Алматы" in dialog.inner_text()
    page.keyboard.press("Escape")

    page.locator(".cl-menu").click()
    page.locator('.cl-option[href$="#branches"]').click()
    field = page.locator("#br-field")
    toggle = page.locator(".br-more")
    assert not field.is_visible()
    toggle.click()
    assert field.is_visible()
    pins = page.locator(".br-pin")
    picker = page.locator(".br-picker select")
    assert pins.count() == picker.locator("option").count() == 10
    for pin in pins.all():
        pin.click()
        city = pin.get_attribute("aria-label")
        assert pin.get_attribute("aria-pressed") == "true"
        assert picker.input_value() == pin.get_attribute("data-id")
        assert page.locator(".cl-location").inner_text() == city
        assert page.locator(".br-picker span").inner_text() == city
    toggle.click()
    assert not field.is_visible()
    picker.select_option("aktau")
    page.locator(".br-book").click()
    assert "Актау" in dialog.inner_text()
    page.keyboard.press("Escape")
    page.reload()
    assert page.locator(".cl-location").inner_text() == "Актау"
    assert picker.input_value() == "aktau"
    page.set_viewport_size({"width": 1024, "height": 552})
    assert field.is_visible()
    assert page.locator(".br-chart").bounding_box()["height"] <= 300
    assert page.locator("#branches").bounding_box()["height"] < 500

    page.locator(".cl-location").click()
    page.locator(".cl-option").filter(has_text="Талдыкорган").click()
    for width, lang in [(320, "kz"), (360, "ru"), (390, "kz"), (768, "ru"),
                        (820, "kz"), (1051, "ru"), (1440, "kz")]:
        page.set_viewport_size({"width": width, "height": 850})
        for route in ("", "qyzmetter-darigerler/", "uzi/", "bas-dariger/",
                      "courses/", "algashqy-komek/", "massazh-kurstary/", "shop/"):
            visit(lang + "/" + route)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (width, route)
            assert page.locator(".cl-menu").evaluate(
                "e => e.getBoundingClientRect().right <= innerWidth"
            ), (width, route)
        print("OK", lang, width)
    assert not errors, errors


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as folder, sync_playwright() as playwright:
        name = "qazaq-clinic-pages"
        (Path(folder) / name).symlink_to(Path(__file__).resolve().parents[1], target_is_directory=True)
        handler = partial(Handler, directory=folder)
        with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
            threading.Thread(target=server.serve_forever, daemon=True).start()
            browser = playwright.chromium.launch(executable_path=os.getenv("CHROMIUM"))
            try:
                check(browser.new_page(viewport={"width": 390, "height": 844}),
                      f"http://127.0.0.1:{server.server_port}/{name}/")
            finally:
                browser.close()
                server.shutdown()
