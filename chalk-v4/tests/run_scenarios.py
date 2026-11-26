# Chalk v4 scenario tests with a mocked LLM: live example cards, failure paths, placement / mastery / "your turn" judging.
# Usage: python3 run_scenarios.py <scenario> [<scenario> ...]   (or "all")
# Scenarios: cards f500 f429 f429gemini f429daily fgarbage fimage fthree fcomfy mastery
# Each prints PASS/FAIL with reasons and writes shots/scn-<scenario>-*.png. "Failed to load resource" lines are the browser's
# own network log for deliberately failed requests (500/404/blocked); they are reported separately and do not fail a test.
import asyncio, json, os, sys, time
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(__file__))
from run_lesson_common import FAKE_TTS, net_get
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); URL = "file://" + ROOT + "/index.html"; SHOTS = ROOT + "/shots"

def outline(diag=False, title="Clouds and rain"):
    o = {"title": title, "scope": "how clouds form and why it rains.", "domain": "other",
         "sections": [{"name": "How clouds form", "goal": "Vapour condenses on dust", "concepts": ["condensation", "nuclei"], "visual": "image cloud", "analogy": "cold glass", "misconception": "clouds are smoke"}], "diagnostic": []}
    if diag: o["diagnostic"] = [{"q": "What is a cloud made of?", "options": ["Tiny water droplets", "Smoke", "Cotton"], "answer": 0},
                                {"q": "What makes vapour condense?", "options": ["Heating", "Cooling", "Wind"], "answer": 1},
                                {"q": "What are condensation nuclei?", "options": ["Dust or salt specks", "Raindrops", "Ice caps"], "answer": 0}]
    return o
def scene(extra):
    return {"steps": [{"say": "Let's see how a cloud is born.", "draw": {"type": "heading", "text": "How clouds form"}}] + extra + [
        {"say": "Quick check.", "draw": {"type": "mcq", "q": "Clouds are made of…", "options": ["Water droplets", "Smoke", "Steam from kettles"], "answer": 0, "why": "Condensed vapour."}},
        {"say": "Recap.", "draw": {"type": "recap", "items": ["Warm air rises and cools", "Vapour condenses on dust"]}}]}
POINT = [{"say": "Warm air rises and cools.", "draw": {"type": "point", "text": "Rising air *cools*"}}]
IMAGE = [{"say": "Here is a picture of a cumulus cloud.", "draw": {"type": "image", "prompt": "cumulus cloud forming over a field", "query": "cumulus cloud", "caption": "A cumulus cloud", "labels": ["Cloud base"], "source": "auto"}}]
THREE = [{"say": "And a water molecule in 3D.", "draw": {"type": "3d", "title": "Water molecule", "objects": [{"name": "oxygen", "shape": "sphere", "at": [0, 0, 0], "size": 1, "color": "red"}, {"name": "hydrogen", "shape": "sphere", "at": [1.2, 0.9, 0], "size": 0.6, "color": "white"}]}}]
ASK = [{"say": "Your turn: why does vapour turn into droplets up there?", "draw": None, "ask": {"q": "Why does vapour condense high up?", "key_points": ["air cools as it rises", "cool air holds less vapour"]}}]
CHECKPOINT = {"check": {"q": "Clouds are mostly…", "options": ["Liquid droplets", "Gas", "Smoke"], "answer": 0, "why": "Condensed."},
    "explain": {"q": "In your own words: why do clouds form when air rises?", "key_points": ["rising air cools", "cool air holds less vapour"]},
    "apply": {"q": "What are clouds made of?", "options": ["Tiny water droplets", "Smoke", "Cotton"], "answer": 0, "why": "Repeat of placement 1: must be dropped."},
    "contrast": {"q": "Evaporation vs condensation?", "options": ["Liquid→gas vs gas→liquid", "Same thing", "Both make ice"], "answer": 0, "why": "Opposite directions.", "hint": "Think about which way the water changes state."}}

MOON_OUTLINE = {"title": "Why does the Moon have phases?", "scope": "sunlight, the Moon's orbit and what we see from Earth.", "domain": "physics",
    "sections": [{"name": "Half lit, always", "goal": "The Sun always lights half the Moon", "concepts": ["sunlight", "lit half"], "visual": "3d moon phases", "visual_kind": "3d", "visual_reason": "orbital geometry: where the lit half points"},
                 {"name": "The phases in order", "goal": "Name the eight phases", "concepts": ["waxing", "waning"], "visual": "flowchart of the phases", "visual_kind": "flowchart"}], "diagnostic": []}
MOON_S1 = {"steps": [
    {"say": "Here's a puzzle: the Moon doesn't change shape, so why does it look different every night?", "draw": {"type": "heading", "text": "Half lit, always"}},
    {"say": "The Sun → lights exactly half of the Moon, always. One orbit takes ≈ 29.5 days, e.g. about a month.", "draw": {"type": "point", "text": "The Sun always lights *half* the Moon"}},
    {"say": "Let's see it in 3D. Watch the lit half: it always faces the Sun, while the Moon moves around Earth at about 1 km/s.", "draw": {"type": "3d", "preset": "moon_phases", "title": "Sun, Earth and Moon", "visual_reason": "spatial: angle between Sun, Earth and Moon"}, "mark": {"target": "Full moon", "at": "lit"}},
    {"say": "Predict: when the Moon sits between Earth and the Sun, what do we see?", "draw": {"type": "mcq", "q": "The Moon is between Earth and the Sun. What do we see?", "options": ["A new moon", "A full moon", "A half moon"], "answer": 0, "why": "The lit half faces away from us.", "hint": "Which way does the lit half face?"}},
    {"say": "Recap.", "draw": {"type": "recap", "items": ["Half the Moon is always lit", "Phase = how much of the lit half we see"]}}]}
MOON_S2 = {"steps": [{"say": "Now the order of the phases.", "draw": {"type": "heading", "text": "The phases in order"}}, {"say": "New → crescent → quarter → gibbous → full.", "draw": {"type": "chain", "items": ["New", "Crescent", "Quarter", "Gibbous", "Full"]}},
    {"say": "Quick check.", "draw": {"type": "mcq", "q": "The Moon is between Earth and the Sun. What do we see?", "options": ["A new moon", "A full moon", "A half moon"], "answer": 0, "why": "Same as before."}}]}

IMAGE_WIKI = [{"say": "Here is a real diagram of a cumulus cloud. See the flat cloud base and the rising updraft.", "draw": {"type": "image", "prompt": "labeled diagram of a cumulus cloud", "query": "cumulus cloud", "caption": "How a cumulus cloud forms", "labels": [{"text": "Cloud base", "at": [0.3, 0.78]}, {"text": "Updraft", "at": [0.72, 0.55]}, {"text": "Condensation level", "at": [0.2, 0.62]}, "Water droplets"], "source": "wikimedia"}}]
def wiki_api():
    def page(i, title, mime, w, h, cats):
        return {"pageid": i, "ns": 6, "title": title, "index": i, "imageinfo": [{"url": "https://upload.wikimedia.org/x/" + str(i) + ".png", "thumburl": "https://upload.wikimedia.org/x/" + str(i) + ".png", "mime": mime, "width": w, "height": h, "descriptionurl": "https://commons.wikimedia.org/wiki/" + title, "extmetadata": {"Categories": {"value": cats}}}]}
    return {"query": {"pages": {"1": page(1, "File:Portrait of a woman watching a cumulus cloud.jpg", "image/jpeg", 2000, 1500, "Portraits|People"),
                                "2": page(2, "File:Cumulus cloud IMG 2041 photo.jpg", "image/jpeg", 3000, 2000, "Cumulus clouds"),
                                "3": page(3, "File:Cumulus cloud formation diagram en.svg", "image/svg+xml", 1200, 800, "Cloud diagrams|SVG meteorology"),
                                "4": page(4, "File:Tiny cumulus icon.png", "image/png", 120, 120, "Icons")}}}
def diagram_png():
    from PIL import Image, ImageDraw
    path = "/tmp/chalk-test-diagram.png"
    if not os.path.exists(path):
        im = Image.new("RGB", (1200, 800), "white"); d = ImageDraw.Draw(im)
        for k, (cx, cy, r) in enumerate([(520, 330, 170), (700, 300, 190), (850, 360, 140), (380, 380, 120)]): d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(226, 236, 246), outline=(90, 120, 160), width=5)
        d.rectangle([250, 470, 1000, 480], fill=(90, 120, 160)); d.polygon([(860, 760), (880, 560), (900, 760)], fill=(229, 87, 46))
        for y in range(560, 760, 30): d.line([(80, y), (1120, y)], fill=(200, 210, 220), width=2)
        im.save(path)
    return open(path, "rb").read()

def ok_reply(obj, raw=None):
    c = raw if raw is not None else json.dumps(obj)
    return dict(status=200, content_type="application/json", headers={"access-control-allow-origin": "*"}, body=json.dumps({"choices": [{"message": {"content": c}, "finish_reason": "stop"}]}))

async def run(name):
    calls, errors, console, netlog, notes, full = [], [], [], [], [], []
    mode = {"fail": True}
    cfg = {"preset": "groq", "baseUrl": "https://api.groq.com/openai/v1", "model": "openai/gpt-oss-120b", "apiKey": "sk-test", "checkMode": "quick", "imageSource": "auto", "use3d": True}
    if name == "mastery": cfg["checkMode"] = "socratic"
    if name == "moon3d": cfg["checkMode"] = "quick"
    if name == "fcomfy": cfg.update(comfyOn=True, comfyUrl="http://127.0.0.1:59999", imageSource="generate")
    extra = {"wikiimg": IMAGE_WIKI, "fimage": IMAGE, "fthree": THREE, "fcomfy": IMAGE, "mastery": ASK}.get(name, POINT)
    def respond(last):
        if name == "moon3d":
            if "Plan a complete whiteboard lesson" in last: return MOON_OUTLINE
            if "Teach section 1 " in last: return MOON_S1
            if "Teach section 2 " in last: return MOON_S2
            if "multiple-choice check" in last: return {"q": "Which phase comes right after the new moon?", "options": ["Waxing crescent", "Full moon", "Last quarter"], "answer": 0, "why": "The lit sliver grows.", "hint": "Waxing means growing."}
        if "Plan a complete whiteboard lesson" in last: return outline(diag=(name == "mastery"))
        if "Teach section 1 " in last: return scene(extra)
        if "mastery checkpoint" in last: return CHECKPOINT
        if "Judge kindly" in last:
            ans = last.split("The learner answered:")[1] if "The learner answered:" in last else last
            return {"verdict": "correct", "feedback": "Yes, exactly.", "missing": ""} if "cool" in ans.lower() else {"verdict": "wrong", "feedback": "Not quite.", "missing": "rising air cools"}
        if "Explain it another way" in last: return {"steps": [{"say": "Think of a cold glass on a hot day.", "draw": {"type": "point", "text": "Cold surface → *droplets*"}}]}
        if "study notes" in last: return {"bullets": ["Rising air cools", "Vapour condenses on dust"]}
        if "multiple-choice check" in last: return {"q": "Clouds are…", "options": ["Droplets", "Smoke", "Gas"], "answer": 0, "why": "."}
        return {"steps": []}
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        ctx = await b.new_context(viewport={"width": 1280, "height": 800})
        await ctx.add_init_script(FAKE_TTS)
        if name == "cards": cfg = {**cfg}
        await ctx.add_init_script(f"if (!sessionStorage.getItem('init')) {{ sessionStorage.setItem('init','1'); localStorage.setItem('chalk.cfg', JSON.stringify({json.dumps(cfg)})); localStorage.setItem('chalk.seenSetup','true'); }}")
        pg = await ctx.new_page()
        pg.on("pageerror", lambda e: errors.append(str(e)))
        def onc(m):
            if m.type not in ("error", "warning"): return
            (netlog if "Failed to load resource" in m.text or "net::ERR" in m.text else console).append(m.type + ": " + m.text[:160])
        pg.on("console", onc)
        t_calls = []
        async def llm(r):
            body = json.loads(r.request.post_data or "{}"); last = body["messages"][-1]["content"]
            calls.append(last[:60].replace("\n", " ")); full.append(last); t_calls.append(time.time())
            await asyncio.sleep(0.15)
            if name == "f500" and mode["fail"]: return await r.fulfill(status=500, headers={"access-control-allow-origin": "*"}, body="upstream error")
            if name == "f429" and len(calls) == 1: return await r.fulfill(status=429, headers={"access-control-allow-origin": "*", "retry-after": "2", "access-control-expose-headers": "retry-after"}, body="rate limited")
            if name == "f429gemini" and len(calls) <= 2: return await r.fulfill(status=429, headers={"access-control-allow-origin": "*"}, body=json.dumps([{"error": {"code": 429, "message": "Quota exceeded for metric: generate_content_free_tier_requests, limit: 5, model: gemini-2.5-flash. Please retry in 3.5s.", "status": "RESOURCE_EXHAUSTED"}}]))
            if name == "f429daily": return await r.fulfill(status=429, headers={"access-control-allow-origin": "*"}, body=json.dumps([{"error": {"code": 429, "message": "Quota exceeded for metric: generate_content_free_tier_requests, limit: 20, model: gemini-2.5-flash, description: Generate content requests per day limit exceeded on Free Tier. Please retry in 23h32m6.1s.", "status": "RESOURCE_EXHAUSTED"}}]))
            if name == "fgarbage" and mode["fail"]:
                if len(calls) == 1: return await r.fulfill(status=200, headers={"access-control-allow-origin": "*", "content-type": "text/html"}, body="<html>502 Bad Gateway</html>")
                return await r.fulfill(**ok_reply(None, raw="Sure!! Here is the lesson: {{title:: Clouds,, sections: [[ oops"))
            await r.fulfill(**ok_reply(respond(last)))
        await pg.route("**/chat/completions", llm)
        await pg.route("https://fonts.googleapis.com/**", lambda r: r.abort()); await pg.route("https://fonts.gstatic.com/**", lambda r: r.abort())
        if name == "fthree": await pg.route("https://unpkg.com/**", lambda r: r.abort("blockedbyclient"))
        elif name == "moon3d":
            async def unpkg(r):
                st, ct, body = await asyncio.to_thread(net_get, r.request.url)
                await r.fulfill(status=st, headers={"content-type": ct, "access-control-allow-origin": "*"}, body=body)
            await pg.route("https://unpkg.com/**", unpkg)
        else: await pg.route("https://unpkg.com/**", lambda r: r.abort())
        img404 = lambda r: r.fulfill(status=404, headers={"access-control-allow-origin": "*"}, body="not found")
        for pat in ["https://commons.wikimedia.org/**", "https://upload.wikimedia.org/**", "https://*.wikipedia.org/**", "https://image.pollinations.ai/**", "https://generativelanguage.googleapis.com/**"]: await pg.route(pat, img404)
        if name == "wikiimg":
            await pg.route("https://commons.wikimedia.org/**", lambda r: r.fulfill(status=200, headers={"access-control-allow-origin": "*", "content-type": "application/json"}, body=json.dumps(wiki_api())))
            await pg.route("https://upload.wikimedia.org/**", lambda r: r.fulfill(status=200, headers={"access-control-allow-origin": "*", "content-type": "image/png"}, body=diagram_png()))
        await pg.goto(URL); await pg.wait_for_timeout(600)
        res = {"ok": True, "why": []}
        def need(c, msg):
            if not c: res["ok"] = False; res["why"].append(msg)
        async def shot(tag): path = f"{SHOTS}/scn-{name}-{tag}.png"; await pg.screenshot(path=path); notes.append(path)

        if name == "cards":
            meta = await pg.inner_text(".demo-card[data-k='kinematics'] .meta"); need("Live AI lesson" in meta, "card meta not live: " + meta)
            await shot("home-live")
            await pg.click(".demo-card[data-k='kinematics']"); await pg.wait_for_timeout(1500)
            need(bool(full) and 'Plan a complete whiteboard lesson on: "Motion & Kinematics"' in full[0] and "Lesson focus:" in full[0] and "car" in full[0], "first call: " + (full[0][:200] if full else "none"))
            need(await pg.evaluate("!state.lesson || !state.lesson.demo"), "lesson is the sample, not live")
            need(await pg.evaluate("!document.getElementById('sampleBadge') || document.getElementById('sampleBadge').hidden"), "sample badge shown on live lesson")
            await pg.evaluate("endClass()"); await pg.wait_for_timeout(400)
            # remove the key: cards become labelled samples and make no model calls
            await pg.evaluate("cfg.apiKey=''; store.set('cfg', cfg); renderDemoCards()"); n0 = len(calls)
            meta = await pg.inner_text(".demo-card[data-k='water'] .meta"); need("Sample preview (no key)" in meta, "no-key meta: " + meta)
            await shot("home-sample")
            await pg.click(".demo-card[data-k='water']"); await pg.wait_for_timeout(2500)
            need(await pg.evaluate("!!(state.lesson && state.lesson.demo)"), "no-key card did not play sample")
            need(await pg.evaluate("!document.getElementById('sampleBadge').hidden"), "sample badge missing")
            need(len(calls) == n0, "no-key sample called the model")
            await shot("sample-badge")
        else:
            await pg.fill("#topic", "Why does the Moon have phases?" if name == "moon3d" else "How clouds form"); await pg.click("#startBtn")
            t0 = time.time(); seen_tag = {}; moon_shot = False; img_shot = False; moon_info = {}; recovered = False; saw_busy = False; placement_seen = 0; asked = 0; mcq = 0
            while time.time() - t0 < 95:
                await pg.wait_for_timeout(200)
                st = await pg.evaluate("({card: !!state.activeCard, respond: !!state.respond, recover: !!state.recover, phase: state.phase, status: document.getElementById('statusText').textContent, done: !document.getElementById('doneCard').hidden, running: state.running, tag: state.activeCard && state.activeCard.tag})")
                if "busy" in st["status"].lower(): saw_busy = True
                if name == "f429daily" and st["recover"]:
                    await pg.wait_for_timeout(700); await shot("quota"); txt = await pg.evaluate("[...document.querySelectorAll('.toast')].map(t=>t.innerText).join(' | ')")
                    notes.append("toast: " + txt.replace("\n", " ")[:220]); need("quota" in txt and "Settings" in txt, "no plain quota message"); need(len(calls) == 1, "retried a daily quota %d times" % len(calls)); recovered = True
                    await pg.evaluate("state.recover('skip')"); await pg.wait_for_timeout(500); break
                if st["recover"] and not recovered:
                    await pg.wait_for_timeout(700); await shot("recoverable")
                    txt = await pg.evaluate("[...document.querySelectorAll('.toast')].map(t=>t.innerText).join(' | ')")
                    notes.append("toast: " + txt.replace("\n", " ")[:200])
                    need("Retry" in txt, "no Retry action in toast")
                    mode["fail"] = False; recovered = True
                    await pg.evaluate("state.recover('retry')"); continue
                if name == "moon3d" and not moon_shot and await pg.evaluate("document.querySelectorAll('#overlays canvas').length > 0"):
                    await pg.wait_for_timeout(2600); moon_shot = True
                    await pg.evaluate("(() => { const o = OVERLAYS[0]; setFollow(false); CAM.tz = CAM.z = 1.75; CAM.tx = CAM.x = o.x - (CAM.cw / CAM.z - o.w) / 2; CAM.ty = CAM.y = o.y - 120 / CAM.z; camApply(); })()"); await pg.wait_for_timeout(1200); await shot("3d-moon")
                    moon_info = await pg.evaluate("({labels: [...document.querySelectorAll('.l3d')].map(l => l.textContent), shown: [...document.querySelectorAll('.l3d')].filter(l => +getComputedStyle(l).opacity > 0.5).length, gl: (() => { const c = document.querySelector('#overlays canvas'); const g = c && (c.getContext('webgl2') || c.getContext('webgl')); return !!g; })()})")
                    notes.append("3d labels: %s (visible %d)" % (moon_info["labels"], moon_info["shown"]))
                if st["card"]:
                    ph = st["phase"]; await pg.wait_for_timeout(150)
                    ans = await pg.evaluate("state.activeCard.answer")
                    pick = ans
                    if ph == "placement": placement_seen += 1; pick = (ans + 1) % 3 if placement_seen == 3 else ans
                    if placement_seen == 1 and ph == "placement": await shot("placement")
                    tag = st["tag"] or ""
                    if tag[:1] in "1234" and " · " in tag:
                        seen_tag[tag] = seen_tag.get(tag, 0) + 1
                        if seen_tag[tag] == 1:
                            mcq += 1; notes.append("checkpoint card: " + tag)
                            if "apart" in tag: pick = (ans + 1) % 3  # wrong first: expect a hint and a second try
                        if seen_tag[tag] == 2: await shot("checkpoint-hint")
                    await pg.evaluate(f"state.activeCard.pick({pick})"); continue
                if st["respond"]:
                    asked += 1
                    # 1st (your turn) right; checkpoint "explain why": 1st wrong -> re-explain -> right
                    text = "Because the air cools as it rises, so it holds less vapour" if asked in (1, 3) else "Because clouds are heavy"
                    await pg.wait_for_timeout(300)
                    if asked == 1: await shot("your-turn")
                    await pg.fill("#askInput", text); await pg.press("#askInput", "Enter"); continue
                if name == "wikiimg" and not img_shot and await pg.evaluate("document.querySelectorAll('#board .img-callout').length >= 3"):
                    img_shot = True; await pg.wait_for_timeout(500); await shot("image-callouts")
                if st["done"]: await pg.wait_for_timeout(800); await shot("done"); break
                if not st["running"] and not st["recover"] and time.time() - t0 > 3: await shot("stopped"); break
            info = await pg.evaluate("({phase: state.phase, mastery: state.mastery, level: state.level, kinds: PAGES.flatMap(p => [...p.g.querySelectorAll('[data-kind]')].map(n => n.dataset.kind)).slice(0, 40), callouts: [...document.querySelectorAll('#board text')].map(t => t.textContent).join(' ').slice(0, 4000), imgs: document.querySelectorAll('#board image').length, ov: document.querySelectorAll('#overlays canvas').length})")
            notes.append("phase=%s mastery=%s level=%s imgs=%s 3d-canvases=%s calls=%d" % (info["phase"], info["mastery"], info["level"], info["imgs"], info["ov"], len(calls)))
            if name != "f429daily": need(info["phase"] == "done", "lesson did not finish (phase %s)" % info["phase"])
            else: need(recovered, "no recoverable quota state")
            if name in ("f500", "fgarbage"):
                need(recovered, "never showed a recoverable state")
                left = await pg.evaluate("[...document.querySelectorAll('#board text')].filter(t => /didn.t load/.test(t.textContent)).length")
                need(left == 0, "Retry left %d 'didn't load' notes on the board" % left)
            if name == "f429":
                need(len(t_calls) >= 2 and t_calls[1] - t_calls[0] >= 0.6, "did not wait for Retry-After (gap %.2fs)" % ((t_calls[1] - t_calls[0]) if len(t_calls) > 1 else -1))
                need(saw_busy, "never showed 'Model busy — retrying'")
            if name == "f429gemini":
                gaps = [round(t_calls[i + 1] - t_calls[i], 2) for i in range(min(2, len(t_calls) - 1))]; notes.append("gaps between attempts: %s s (3.5 s asked, test clock runs short waits at 35%%)" % gaps)
                need(len(gaps) == 2 and min(gaps) >= 1.2, "did not honour 'retry in 3.5s' from the body")
                need(not recovered, "two 429s should be absorbed without bothering the learner")
            if name == "fimage": need(info["imgs"] == 0, "a 404 image was drawn")
            if name == "wikiimg":
                wi = await pg.evaluate("({imgs: document.querySelectorAll('#board image.zoomable').length, credit: [...document.querySelectorAll('#board text')].map(t => t.textContent).find(t => /Wikimedia/.test(t)) || '', callouts: document.querySelectorAll('#board .img-callout').length})")
                notes.append("image: %s" % wi)
                need(wi["imgs"] == 1 and "diagram" in wi["credit"].lower(), "the SVG diagram should win over the portrait / photo / icon: %s" % wi["credit"])
                need(wi["callouts"] == 3, "pointer callouts with leader lines: %d" % wi["callouts"])
                await pg.evaluate("(() => { const im = document.querySelector('#board image.zoomable'); im.dispatchEvent(new MouseEvent('click', {bubbles: true})); })()"); await pg.wait_for_timeout(500)
                await shot("lightbox")
                need(await pg.evaluate("!!document.querySelector('#lightbox.open img')"), "lightbox did not open on click")
            if name == "fthree": need(info["ov"] == 0, "3D canvas despite blocked CDN")
            if name == "moon3d":
                vlog = await pg.evaluate("state.visualLog"); notes.append("visual log: %s" % vlog)
                spoken = await pg.evaluate("(window.__spoken || []).join(' | ')"); notes.append("spoken sample: " + spoken[:300])
                need(moon_shot and info["ov"] >= 1, "no 3D viewer for the moon lesson")
                need(len(moon_info.get("labels", [])) >= 8 and moon_info.get("shown", 0) >= 5, "3D labels missing or all hidden: %s" % moon_info)
                need(any(v["kind"] == "3d" and v["src"] == "model" for v in vlog), "section 1 visual not logged as model's 3d")
                need(any(v["kind"] == "3d" and v["src"] == "rule" for v in vlog), "section 2 (phases, model chose flowchart) not corrected to 3d by the spatial rule")
                need(not any(ch in spoken for ch in "→≈*"), "symbols reached the voice")
                need("leads to" in spoken or "lights exactly" in spoken, "arrow not spoken as words")
                need("kilometres per second" in spoken and "for example" in spoken and "about 29.5" in spoken, "units / abbreviations / ≈ not spoken naturally")
                need(sum(1 for c in full if "Teach section" in c) == 2, "sections taught: %d" % sum(1 for c in full if "Teach section" in c))
                n_mcq = await pg.evaluate("state.asked.filter(x => x.kind === 'mcq').map(x => x.q)")
                need(n_mcq.count("The Moon is between Earth and the Sun. What do we see?") == 1, "repeated mcq was shown twice: %s" % n_mcq)
            if name == "fcomfy": need(info["imgs"] == 0, "image appeared although every source failed")
            if name == "mastery":
                need(placement_seen == 3, "placement questions shown: %d" % placement_seen)
                need(info["level"] == "student", "placement 2/3 should give student, got " + info["level"])
                need(sum("Judge kindly" in c for c in full) >= 2, "LLM judge calls: %d" % sum("Judge kindly" in c for c in full))
                spoken = await pg.evaluate("(window.__spoken || []).join(' | ')")
                asked_qs = await pg.evaluate("state.asked.map(x => x.q)")
                notes.append("ledger: %d questions; hint spoken: %s" % (len(asked_qs), "hint" in spoken.lower()))
                need(mcq == 1, "checkpoint mcqs shown (recall skipped after a right your-turn, repeat of placement dropped, look-alike kept): %d" % mcq)
                need("What are clouds made of?" not in asked_qs, "repeated placement question was asked again")
                need(spoken.lower().count("here's a hint") >= 2, "no hint before revealing (open + mcq)")
                need(seen_tag.get("2 · Tell them apart", 0) == 2, "mcq second try after hint not offered: %s" % seen_tag)
                need(any("QUESTIONS ALREADY ASKED" in c and "LEARNER MODEL" in c for c in full if "mastery checkpoint" in c), "checkpoint prompt lacks ledger / learner model")
                need(sum(1 for c in full if "Teach section 1 " in c and "never repeat" in c.lower()) >= 1, "scene prompt lacks the ledger")
                need(info["mastery"].get("0") == "mastered", "mastery not reached: %s" % info["mastery"])
                need(asked >= 3, "open answers asked: %d" % asked)
        need(not errors, "page errors: %s" % errors)
        need(not [c for c in console if c.startswith("error")], "console errors: %s" % [c for c in console if c.startswith("error")])
        await b.close()
    print(("PASS " if res["ok"] else "FAIL ") + name, "|", "; ".join(res["why"]))
    for n in notes: print("   ", n)
    print("    calls:", calls[:14]); print("    warnings:", [c for c in console if c.startswith("warning")][:6]); print("    browser net log (expected):", len(netlog))
    return res["ok"]

async def main():
    names = sys.argv[1:] or ["all"]
    if names == ["all"]: names = ["cards", "f500", "f429", "f429gemini", "f429daily", "fgarbage", "fimage", "fthree", "fcomfy", "mastery", "moon3d", "wikiimg"]
    r = [await run(n) for n in names]
    print("SUMMARY", sum(r), "/", len(r), "passed")
asyncio.run(main())
