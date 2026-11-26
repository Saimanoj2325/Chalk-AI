# Chalk v4: live example lessons, more free providers, failure-proofing (2026-11-26)

## Build and run
- Build: `python3 build.py` inlines rough.js and every `src/*` file into `chalk-v4/index.html` and refreshes `../chalk-v4-source.zip`.
- Run: open `index.html` in a browser. It is a single file. Fonts, three.js (unpkg) and pictures (Wikimedia, Pollinations) still load from the network.
- Sources: `src/app.js` (lessons, LLM, settings), `board.js`, `canvas.js`, `items.js`, `figures.js`, `media.js`, `three3d.js`, `demos.js`, `body.html`, `style.css`.
- Tests need Playwright with Chromium (`pip install playwright && python3 -m playwright install --with-deps chromium`). Run them from `tests/`:
  - `python3 run_scenarios.py all`: mocked model covering the example cards, 500, 429 + Retry-After, a 429 with Gemini's "retry in Ns" body, a daily-quota 429, garbage JSON, image 404, blocked three.js CDN, unreachable ComfyUI, and placement / mastery / "your turn".
  - `python3 run_demo.py <transformer|water|quadratics|kinematics> [--mobile]`: plays a sample with no key.
  - `python3 run_lesson.py desktop|mobile`: the full respiratory regression lesson with a mocked model.
  - `python3 shot_mobile_dock.py`: checks the phone bottom bar at 390 and 360 px.
  - `python3 run_live.py <demo> record|replay`: records a card through real Gemini, then replays the saved replies. Recordings go in `tests/live/`.

## What's new
1. **Example cards start a live lesson.** When a model is set up, clicking Transformer, Water cycle, Quadratics or Kinematics plans a new AI lesson on that topic. The card's focus goes into the outline prompt as "Lesson focus" (for example, Quadratics asks for a worked problem plus a your-turn problem). The hand-written JSON in `demos.js` now has two uses only:
   - It plays when no model is set up. The cards then read "Sample preview (no key)" and the class header shows a "Sample preview (no key)" badge ("Sample" on phones), which opens Settings.
   - It is the test fixture set.

   Cards re-label as soon as Settings are saved.
2. **Provider presets:**
   - **Gemini (free tier)**: `https://generativelanguage.googleapis.com/v1beta/openai`, `gemini-2.5-flash` (suggests `gemini-2.5-flash-lite`).
   - **OpenRouter**: `openrouter/free`.
   - **Groq**: default `openai/gpt-oss-120b`, with `qwen/qwen3-32b` kept as an option.
   - **NVIDIA NIM**: `https://integrate.api.nvidia.com/v1`, `meta/llama-3.3-70b-instruct`.
   - **Ollama** and **Custom**.

   The Model field suggests each preset's models through a datalist. Every hosted preset asks for a key. GitHub Models is retired and was not added.
   - Reasoning models no longer spend the token budget on hidden thinking. Gemini Flash gets `reasoning_effort: "none"` and gpt-oss gets `"low"`. If a provider rejects the field, the call is retried once without it.
3. **Kinematics sample**, 4 sections:
   - Distance vs displacement: the 3-east/4-north sketch, a compare, and an MCQ.
   - Velocity and acceleration: `a = Δv/Δt`, v–t and s–t plots, a misconception, and an MCQ.
   - Equations of motion: a symbols table, then `v = u + at`, `s = ut + ½at²` and `v² = u² + 2as` written term by term, plus a new MCQ.
   - Worked problem: a car accelerates from rest at 3 m/s² for 4 s. Covers the force sketch, the knowns, v = 12 m/s, s = 24 m, a your-turn question (v after 6 s = 18 m/s), an MCQ and a recap.
4. **Phone bottom bar fixed.** The real cause was the class top bar overflowing (status, level, badge and four buttons). That widened the layout viewport to about 463 px, so the mic sat off-screen.
   - The top bar now fits: the theme button is hidden in class, the status shows only its dot, and the badge is short.
   - `html, body` clip horizontal overflow.
   - The dock is a fixed 3-row grid: captions, then controls, then the answer box and mic. Nothing can wrap.
5. **Failure paths are calm and recoverable**:
   - 5xx, timeouts, network errors and garbled replies retry with backoff. After that, the board shows "This section didn't load" with a Retry / Skip (or Cancel for the lesson plan) / Settings toast.
   - 429 honours the `Retry-After` header and Gemini's "Please retry in 11.2s" / `retryDelay` body. It gets two extra waits of up to 65 s before the learner is asked.
   - A **per-day** quota 429 is not retried. It says plainly that today's quota is used up and points to Settings.
   - An image 404 falls back to a hand-drawn figure, then to the caption, never a half-sentence.
   - A blocked three.js CDN falls back to the 2D figure or stack.
   - An unreachable ComfyUI is skipped silently and the next image source is tried.
   - Image safety is unchanged: Pollinations uses `safe=true`, the prompt sanitiser and generated-image checks stay, and nothing is AI-generated for anatomy or biology-medicine (that goes to Wikimedia, then the figure composer).

## Test results (all mocked, Chromium headless)
`run_scenarios.py`, 10 of 10 passing:

| Scenario | Result |
|---|---|
| cards | live with a key (outline prompt names the topic and focus), sample with a badge and 0 model calls without one |
| f500 | recoverable callout and toast, Retry finishes the lesson |
| f429 | waited ≥ Retry-After, showed "Model busy — retrying…", finished |
| f429gemini | read "retry in 3.5s" from the body, absorbed two 429s without asking the learner |
| f429daily | 1 call only, plain quota message with Settings |
| fgarbage | HTML-200 reply, then unparseable JSON 3×, recoverable, Retry works |
| fimage | Wikimedia and Pollinations 404, figure/caption fallback |
| fthree | CDN blocked, 2D fallback, no canvas |
| fcomfy | ComfyUI refused, next sources tried, lesson finished |
| mastery | 3 placement questions, 2/3 right → Student; your-turn judged by the LLM; checkpoint idea / explain-why (wrong → re-explain → right) / new case / look-alike → mastered |

There were no page errors and no app console errors in any scenario. Chromium does log its own "Failed to load resource" line for each request that is deliberately failed. That is browser network logging, not app code, and the harness counts it separately.

The `run_demo.py kinematics` sample finished with 0 errors. `run_lesson.py desktop` (the respiratory regression) finished with 3/3 mastered and 0 errors. `shot_mobile_dock.py` passed at 390 and 360 px.

## Live run with a real model (step 7)
- I used Gemini `gemini-2.5-flash` on the free tier, through the user's key.
- **Finding:** this key's free tier allows **5 requests a minute and 20 a day** on 2.5 Flash. A full lesson needs about 25–35 calls (outline, one scene per section, background prefetch, figures, checkpoints, notes, judging). So one key cannot finish even one lesson per day on 2.5 Flash.
- The first attempt ran four cards in parallel and used up the day's quota. Only the Kinematics outline, its section 1 scene and one judge call succeeded. They are saved in `tests/live/kinematics.json`.
- Replaying them gives `shots/live-physics-*.png`. They show a real Gemini lesson plan (5 sections, from "What is Motion?" to "Equations of Motion (Worked Example)"), the placement check and section 1.
- The other three cards were skipped after repeated quota errors, as the brief allowed.
- The app now handles both limits properly. It waits out per-minute limits and stops with a plain message on the daily one.

## Known limits
- **Gemini free tier:** 5 requests/min and 20/day on 2.5 Flash for this key, which is not enough for a whole lesson. Use 2.5 Flash-Lite, Groq, OpenRouter or a paid key for real study.
- **Pollinations** (free image generation) is rate-limited (about one request every few seconds per IP without a token) and sometimes slow or down. Chalk times out and falls back to Wikimedia or the hand-drawn figure.
- **ComfyUI** paths (text-to-image and image-to-3D GLB) are **untested against a real ComfyUI server**. Only the unreachable case is tested.
- **NVIDIA NIM** from a browser may be blocked by CORS. If so, use a local proxy with the Custom preset. I could not verify its CORS headers from here.
- Each Retry after a failed section opens a fresh board column, so a run of failures leaves a row of "didn't load" notes (see `shots/live-physics-02-recover.png`). The lesson works; it just looks untidy.
- Fonts, three.js and pictures need the network. Offline, they fall back to system fonts and 2D drawings.
