"""Offline checkout UX with a simulated wallet and no Worker release override."""
import shutil
import subprocess
from playwright.sync_api import sync_playwright

html = subprocess.check_output(["node", "--input-type=module", "-e",
    "import {payPage} from './src/product.js';process.stdout.write(payPage('starter',true))"]).decode()
origin = "https://checkout.invalid"
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    for width in [320, 390, 1360]:
        page = browser.new_page(viewport={"width": width, "height": 844}, service_workers="block")
        page.set_default_timeout(4000)
        blocked = []
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        def intercept(route):
            if route.request.url == origin+"/pay":
                route.fulfill(status=200, content_type="text/html", body=html)
            else:
                blocked.append(route.request.url)
                route.abort()
        page.route("**/*", intercept)
        page.add_init_script("""(()=>{
          const wallet="0x"+"ab".repeat(20);
          const order={id:'c6000000-1000-4000-8000-a22222222222',plan:'starter',expires:2800,now:1000,amount:'19'};
          window.chain="0x1";
          window.calls=[];
          window.ethereum={request:async ({method,params})=>{
            calls.push(method);
            if(method==='eth_chainId')return chain;
            if(method==='eth_requestAccounts')return [wallet];
            if(method==='personal_sign' && params[0]==='0x74657374' && params[1]===wallet)return 'fixture';
            throw Error(method);
          }};
          window.fetch=async (url,opts)=>{
            const path=url.split('/').at(-1).split('?')[0];
            calls.push(path);
            const b=JSON.parse(opts.body||'{}');
            if(path==='order' && b.plan==='starter' && b.wallet===wallet)
              return Response.json({...order,status:'challenge',message:'test'});
            if(path==='proof' && b.id===order.id && b.signature==='fixture')
              return Response.json({...order,wallet,status:'waiting',recipient:'0x'+'bc'.repeat(20),
                qr:'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs='});
            if(path==='status')return Response.json({...order,status:'review',observed:['18.999999999999999999']});
            throw Error(url);
          };
        })()""")
        page.goto(origin+"/pay")
        assert not page.is_visible("#instructions")
        page.click("#start-order")
        assert "BNB Smart Chain" in page.inner_text("#checkout-status")
        assert page.evaluate("calls") == ["eth_chainId"]
        page.evaluate("chain='0x38'")
        page.click("#start-order")
        page.wait_for_selector("#instructions")
        assert page.evaluate("calls.slice(1)") == ["eth_chainId","eth_requestAccounts","order","personal_sign","proof"]
        assert page.inner_text("#exact") == "19"
        assert "remaining" in page.inner_text("#clock")
        assert page.evaluate("document.documentElement.scrollWidth") <= width
        page.reload()
        page.wait_for_function("document.getElementById('checkout-status').innerText.includes('Manual review')")
        assert page.evaluate("calls") == ["status"]
        assert "18.999999999999999999 USDT" in page.inner_text("#observed")
        assert not page.is_visible("#instructions")
        assert not blocked and not errors, (blocked,errors)
        page.context.close()
    browser.close()
    print("Passed simulated checkout, network guard, proof before instructions, reload and review at 320/390/1360")
