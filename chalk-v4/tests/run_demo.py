# Plays a built-in example lesson headless with NO API key and screenshots it. Usage: python3 run_demo.py <demo> [--max 110] [--mobile]
import asyncio, json, os, sys, time, argparse
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(__file__))
from run_lesson_common import FAKE_TTS, net_get
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); URL = "file://" + ROOT + "/index.html"; SHOTS = ROOT + "/shots"
ap = argparse.ArgumentParser(); ap.add_argument("demo"); ap.add_argument("--max", type=float, default=110); ap.add_argument("--mobile", action="store_true"); A = ap.parse_args()
TRIG = {"transformer": [(1, 8, "attention"), (3, 4, "3d")], "water": [(1, 3, "evaporation"), (3, 5, "cycle")], "quadratics": [(0, 4, "parabola"), (1, 5, "worked-solution"), (2, 4, "formula")], "kinematics": [(0, 3, "displacement"), (1, 4, "graphs"), (2, 5, "equations"), (3, 5, "worked-problem")]}
ANS = {"transformer": "Because the dot products get large and softmax saturates, so scaling keeps them stable", "water": "condensation", "quadratics": "x = 2 or x = 3", "kinematics": "18 m/s"}
SUBJ = {"transformer": "csml", "water": "earth-science", "quadratics": "maths", "kinematics": "physics"}
async def main():
    calls, errors, console = [], [], []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True) if A.mobile else await b.new_context(viewport={"width": 1440, "height": 860})
        await ctx.add_init_script(FAKE_TTS)
        await ctx.add_init_script("localStorage.setItem('chalk.cfg', JSON.stringify({preset:'openrouter', baseUrl:'https://openrouter.ai/api/v1', model:'openrouter/free', apiKey:'', checkMode:'socratic', imageSource:'auto', use3d:true})); localStorage.setItem('chalk.seenSetup','true'); localStorage.setItem('chalk.theme', JSON.stringify('light'));")
        pg = await ctx.new_page()
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.on("console", lambda m: console.append(m.type + ": " + m.text) if m.type in ("error", "warning") else None)
        async def llm(r): calls.append(r.request.url); await r.fulfill(status=401, body="no key")
        await pg.route("**/chat/completions", llm)
        async def proxy(r):
            try: st, ct, body = await asyncio.to_thread(net_get, r.request.url)
            except Exception as e: return await r.abort()
            await r.fulfill(status=st, headers={"content-type": ct, "access-control-allow-origin": "*"}, body=body)
        for pat in ["https://fonts.googleapis.com/**", "https://fonts.gstatic.com/**", "https://commons.wikimedia.org/**", "https://upload.wikimedia.org/**", "https://thumb.wikimedia.org/**", "https://image.pollinations.ai/**", "https://unpkg.com/**"]: await pg.route(pat, proxy)
        await pg.goto(URL); await pg.wait_for_timeout(900)
        tag = "mobile-" if A.mobile else ""
        if A.demo == "transformer" and not A.mobile: await pg.screenshot(path=f"{SHOTS}/example-home-cards.png")
        await pg.click(f".demo-card[data-k='{A.demo}']")
        t0 = time.time(); answered = 0; done = set()
        while time.time() - t0 < A.max:
            await pg.wait_for_timeout(250)
            st = await pg.evaluate("({part: state.part, step: state.stepIdx, card: !!state.activeCard, respond: !!state.respond, phase: state.phase})")
            if st["card"]:
                ans = await pg.evaluate("state.activeCard.answer")
                await pg.wait_for_timeout(200)
                await pg.evaluate(f"state.activeCard.pick({(ans + 1) % 3 if answered == 0 else ans})"); answered += 1; continue
            if st["respond"]:
                await pg.wait_for_timeout(300); await pg.fill("#askInput", ANS[A.demo]); await pg.press("#askInput", "Enter"); continue
            for (pt, stp, name) in TRIG[A.demo]:
                if name not in done and (st["part"] > pt or (st["part"] == pt and st["step"] >= stp)):
                    await pg.wait_for_timeout(2600); path = f"{SHOTS}/example-{tag}{SUBJ[A.demo]}-{len(done)+1}-{name}.png"; await pg.screenshot(path=path); print("shot", path); done.add(name)
            if not await pg.is_hidden("#doneCard"):
                await pg.wait_for_timeout(1500); path = f"{SHOTS}/example-{tag}{SUBJ[A.demo]}-z-knowledge-map.png"; await pg.screenshot(path=path); print("shot", path); done.add("map"); break
        info = await pg.evaluate("({pages: PAGES.length, marks: ALL_MARKS.length, mastery: state.mastery, notes: JSON.parse(localStorage.getItem('chalk.notes')||'[]').length, ov: document.querySelectorAll('#overlays canvas').length, phase: state.phase, part: state.part, step: state.stepIdx})")
        if "map" not in done: await pg.screenshot(path=f"{SHOTS}/_timeout-{A.demo}.png")
        print("INFO", json.dumps(info)); await b.close()
    print("elapsed", round(time.time() - t0, 1), "answered", answered, "llm calls", len(calls))
    print("PAGE ERRORS:", errors); print("CONSOLE:", console[:20])
asyncio.run(main())
