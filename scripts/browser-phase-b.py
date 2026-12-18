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
    "/tools/": "directory", "/": "home", "/pay?plan=pro": "checkout", "/tools/invoices-reminders": "category",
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
        if(main.querySelector('#ink')){
          const name=main.querySelector('#signed-name')
          name.value='Example'; name.dispatchEvent(new Event('input'))
          return !main.querySelector('#save-ink').disabled
        }
        const work=main.querySelector('#workspace')
        if(work){
          work.requestSubmit()
          return document.querySelector('#answer:not([hidden]) dd')?.textContent.length
        }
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
                if page.locator("#diy-results").count():
                    result = page.inner_text("#diy-results")
                    assert result and "NaN" not in result and "Infinity" not in result, (path,result)
                exercise(page, path)
                check_layout(page, width)
            if shots and width in [390, 1360] and path in ["/", "/pay?plan=pro", "/tools/invoices-reminders"]:
                page.screenshot(path=shots / f"{samples[path]}-{width}.png", full_page=True)
        page.goto(origin + "/tools/")
        assert page.locator('.catalog a.toolLink:visible').count()==120
        assert page.locator(".jumps span").evaluate_all('''items => items.length===8 && items.every(
          el=>el.offsetHeight <= Math.ceil(parseFloat(getComputedStyle(el).lineHeight)))''')
        if shots and width in [390,1360]:
            page.screenshot(path=shots / f"directory-{width}.png")
        page.fill("#filter","grout")
        assert page.locator('.catalog a.toolLink:visible').count()==1
        page.keyboard.press("Tab")
        page.keyboard.press("Enter")
        assert page.locator('.catalog a.toolLink:visible').count()==120
        page.fill("#filter","zzzz missing")
        assert "No matches" in page.inner_text('#summary')
        page.click("#clear")
        page.click('.jumps a[href="#finish"]')
        assert page.url==origin+'/tools/#finish'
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
        assert page.locator("#all a:visible").count() == len(site["toolPaths"])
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
    for path in ["/", "/tools/", "/privacy", "/terms", "/contact", "/about", "/invoice-template",
                 "/pay?plan=starter"] + [c["path"] for c in site["categories"]]:
        page.goto(origin + path)
        assert page.locator("h1").is_visible()
        if path == "/":
            assert page.locator("#groups a:visible").count() == 8
        if path=="/tools/":
            assert page.locator(".catalog a.toolLink:visible").count()==120
            assert page.locator("#filter").is_hidden()
        if path == "/invoice-template":
            assert "Enable JavaScript" in page.inner_text("main")
    for path in site["toolPaths"]:
        page.goto(origin+path)
        assert page.locator(".method").is_visible() and page.locator(".worked").is_visible(), path
        assert page.locator(".formula").is_visible() and page.locator(".next").is_visible(), path
        if path in tools:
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
    # Phase C numerical regressions and rendered examples. No outbound requests.
    for width, height in [(390,844),(1360,960)]:
        page = open_page(browser,width,height)
        for path in ["/diy/tile-calculator", "/late-fee-calculator", "/diy/receipt-maker"]:
            page.goto(origin + path)
            check_layout(page,width)
            if path=="/late-fee-calculator":
                page.fill("#l-amt","2000")
                page.fill("#l-due",page.evaluate("new Date(Date.now()-30*86400000).toISOString().slice(0,10)"))
                page.click('button[onclick="calcLate()"]')
            if shots:
                page.screenshot(path=shots / (path.split('/')[-1]+'-'+str(width)+'.png'))
            if path=="/diy/tile-calculator":
                page.fill("#t-tile-len","1")
                page.fill("#t-tile-wid","1")
                page.fill("#t-waste","0")
                page.click('button[onclick="calcTileUI()"]')
                assert "14400" in page.inner_text("#diy-results")
        page.goto(origin + "/tools/electronic-signature-maker")
        page.fill("#signed-name","Sample")
        with page.expect_download() as download:
            page.click("#save-ink")
        png=download.value.path().read_bytes()
        assert png[:8] == bytes.fromhex("89504e470d0a1a0a")
        assert int.from_bytes(png[16:20],"big")==900 and int.from_bytes(png[20:24],"big")==300
        def ink():
            return page.evaluate("""()=>{
              const px=document.querySelector('#ink').getContext('2d').getImageData(0,0,900,300).data;
              return px.filter((a,i)=>i%4===3 && a>0).length
            }""")
        assert 0<ink()<900*300
        page.click("#clear-ink")
        assert not ink() and page.locator("#save-ink").is_disabled()
        page.locator("#ink").scroll_into_view_if_needed()
        rect=page.locator("#ink").bounding_box()
        page.mouse.move(rect["x"]+20,rect["y"]+20)
        page.mouse.down()
        page.mouse.move(rect["x"]+90,rect["y"]+55,steps=10)
        page.mouse.up()
        assert ink()>100 and page.locator("#save-ink").is_enabled()
        page.goto(origin + "/templates")
        assert page.locator("main button").count()==3
        page.evaluate("""() => {
            window.copies=[];
            Object.defineProperty(navigator,"clipboard",{value:{writeText:async t=>copies.push(t)}});
        }""")
        for button in page.locator("main button").all():
            button.focus()
            page.keyboard.press("Enter")
            assert button.inner_text()=="Copied"
        copies=page.evaluate("copies")
        assert len(set(copies))==3 and all("{{amount}}" in t for t in copies)
        page.goto(origin + "/invoice-template")
        page.locator(".it-qty").first.fill("3")
        page.locator(".it-rate").first.fill("80")
        page.locator(".it-rate").last.fill("40")
        page.fill("#t-tax","5")
        assert "$294.00" in page.inner_text("#t-preview")
        page.goto(origin + "/irregular-income-budget-template-excel")
        page.locator("#b-income input[type=number]").first.fill("0")
        page.locator("#b-income input[type=number]").nth(1).fill("1000")
        page.click('button[onclick="calcBudget()"]')
        assert "Lowest month: $0.00" in page.inner_text("#b-results")
        page.goto(origin + "/small-business-cash-flow-forecast-template")
        page.fill("#c-rent","10")
        page.click('button[onclick="calcFlow()"]')
        assert "week 1" in page.inner_text("#c-results")
        assert len(page.locator("#c-results tbody tr").all())==13
        page.goto(origin + "/business-expense-tracker-excel")
        page.locator("#e-expenses input[type=number]").first.fill("60")
        page.click('button[onclick="calcExpenses()"]')
        assert "$60.00" in page.inner_text("#e-results")
        assert not requests and not errors, (requests,errors)
        page.context.close()
    print("Passed Phase C calculations, library controls and rendered tool checks")
    additions = sorted(path for path in tools if path.startswith("/tools/"))
    assert len(additions) == 58
    for width,height in [(320,700),(390,844),(1360,960)]:
        page = open_page(browser,width,height)
        page.goto(origin+"/")
        for query,slug in [("net 30","invoice-due-date-calculator"),("baseboard","skirting-board-calculator"),
                           ("labor cost","material-labour-cost-calculator")]:
            page.fill("#find",query)
            assert page.locator(f'#all a[href="/tools/{slug}"]').is_visible()
        examples = ["invoice-tracker","profit-margin-markup-calculator","tile-grout-calculator"]
        for path in additions if width==320 else ["/tools/"+slug for slug in examples]:
            page.goto(origin+path)
            check_layout(page,width)
            if page.locator("#workspace").count():
                result=page.locator("#answer dl")
                assert result.is_visible(), path
                before=result.inner_text()
                assert before and page.evaluate("""() => {
                  const ids = Array.from(document.querySelectorAll('[id]'),el=>el.id)
                  return ids.length===new Set(ids).size
                }"""),path
                page.evaluate("""() => {
                  const el=document.querySelector('#workspace input')
                  el.value=''
                  el.dispatchEvent(new Event('input',{bubbles:true}))
                  document.querySelector('#reset-example').click()
                  document.querySelector('#workspace').requestSubmit()
                }""")
                assert result.is_visible() and result.inner_text()==before,path
            if shots and width!=320:
                page.evaluate("window.scrollTo(0,0)")
                page.screenshot(path=shots / (path.split('/')[-1]+'-'+str(width)+'.png'), full_page=True)
        page.goto(origin+"/tools/invoice-tracker")
        page.click("#workspace .add")
        row=page.locator("#workspace .entry").last
        for key,value in {"code":"INV-104","due":"2026-01-01","amount":"123.45","paid":"23.45"}.items():
            row.locator(f'[data-field="{key}"]').fill(value)
        page.click('#workspace [type=submit]')
        assert "different ID" in page.inner_text("#notice")
        row.locator('[data-field="code"]').fill("INV-NEW")
        page.click('#workspace [type=submit]')
        assert page.locator("#answer dd").first.inner_text()=="USD 800.00"
        row.locator(".remove").click()
        assert page.locator("#answer").is_hidden()
        page.click("#reset-example")
        assert page.locator("#answer dd").first.inner_text()=="USD 700.00"
        assert page.locator(".entry").count()==2
        page.goto(origin+"/tools/profit-margin-markup-calculator")
        page.select_option('[data-field="mode"]',"Margin %")
        page.fill('[data-field="value"]',"40")
        page.keyboard.press("Enter")
        assert page.locator("#answer dd").first.inner_text()=="USD 100.00"
        page.emulate_media(media="print")
        assert page.locator("#workspace").is_hidden() and page.locator("#answer").is_visible()
        assert not requests and not errors,(requests,errors)
        page.context.close()
    print("Passed Phase D search, narrow layout, reset, validation, row editing and printing")
    browser.close()
