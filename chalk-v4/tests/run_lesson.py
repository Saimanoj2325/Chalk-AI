# Headless run of Chalk v4 with a mocked LLM. External requests (fonts, Wikimedia, Pollinations, three.js) are proxied
# through Python with a disk cache; pass --offline to serve local stand-ins instead.
# Usage: python3 run_lesson.py desktop|mobile [--tag m1] [--offline] [--dark] [--check quick|socratic|off] [--max 105]
import asyncio, json, os, sys, time, hashlib, urllib.request, argparse
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(__file__))
from mock_lessons import respond

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = "file://" + ROOT + "/index.html"
SHOTS = ROOT + "/shots"; os.makedirs(SHOTS, exist_ok=True)
CACHE = "/tmp/chalk-netcache"; os.makedirs(CACHE, exist_ok=True)
ap = argparse.ArgumentParser(); ap.add_argument("mode"); ap.add_argument("--tag", default="m1"); ap.add_argument("--offline", action="store_true"); ap.add_argument("--dark", action="store_true")
ap.add_argument("--check", default="quick"); ap.add_argument("--max", type=float, default=105); ap.add_argument("--ask", action="store_true"); ap.add_argument("--shots", default="")
A = ap.parse_args()

from run_lesson_common import FAKE_TTS, net_get
async def main():
    calls, errors, console = [], [], []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        if A.mode == "mobile": ctx = await b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        else: ctx = await b.new_context(viewport={"width": 1440, "height": 860}, device_scale_factor=1)
        await ctx.add_init_script(FAKE_TTS)
        cfg = {"preset": "openrouter", "baseUrl": "https://openrouter.ai/api/v1", "model": "openrouter/free", "apiKey": "sk-test", "voice": "", "rate": 1, "checkMode": A.check, "imageSource": "auto", "use3d": True}
        await ctx.add_init_script(f"localStorage.setItem('chalk.cfg', JSON.stringify({json.dumps(cfg)})); localStorage.setItem('chalk.theme', JSON.stringify('{'dark' if A.dark else 'light'}')); localStorage.setItem('chalk.seenSetup','true');")
        pg = await ctx.new_page()
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.on("console", lambda m: console.append(m.type + ": " + m.text) if m.type in ("error", "warning") else None)
        async def llm(r):
            body = json.loads(r.request.post_data or "{}")
            data = respond(body, calls)
            content = json.dumps(data, ensure_ascii=False)
            if "Teach section 1 " in body["messages"][-1]["content"]: content = "<think>plan</think>\n```json\n" + content + "\n```"
            await asyncio.sleep(0.25)
            await r.fulfill(status=200, content_type="application/json", headers={"access-control-allow-origin": "*"}, body=json.dumps({"choices": [{"message": {"content": content}, "finish_reason": "stop"}]}))
        await pg.route("**/chat/completions", llm)
        async def proxy(r):
            url = r.request.url
            if A.offline and not url.startswith("https://fonts"): return await r.abort()
            try: st, ct, body = await asyncio.to_thread(net_get, url)
            except Exception as e: print("proxy fail", url[:80], e); return await r.abort()
            await r.fulfill(status=st, headers={"content-type": ct, "access-control-allow-origin": "*"}, body=body)
        for pat in ["https://fonts.googleapis.com/**", "https://fonts.gstatic.com/**", "https://commons.wikimedia.org/**", "https://upload.wikimedia.org/**", "https://thumb.wikimedia.org/**", "https://image.pollinations.ai/**", "https://unpkg.com/**"]:
            await pg.route(pat, proxy)
        await pg.goto(URL); await pg.wait_for_timeout(800)
        n = [0]
        async def shot(name):
            n[0] += 1; path = f"{SHOTS}/progress-{A.tag}-{A.mode}{'-dark' if A.dark else ''}-{n[0]:02d}-{name}.png"
            await pg.screenshot(path=path); print("shot", path); return path
        await pg.fill("#topic", "The respiratory system")
        await pg.click("#startBtn")
        t0 = time.time(); answered = 0; asked = False; took = set(); last_shot = time.time()
        while time.time() - t0 < A.max:
            await pg.wait_for_timeout(300)
            st = await pg.evaluate("({part: state.part, phase: state.phase, card: !!state.activeCard, respond: !!state.respond, imgs: document.querySelectorAll('#board image').length, kinds: PAGES.map(p=>p.diagram&&p.diagram.kind).filter(Boolean), pages: PAGES.length, running: state.running, ov: document.querySelectorAll('#overlays canvas').length})")
            if st["card"]:
                await pg.wait_for_timeout(250)
                if "card" + str(answered) not in took: await shot(f"mcq{answered + 1}"); took.add("card" + str(answered))
                k = 1 if answered == 0 else 0  # first answer wrong -> re-explain, later answers right (card answers are index 0/1; see mock)
                ans = await pg.evaluate("state.activeCard.answer")
                await pg.evaluate(f"state.activeCard.pick({ans if answered else (ans + 1) % 3})")
                answered += 1; continue
            if st["respond"]:
                await pg.fill("#askInput", "Because the alveolus has higher oxygen partial pressure, it diffuses down the gradient into the blood.")
                await pg.press("#askInput", "Enter"); continue
            if st["imgs"] >= 1 and "img1" not in took:
                await pg.wait_for_timeout(1800); await shot("image"); took.add("img1")
                if A.mode == "desktop" and A.ask and not asked:
                    await pg.fill("#askInput", "What are cilia?"); await pg.press("#askInput", "Enter"); asked = True
                    await pg.wait_for_timeout(4000); await shot("answer-column")
            if st["part"] >= 1 and "flow" not in took and "flowchart" in st["kinds"]:
                await pg.wait_for_timeout(1500); await shot("section2"); took.add("flow")
            if st["ov"] and "3d" not in took:
                await pg.wait_for_timeout(1500); await shot("3d"); took.add("3d")
            if st["part"] >= 2 and "s3" not in took and "timeline" in st["kinds"]:
                await pg.wait_for_timeout(800); await shot("section3"); took.add("s3")
            if not await pg.is_hidden("#doneCard"):
                await pg.wait_for_timeout(1200); await shot("done"); took.add("done"); break
        if "done" not in took: await shot("timeout-state")
        await pg.evaluate("camFitAll()"); await pg.wait_for_timeout(800); await shot("overview")
        info = await pg.evaluate("({pages: PAGES.length, marks: ALL_MARKS.length, hl: document.querySelectorAll('.mark[data-style=highlight]').length, notes: JSON.parse(localStorage.getItem('chalk.notes')||'[]').length, mastery: state.mastery, level: state.level})")
        print("INFO", json.dumps(info))
        # export works
        dl = None
        try:
            async with pg.expect_download(timeout=15000) as d: await pg.evaluate("exportBoard('png')")
            dl = await d.value; path = ROOT + "/shots/_export.png"; await dl.save_as(path); print("export png", os.path.getsize(path))
        except Exception as e: print("export failed", e)
        await b.close()
    print("elapsed", round(time.time() - t0, 1), "answered", answered)
    print("PAGE ERRORS:", errors)
    print("CONSOLE:", [c for c in console if "favicon" not in c][:25])
    print("CALLS:", calls)

asyncio.run(main())
