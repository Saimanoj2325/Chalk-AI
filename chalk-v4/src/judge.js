/* ================= v4.2 answer judging: semantic and forgiving of format =================
   Local first: lists / options as unordered sets, numbers with tolerance (units optional unless asked),
   simple algebraic answers as sets of roots, words with spelling slips. Returns null when unsure, and only
   then does the app ask the model. Pure functions (no DOM): tests/test_judge.js runs them in Node. */
const JUDGE = (() => {
  const NUMW = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1000, half: 0.5, quarter: 0.25 };
  const FILLER = new Set("option options opt choice choices answer answers ans is are be the a an and or both i think it its it's maybe probably my final correct right ones one are: so =".split(" "));
  const SYN = [[/\bvapor\b/g, "vapour"], [/\bcolor/g, "colour"], [/\bmeters?\b/g, "metres"], [/\bliters?\b/g, "litres"], [/\bcentre\b/g, "center"], [/\bfibre\b/g, "fiber"], [/\bsulphur/g, "sulfur"], [/\baluminium\b/g, "aluminum"], [/\bgrey\b/g, "gray"]];
  const UNIT_RE = /^(m\/s²|m\/s\^?2|m\/s|km\/h|kmph|mph|m|cm|mm|km|s|sec|secs|seconds?|min|h|hr|hours?|kg|g|mg|n|newtons?|j|joules?|w|watts?|v|volts?|a|amps?|ohms?|Ω|hz|pa|kpa|mol|l|ml|°c|°|degrees?|%|percent|metres?|units?)$/i;
  const norm = (s) => { let t = String(s ?? "").toLowerCase().normalize("NFKC").replace(/[−–—]/g, "-").replace(/[×·]/g, "*").replace(/[“”"'`‘’]/g, ""); for (const [re, r] of SYN) t = t.replace(re, r); return t.trim(); };
  function lev(a, b) { if (a === b) return 0; const m = a.length, n = b.length; if (!m || !n) return m || n; let p = Array.from({ length: n + 1 }, (_, j) => j); for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[n]; }
  const near = (w, e) => w === e || (e.length >= 4 && (w.startsWith(e) || e.startsWith(w) && w.length >= Math.max(4, e.length - 2))) || (e.length >= 4 && lev(w, e) <= (e.length > 7 ? 2 : 1));
  // numbers: 12, -1, 12.0, 3/4, 1.2e3, 1.2*10^3, ½, "twelve", "twenty five"
  function numbers(s) {
    let t = norm(s).replace(/½/g, " 0.5 ").replace(/¼/g, " 0.25 ").replace(/¾/g, " 0.75 ");
    t = t.replace(/\b([a-z]+)(?:[\s-]+([a-z]+))?\b/g, (m, a, b) => { if (NUMW[a] == null) return m; if (b && NUMW[b] != null && NUMW[a] >= 20 && NUMW[b] < 10) return " " + (NUMW[a] + NUMW[b]) + " "; if (b && (b === "hundred" || b === "thousand")) return " " + NUMW[a] * NUMW[b] + " "; return " " + NUMW[a] + " " + (b && NUMW[b] == null ? b : b ? NUMW[b] : ""); });
    const out = []; const re = /(^|[^\w.])(-?\d+(?:\.\d+)?)(?:\s*\/\s*(\d+(?:\.\d+)?))?(?:\s*(?:e|\*\s*10\s*\^)\s*(-?\d+))?/g; let m;
    while ((m = re.exec(t))) { let v = +m[2]; if (m[3]) v = v / +m[3]; if (m[4]) v = v * Math.pow(10, +m[4]); if (isFinite(v)) out.push(v); }
    return out;
  }
  const same = (a, b) => Math.abs(a - b) <= Math.max(1e-9, 1e-2 * Math.max(Math.abs(a), Math.abs(b)));
  // a list of option letters / short tokens: "[c,d]", "c and d", "options C & D", "d, c"
  function tokenSet(s) {
    return new Set(norm(s).replace(/[\[\](){}<>]/g, " ").replace(/\b(and|or|&|plus)\b/g, ",").split(/[,;/&\s]+/).map((x) => x.replace(/[.:)]+$/, "")).filter((x) => x && !FILLER.has(x)));
  }
  const isOptionList = (items) => items.length >= 1 && items.every((x) => /^[a-h]$|^[ivx]{1,4}$|^\d$/.test(x));
  function expectedItems(spec) {
    let ex = Array.isArray(spec.expect) ? spec.expect : spec.expect != null ? [spec.expect] : [];
    ex = ex.map((x) => String(x)).filter((x) => x.trim());
    if (ex.length === 1 && /^[\s\[({]*[a-h](?:\s*[,;&]\s*[a-h])+[\s\])}]*$/i.test(ex[0])) ex = [...tokenSet(ex[0])]; // "[c,d]" given as one string
    if (!ex.length && spec.answer && String(spec.answer).length <= 40) { const a = String(spec.answer); const ts = [...tokenSet(a)]; if (isOptionList(ts)) ex = ts; else if (numbers(a).length && numbers(a).length <= 4 && !/[a-z]{4,}/i.test(a.replace(/\b(or|and|x|y|m\/s|metres?)\b/gi, ""))) ex = numbers(a).map(String); }
    return ex;
  }
  // verdict: "correct" | "partially_correct" | "incorrect" | null (unsure: ask the model)
  function judge(spec, answer) {
    spec = spec || {}; const raw = String(answer ?? "").trim(); if (!raw) return { verdict: null, why: "empty" };
    const ex = expectedItems(spec), all = spec.all ?? ex.length > 1;
    if (!ex.length) return { verdict: null, why: "no expected items" };
    const exNorm = ex.map((x) => norm(x));
    // 1) option letters / short list: unordered set comparison
    const exSet = exNorm.flatMap((x) => [...tokenSet(x)]);
    if (isOptionList(exSet)) {
      const got = [...tokenSet(raw)].filter((x) => /^[a-h]$|^[ivx]{1,4}$|^\d$/.test(x)); const E = new Set(exSet), G = new Set(got);
      const hit = [...G].filter((x) => E.has(x)).length, extra = [...G].filter((x) => !E.has(x)).length;
      if (!G.size) return { verdict: null, why: "no options found" };
      if (hit === E.size && !extra) return { verdict: "correct", why: "same set of options" };
      if (hit && !all) return { verdict: extra ? "partially_correct" : "correct", why: "contains the option" };
      if (hit) return { verdict: "partially_correct", why: `${hit} of ${E.size} options${extra ? ", plus " + extra + " extra" : ""}`, got: hit, of: E.size };
      return { verdict: "incorrect", why: "different options" };
    }
    // 2) numbers (and simple algebra: roots as a set; units optional unless the question asks for them)
    const exNums = exNorm.every((x) => numbers(x).length >= 1 && !/[a-z]{3,}/.test(x.replace(/\b(x|y|z|t|v|s|m\/s²?|m|s|km\/h|kg|n|j|w|v|a|ohms?|units?|metres?|seconds?|or|and)\b/g, ""))) ? exNorm.flatMap((x) => numbers(x)) : [];
    if (exNums.length) {
      const got = numbers(raw);
      if (!got.length) return { verdict: null, why: "no number in answer" };
      const E = [...new Set(exNums)], hitE = E.filter((e) => got.some((g) => same(g, e)));
      const extras = got.filter((g) => !E.some((e) => same(g, e)));
      const unitAsked = !!spec.units || /\bwith (its |the )?units?\b|\binclude units?\b/i.test(String(spec.q || ""));
      const unitOk = !unitAsked || /[a-z%°Ω]/i.test(raw.replace(/\b(x|y|z|or|and|is|the|answer)\b/gi, ""));
      if (hitE.length === E.length) {
        if (!extras.length || (E.length === 1 && same(got[got.length - 1], E[0]))) return unitOk ? { verdict: "correct", why: "same value(s)" } : { verdict: "partially_correct", why: "right number, unit missing", hint: "add the unit" };
        return { verdict: null, why: "right value plus other numbers (working?)" };
      }
      if (hitE.length && all) return { verdict: "partially_correct", why: `${hitE.length} of ${E.length} values`, got: hitE.length, of: E.length };
      if (hitE.length) return { verdict: null, why: "mixed numbers" };
      return { verdict: "incorrect", why: "different value" };
    }
    // 3) words: spelling slips allowed; a miss is "unsure" (the model judges meaning)
    const words = norm(raw).replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean);
    const hitW = exNorm.filter((e) => { const ew = e.replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean); return ew.length && ew.every((x) => words.some((w) => near(w, x))); });
    if (hitW.length && (!all || hitW.length === exNorm.length)) return { verdict: "correct", why: "key word(s) present" };
    if (hitW.length) return { verdict: "partially_correct", why: `${hitW.length} of ${exNorm.length} key words` };
    return { verdict: null, why: "no key word: judge the meaning" };
  }
  return { judge, numbers, tokenSet, lev, norm };
})();
if (typeof module !== "undefined" && module.exports) module.exports = JUDGE;
