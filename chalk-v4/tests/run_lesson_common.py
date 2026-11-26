import os, json, hashlib, urllib.request
CACHE = "/tmp/chalk-netcache"; os.makedirs(CACHE, exist_ok=True)
FAKE_TTS = """
(() => {
  const fake = { _cur: null, getVoices: () => window.__voices || [], onvoiceschanged: null,
    speak(u) { (window.__spoken = window.__spoken || []).push(u.text); (window.__utter = window.__utter || []).push({ text: u.text, lang: u.lang || '', voice: u.voice ? u.voice.name : '' }); this._cur = u; const words = u.text.split(/\\s+/); let i = 0, pos = 0;
      const tick = () => { if (this._cur !== u) return; if (i >= words.length) { this._cur = null; u.onend && u.onend({}); return; }
        const k = u.text.indexOf(words[i], pos); pos = k + words[i].length; u.onboundary && u.onboundary({ name: 'word', charIndex: k }); i++; setTimeout(tick, window.__wordMs || 70); };
      setTimeout(tick, 10); },
    cancel() { const u = this._cur; this._cur = null; if (u && u.onerror) setTimeout(() => u.onerror({ error: 'interrupted' }), 0); },
    pause() {}, resume() {} };
  Object.defineProperty(window, 'speechSynthesis', { value: fake, configurable: true });
  window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  // speed the lesson up for CI: short waits run at 35%, long timeouts (network) stay real
  const st = window.setTimeout; window.setTimeout = (f, d, ...a) => st(f, (d || 0) < 5000 ? (d || 0) * 0.35 : d, ...a);
})();
"""
def net_get(url):
    p = CACHE + "/" + hashlib.md5(url.encode()).hexdigest()
    if os.path.exists(p):
        d = json.load(open(p + ".json")); return d["status"], d["ct"], open(p, "rb").read()
    req = urllib.request.Request(url, headers={"User-Agent": "ChalkTutorTest/1.0 (headless test harness; contact: tempsai2325@gmail.com) python-urllib"})
    try:
        r = urllib.request.urlopen(req, timeout=45); body = r.read(); st, ct = r.status, r.headers.get("content-type", "application/octet-stream")
    except urllib.error.HTTPError as e: body, st, ct = e.read(), e.code, e.headers.get("content-type", "text/plain")
    if st == 200: open(p, "wb").write(body); json.dump({"status": st, "ct": ct}, open(p + ".json", "w"))
    return st, ct, body

