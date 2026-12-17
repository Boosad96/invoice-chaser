"""Exercise local Worker documents with all browser traffic intercepted.

Requires Python Playwright and Chromium. Use --screenshots DIR for review images.
"""
import argparse
import json
import shutil
import subprocess
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

options = argparse.ArgumentParser()
options.add_argument("--screenshots", type=Path)
shots = options.parse_args().screenshots
if shots:
    shots.mkdir(parents=True, exist_ok=True)
site = json.loads(subprocess.check_output(["node", "scripts/verify-phase-b.mjs", "--fixtures"]))
origin = "https://paychaserhq.com"
tools = set(site["toolPaths"]) - {"/templates"}
targets = site["sitemap"] + ["/login", "/signup", "/pay?plan=starter", "/pay?plan=pro"]
errors, requests = [], []
buttons = {
    "/small-business-cash-flow-forecast-template": "Forecast my next 13 weeks",
    "/irregular-income-budget-template-excel": "Build my budget",
    "/business-expense-tracker-excel": "Total my expenses",
    "/diy/receipt-maker": "Generate my receipt",
    "/invoice-reminder-email-template": "Day 7 — polite",
    "/reminder-email-generator": "Day 14 — firmer follow-up",
}
samples = {
    "/": "home", "/pay?plan=pro": "checkout", "/tools/invoices-reminders": "category",
    "/pricing": "pricing", "/contact": "support", "/privacy": "privacy", "/about": "about",
    "/terms": "terms", "/invoice-template": "invoice", "/diy/solo-401k-contribution-calculator": "table",
}


def intercept(route):
    req = route.request
    path = req.url.removeprefix(origin).split("#")[0]
    if req.method == "GET" and req.is_navigation_request() and path in site["pages"]:
        route.fulfill(status=200, content_type="text/html; charset=utf-8", body=site["pages"][path])
    else:
        requests.append(req.url)
        route.abort()


def open_page(browser, width, height, js=True):
    context = browser.new_context(viewport={"width": width, "height": height},
                                  java_script_enabled=js, service_workers="block")
    context.route("**/*", intercept)
    page = context.new_page()
    page.set_default_timeout(3000)
    page.on("pageerror", lambda exc: errors.append((page.url, str(exc))))
    return page


def check_layout(page, width):
    actual = page.evaluate("document.documentElement.scrollWidth")
    assert actual <= width, (page.url, width, actual)
    missing = page.evaluate("""() => [...document.querySelectorAll(
      'main input:not([type=hidden]),main select,main textarea'
    )].filter(el=>!el.labels?.length && !el.getAttribute('aria-label')
      && !el.getAttribute('aria-labelledby')).map(el=>el.outerHTML.slice(0,120))""")
    assert not missing, (page.url, missing)


def exercise(page, path):
    action = buttons.get(path)
    # Readonly controls can update via the value property without a DOM mutation.
    changes = page.evaluate("""action => {
        const main = document.querySelector('main')
        const watch = new MutationObserver(()=>{})
        watch.observe(main,{subtree:true,childList:true,characterData:true,attributes:true})
        let writes=0
        for(const type of [HTMLInputElement,HTMLTextAreaElement]){
          const d=Object.getOwnPropertyDescriptor(type.prototype,'value')
          Object.defineProperty(type.prototype,'value',{...d,set(v){
            if(this.readOnly)writes++
            d.set.call(this,v)
          }})
        }
        const field=main.querySelector('input[type=number]:not([readonly])')
        if(field)field.value=String(Number(field.value||0)+1)
        for(const id of ['l-due','u-due']){
          const due=document.getElementById(id)
          if(due)due.value='2026-01-01'
        }
        const buttons=[...main.querySelectorAll('button')]
        const button=action ? buttons.find(el=>el.textContent.trim()===action) : buttons[0]
        button.click()
        return writes + watch.takeRecords().length
    }""", action)
    assert changes, (path, action)
    for button in page.locator("main button").all():
        if button.inner_text().strip().startswith("+ Add"):
            button.click()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    print("Chromium", browser.version, flush=True)
    for width, height in [(360, 800), (320, 700), (390, 844), (1360, 960)]:
        page = open_page(browser, width, height)
        for path in targets if width == 360 else samples:
            page.goto(origin + path)
            check_layout(page, width)
            if width == 360 and path in tools:
                exercise(page, path)
                check_layout(page, width)
            if shots and width in [390, 1360] and path in ["/", "/pay?plan=pro", "/tools/invoices-reminders"]:
                page.screenshot(path=shots / f"{samples[path]}-{width}.png", full_page=True)
        page.goto(origin + "/")
        page.keyboard.press("/")
        assert page.locator("#find").evaluate("el=>el===document.activeElement")
        page.fill("#find", "hourly rate")
        assert page.locator('#all a[href="/diy/freelance-rate-calculator"]').is_visible()
        page.keyboard.press("Enter")
        assert page.locator("#matches").evaluate("el=>el===document.activeElement")
        page.fill("#find", "zzz-no-results")
        assert page.locator("#empty").is_visible()
        page.click("#reset")
        page.click("#view")
        assert page.locator("#all a:visible").count() == 62
        page.click("#view")
        assert page.locator("#groups a:visible").count() == 8
        menu = page.locator("header summary:visible")
        menu.focus()
        page.keyboard.press("Enter")
        assert page.locator("header details[open]").count() == 1
        page.keyboard.press("Escape")
        assert page.locator("header details[open]").count() == 0
        page.click("#groups a:first-child")
        assert page.url == origin + "/tools/invoices-reminders"
        page.click('main a[href="/invoice-template"]')
        assert page.url == origin + "/invoice-template"
        page.goto(origin + "/late-fee-calculator")
        page.fill("#l-amt", "2000")
        due = page.evaluate("new Date(Date.now()-30*86400000).toISOString().slice(0,10)")
        page.fill("#l-due", due)
        page.click('button[onclick="calcLate()"]')
        result = page.inner_text("#l-results")
        assert "$30.00" in result and "$2030.00" in result, result
        page.goto(origin + "/pay?plan=starter")
        page.click('main a[href="/pay?plan=pro"]')
        assert page.locator(".price").inner_text() == "49 USDT"
        assert not errors and not requests, (errors, requests)
        page.context.close()
        print("Passed viewport", width, flush=True)

    page = open_page(browser, 390, 844, False)
    for path in ["/", "/privacy", "/terms", "/contact", "/about", "/invoice-template",
                 "/pay?plan=starter"] + [c["path"] for c in site["categories"]]:
        page.goto(origin + path)
        assert page.locator("h1").is_visible()
        if path == "/":
            assert page.locator("#groups a:visible").count() == 8
        if path == "/invoice-template":
            assert "Enable JavaScript" in page.inner_text("main")
    page.context.close()

    # The opt-in path is checked by blocking the Google script before it leaves Chromium.
    page = open_page(browser, 390, 844)
    page.goto(origin + "/privacy")
    page.check("#views")
    for path in ["/", "/invoice-template", "/login", "/pay", "/contact", "/privacy"]:
        page.goto(origin + path)
    assert not requests
    page.goto(origin + "/about")
    assert [urlsplit(x).hostname for x in requests] == ["www.googletagmanager.com"]
    assert page.evaluate("Array.from(dataLayer).filter(x=>x[0]==='event').map(x=>x[1])") == ["page_view"]
    requests.clear()
    page.goto(origin + "/privacy")
    page.uncheck("#views")
    page.goto(origin + "/blog")
    assert not requests and not errors, (requests, errors)
    print("Passed search, navigation, plan selection, no-JS reading and analytics gating")
    browser.close()
