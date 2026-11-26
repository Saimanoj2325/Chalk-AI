# Mobile bottom-bar check: plays the kinematics sample on a 390x844 phone and a 360x740 phone, waits for the "your turn"
# prompt, screenshots, and asserts every dock control sits fully inside the viewport. Usage: python3 shot_mobile_dock.py
import asyncio, json, os, sys
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(__file__))
from run_lesson_common import FAKE_TTS
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); URL = "file://" + ROOT + "/index.html"; SHOTS = ROOT + "/shots"
CHECK = """(() => { const W = innerWidth, H = innerHeight, out = [];
  for (const id of ['avatar','ccBtn','pauseBtn','replayBtn','muteBtn','subs','penBtn','ask','askInput','askSend','micBtn']) { const e = document.getElementById(id); if (!e) continue; const r = e.getBoundingClientRect();
    if (getComputedStyle(e).display === 'none') continue; if (r.left < -0.5 || r.right > W + 0.5 || r.bottom > H + 0.5 || r.top < 0) out.push(id + ' ' + JSON.stringify([r.left, r.top, r.right, r.bottom].map(Math.round))); }
  const d = document.getElementById('dock').getBoundingClientRect(); return { bad: out, dock: [Math.round(d.top), Math.round(d.height)], mic: document.getElementById('micBtn').getBoundingClientRect().right, W }; })()"""
async def main():
    ok = True
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for (w, h) in [(390, 844), (360, 740)]:
            ctx = await b.new_context(viewport={"width": w, "height": h}, device_scale_factor=2, is_mobile=True, has_touch=True)
            await ctx.add_init_script(FAKE_TTS)
            await ctx.add_init_script("localStorage.setItem('chalk.cfg', JSON.stringify({preset:'openrouter', baseUrl:'https://openrouter.ai/api/v1', model:'openrouter/free', apiKey:''})); localStorage.setItem('chalk.seenSetup','true');")
            pg = await ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.route("https://unpkg.com/**", lambda r: r.abort()); await pg.route("https://*.wikimedia.org/**", lambda r: r.abort()); await pg.route("https://image.pollinations.ai/**", lambda r: r.abort())
            await pg.goto(URL); await pg.wait_for_timeout(600)
            await pg.click(".demo-card[data-k='kinematics']"); await pg.wait_for_timeout(2500)
            r1 = await pg.evaluate(CHECK); await pg.screenshot(path=f"{SHOTS}/mobile-dock-{w}-teaching.png")
            # jump to the "your turn" step so the answer box is highlighted
            for _ in range(240):
                st = await pg.evaluate("({card: !!state.activeCard, respond: !!state.respond})")
                if st["respond"]: break
                if st["card"]: await pg.evaluate("state.activeCard.pick(state.activeCard.answer)")
                await pg.wait_for_timeout(250)
            await pg.wait_for_timeout(600); r2 = await pg.evaluate(CHECK); await pg.screenshot(path=f"{SHOTS}/mobile-dock-{w}-your-turn.png")
            print(w, "teaching", r1, "your-turn", r2, "errors", errs); ok = ok and not r1["bad"] and not r2["bad"] and not errs
            await ctx.close()
        await b.close()
    print("PASS" if ok else "FAIL")
asyncio.run(main())
