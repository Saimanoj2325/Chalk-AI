# Live run of an example card through a REAL model (Gemini free tier, OpenAI-compatible endpoint), recording every reply,
# or a replay of those saved replies (no network to the model). Screenshots go to shots/live-<subject>-NN-<what>.png.
# Usage: python3 run_live.py <transformer|water|quadratics|kinematics> record|replay [--max 900]
# Record needs a Gemini key: set GEMINI_API_KEY, or run where a gateway injects it for generativelanguage.googleapis.com.
import asyncio, json, os, sys, time, argparse, urllib.request
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(__file__))
from run_lesson_common import FAKE_TTS, net_get
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); URL = "file://" + ROOT + "/index.html"; SHOTS = ROOT + "/shots"
LIVE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "live"); os.makedirs(LIVE, exist_ok=True)
ap = argparse.ArgumentParser(); ap.add_argument("demo"); ap.add_argument("mode"); ap.add_argument("--max", type=float, default=900); A = ap.parse_args()
SUBJ = {"transformer": "csml", "water": "earth-science", "quadratics": "maths", "kinematics": "physics"}[A.demo]
ANS = {"transformer": "Because the dot products grow with the vector size, so softmax saturates; dividing by root d_k keeps the scores stable.",
       "water": "Because the warm moist air rises and cools, so the water vapour condenses into droplets.",
       "quadratics": "x = 2 or x = 3", "kinematics": "v = u + at = 0 + 3 × 6 = 18 m/s"}[A.demo]
BASE = "https://generativelanguage.googleapis.com/v1beta/openai"
REC = os.path.join(LIVE, A.demo + ".json")

def key_of(body):  # replay key: which prompt this is (role of the last user message) + order
    last = body["messages"][-1]["content"]; return last[:90]

def forward(body):
    h = {"Content-Type": "application/json"}
    if os.environ.get("GEMINI_API_KEY"): h["Authorization"] = "Bearer " + os.environ["GEMINI_API_KEY"]
    req = urllib.request.Request(BASE + "/chat/completions", data=json.dumps(body).encode(), headers=h, method="POST")
    try: r = urllib.request.urlopen(req, timeout=150); return r.status, r.read().decode(), r.headers.get("retry-after") or ""
    except urllib.error.HTTPError as e: return e.code, e.read().decode(errors="replace"), e.headers.get("retry-after") or ""
    except Exception as e: return 599, json.dumps({"error": str(e)}), ""

async def main():
    rec = [] if A.mode == "record" else [x for x in json.load(open(REC)) if x["status"] == 200]
    used = [False] * len(rec); errors, console, log = [], [], []
    async with async_playwright() as p:
        b = await p.chromium.launch(); ctx = await b.new_context(viewport={"width": 1440, "height": 860})
        # real model = real rate limits: keep the app's own timers (retry waits) at full length, only the fake voice runs fast
        await ctx.add_init_script(FAKE_TTS.replace("const st = window.setTimeout;", "window.__wordMs = 45; return; const st = window.setTimeout;"))
        cfg = {"preset": "gemini", "baseUrl": BASE, "model": "gemini-2.5-flash", "apiKey": "gateway", "checkMode": "socratic", "imageSource": "auto", "use3d": True}
        await ctx.add_init_script(f"localStorage.setItem('chalk.cfg', JSON.stringify({json.dumps(cfg)})); localStorage.setItem('chalk.seenSetup','true'); localStorage.setItem('chalk.theme', JSON.stringify('light'));")
        pg = await ctx.new_page()
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.on("console", lambda m: console.append(m.type + ": " + m.text[:200]) if m.type in ("error", "warning") and "GL Driver" not in m.text else None)
        async def llm(r):
            body = json.loads(r.request.post_data or "{}"); k = key_of(body); t = time.time()
            if A.mode == "record":
                st, txt, ra = await asyncio.to_thread(forward, body)
                rec.append({"key": k, "status": st, "body": txt, "retry_after": ra, "secs": round(time.time() - t, 1)}); json.dump(rec, open(REC, "w"), ensure_ascii=False, indent=1)
            else:
                i = next((i for i, x in enumerate(rec) if not used[i] and x["key"] == k), None)
                if i is None: i = next((i for i, x in enumerate(rec) if not used[i] and x["key"][:40] == k[:40]), None)
                if i is None: st, txt, ra = 500, "no recorded reply", ""
                else: used[i] = True; st, txt, ra = rec[i]["status"], rec[i]["body"], rec[i]["retry_after"]; await asyncio.sleep(0.2)
            log.append(f"{st} {k[:60]!r} {round(time.time() - t, 1)}s")
            hd = {"access-control-allow-origin": "*", "content-type": "application/json"}
            if ra: hd["retry-after"] = ra
            await r.fulfill(status=st, headers=hd, body=txt)
        await pg.route("**/chat/completions", llm)
        async def proxy(r):
            try: st, ct, body = await asyncio.to_thread(net_get, r.request.url)
            except Exception: return await r.abort()
            await r.fulfill(status=st, headers={"content-type": ct, "access-control-allow-origin": "*"}, body=body)
        for pat in ["https://fonts.googleapis.com/**", "https://fonts.gstatic.com/**", "https://commons.wikimedia.org/**", "https://upload.wikimedia.org/**", "https://*.wikipedia.org/**", "https://image.pollinations.ai/**", "https://unpkg.com/**"]: await pg.route(pat, proxy)
        await pg.goto(URL); await pg.wait_for_timeout(800)
        await pg.click(f".demo-card[data-k='{A.demo}']")
        n = [0]; tag = "live" if A.mode == "replay" else "live-rec"
        async def shot(what):
            n[0] += 1; path = f"{SHOTS}/{tag}-{SUBJ}-{n[0]:02d}-{what}.png"; await pg.screenshot(path=path); print("shot", path, flush=True)
        t0 = time.time(); seen = set(); answered = 0; recovers = 0; asked = 0
        while time.time() - t0 < A.max:
            await pg.wait_for_timeout(300)
            st = await pg.evaluate("({part: state.part, step: state.stepIdx, card: !!state.activeCard, respond: !!state.respond, recover: !!state.recover, phase: state.phase, running: state.running, done: !document.getElementById('doneCard').hidden, n: state.lesson ? state.lesson.parts.length : 0, demo: !!(state.lesson && state.lesson.demo)})")
            if st["recover"]:
                recovers += 1; await shot("recover") if recovers == 1 else None
                if recovers > 4: print("too many failures, stopping"); break
                await pg.wait_for_timeout(20000 if A.mode == "record" else 200); await pg.evaluate("state.recover && state.recover('retry')"); continue
            if st["card"]:
                await pg.wait_for_timeout(400); a = await pg.evaluate("state.activeCard.answer")
                await pg.evaluate(f"state.activeCard.pick({(a + 1) % 3 if answered == 1 else a})"); answered += 1; continue
            if st["respond"]:
                asked += 1; await pg.wait_for_timeout(400)
                await pg.fill("#askInput", ANS if asked == 1 else "I think it is because of the main idea we just covered, explained in the first step."); await pg.press("#askInput", "Enter"); continue
            k = (st["part"], st["phase"])
            if st["phase"] == "teaching" and st["step"] >= 4 and ("t", st["part"]) not in seen:
                seen.add(("t", st["part"])); await pg.wait_for_timeout(2200); await shot(f"section{st['part'] + 1}")
            if st["done"]:
                await pg.wait_for_timeout(1500); await shot("knowledge-map"); break
            if not st["running"] and time.time() - t0 > 5: await shot("stopped"); break
        await pg.evaluate("camFitAll()"); await pg.wait_for_timeout(900); await shot("overview")
        info = await pg.evaluate("({title: state.lesson && state.lesson.title, demo: !!(state.lesson && state.lesson.demo), domain: state.lesson && state.lesson.domain, parts: state.lesson ? state.lesson.parts.map(p => p.name) : [], mastery: state.mastery, phase: state.phase, pages: PAGES.length, imgs: document.querySelectorAll('#board image').length, ov: document.querySelectorAll('#overlays canvas').length})")
        await b.close()
    out = {"demo": A.demo, "mode": A.mode, "elapsed": round(time.time() - t0, 1), "answered": answered, "asked": asked, "recovers": recovers, "info": info, "errors": errors, "console": console[:30], "calls": log}
    json.dump(out, open(os.path.join(LIVE, f"{A.demo}-{A.mode}-result.json"), "w"), ensure_ascii=False, indent=1)
    print(json.dumps(out, ensure_ascii=False)[:3000])
asyncio.run(main())
