/* ================= v4.1 speech sanitiser: narration -> natural spoken English for speechSynthesis =================
   The captions keep the tutor's own words (symbols are fine to read); the voice gets a cleaned copy. Every spoken
   word remembers which caption word it came from, so the karaoke highlight and the pencil marks stay in sync.
   Pure functions only (no DOM), so tests/test_speech.js can run them in Node. */
const SPEECH = (() => {
  const GREEK = { α: "alpha", β: "beta", γ: "gamma", δ: "delta", ε: "epsilon", ζ: "zeta", η: "eta", θ: "theta", ι: "iota", κ: "kappa", λ: "lambda", μ: "mu", µ: "mu", ν: "nu", ξ: "xi", π: "pi", ρ: "rho", σ: "sigma", ς: "sigma", τ: "tau", φ: "phi", ϕ: "phi", χ: "chi", ψ: "psi", ω: "omega",
    Γ: "gamma", Θ: "theta", Λ: "lambda", Ξ: "xi", Π: "pi", Φ: "phi", Ψ: "psi", Ω: "omega" };
  const NUMW = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  const SUP = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁺": "+", "⁻": "-", "ⁿ": "n", "ˣ": "x", "ᵀ": "T", "ⁱ": "i" };
  const SUB = { "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9", "₊": "+", "₋": "-", "ₙ": "n", "ₓ": "x", "ᵢ": "i", "ₖ": "k" };
  const VULGAR = { "½": "one half", "⅓": "one third", "⅔": "two thirds", "¼": "one quarter", "¾": "three quarters", "⅕": "one fifth", "⅛": "one eighth" };
  const FRAC = { "1/2": "one half", "1/3": "one third", "2/3": "two thirds", "1/4": "one quarter", "3/4": "three quarters", "1/5": "one fifth", "1/8": "one eighth", "1/10": "one tenth" };
  // units (longest first). Spoken after a number, or when attached to one ("12m/s").
  const UNITS = [["m/s²", "metres per second squared"], ["m/s^2", "metres per second squared"], ["m s⁻²", "metres per second squared"], ["km/h", "kilometres per hour"], ["km/hr", "kilometres per hour"], ["kmph", "kilometres per hour"], ["mph", "miles per hour"],
    ["km/s", "kilometres per second"], ["m/s", "metres per second"], ["cm/s", "centimetres per second"], ["rad/s", "radians per second"], ["kg/m³", "kilograms per cubic metre"], ["g/cm³", "grams per cubic centimetre"], ["g/mol", "grams per mole"], ["mol/L", "moles per litre"], ["N/m", "newtons per metre"], ["J/kg", "joules per kilogram"],
    ["m²", "square metres"], ["cm²", "square centimetres"], ["km²", "square kilometres"], ["mm²", "square millimetres"], ["m³", "cubic metres"], ["cm³", "cubic centimetres"], ["m^2", "square metres"], ["m^3", "cubic metres"],
    ["°C", "degrees Celsius"], ["°F", "degrees Fahrenheit"], ["ºC", "degrees Celsius"], ["kPa", "kilopascals"], ["Pa", "pascals"], ["atm", "atmospheres"], ["kWh", "kilowatt hours"], ["kW", "kilowatts"], ["MW", "megawatts"], ["kJ", "kilojoules"], ["MJ", "megajoules"], ["kHz", "kilohertz"], ["MHz", "megahertz"], ["GHz", "gigahertz"], ["Hz", "hertz"],
    ["kg", "kilograms"], ["mg", "milligrams"], ["µg", "micrograms"], ["g", "grams"], ["km", "kilometres"], ["cm", "centimetres"], ["mm", "millimetres"], ["µm", "micrometres"], ["μm", "micrometres"], ["nm", "nanometres"], ["m", "metres"], ["ms", "milliseconds"], ["µs", "microseconds"], ["ns", "nanoseconds"], ["s", "seconds"], ["sec", "seconds"], ["min", "minutes"], ["h", "hours"], ["hr", "hours"], ["hrs", "hours"],
    ["mL", "millilitres"], ["ml", "millilitres"], ["L", "litres"], ["mol", "moles"], ["mmol", "millimoles"], ["N", "newtons"], ["J", "joules"], ["W", "watts"], ["V", "volts"], ["mV", "millivolts"], ["kV", "kilovolts"], ["A", "amps"], ["mA", "milliamps"], ["Ω", "ohms"], ["kΩ", "kilohms"], ["K", "kelvin"], ["eV", "electron volts"], ["dB", "decibels"], ["%", "percent"], ["°", "degrees"]];
  const UNIT_MAP = new Map(UNITS);
  const ABBR = [[/^e\.?g\.?$/i, "for example"], [/^i\.?e\.?$/i, "that is"], [/^vs\.?$/i, "versus"], [/^v\.$/i, "versus"], [/^etc\.?$/i, "et cetera"], [/^approx\.?$/i, "approximately"], [/^cf\.?$/i, "compare"], [/^w\.r\.t\.?$/i, "with respect to"], [/^fig\.?$/i, "figure"], [/^figs\.$/i, "figures"], [/^eq\.?$/i, "equation"], [/^eqn\.?$/i, "equation"],
    [/^no\.$/i, "number"], [/^avg\.?$/i, "average"], [/^max\.$/i, "maximum"], [/^min\.$/i, "minimum"], [/^dept\.$/i, "department"], [/^approx$/i, "approximately"], [/^aka$/i, "also known as"], [/^a\.k\.a\.?$/i, "also known as"], [/^w\/$/i, "with"], [/^w\/o$/i, "without"], [/^b\/c$/i, "because"], [/^ca\.$/i, "circa"], [/^st\.$/, "street"], [/^dr\.$/i, "doctor"], [/^mr\.$/i, "mister"], [/^mrs\.$/i, "missus"]];
  const ARROW_R = /^(?:->|-->|→|⟶|⇒|=>|⟹|⇢|➔|➜|➝|➞|⮕|↦)$/, ARROW_L = /^(?:<-|<--|←|⟵|⇐|<=)$/, ARROW_B = /^(?:<->|↔|⇔|⟷|⇄|<=>)$/, EQUIL = /^(?:⇌|⇋|⇆)$/;
  const SYMBOL = { "=": "equals", "==": "equals", "≡": "is identical to", "≠": "is not equal to", "!=": "is not equal to", "≈": "is approximately", "≃": "is approximately", "≅": "is congruent to", "∼": "is about", "~": "about",
    "≤": "is less than or equal to", "<=": "is less than or equal to", "≥": "is greater than or equal to", ">=": "is greater than or equal to", "<": "is less than", ">": "is greater than", "≪": "is much less than", "≫": "is much greater than",
    "+": "plus", "−": "minus", "–": "to", "-": "minus", "×": "times", "*": "times", "·": "times", "⋅": "times", "∙": "times", "÷": "divided by", "/": "over", "±": "plus or minus", "∓": "minus or plus", "∝": "is proportional to", "∴": "so", "∵": "because",
    "∞": "infinity", "%": "percent", "&": "and", "@": "at", "√": "the square root of", "∛": "the cube root of", "∑": "the sum of", "Σ": "the sum of", "∫": "the integral of", "∂": "partial", "∇": "del", "∈": "is in", "∉": "is not in", "∀": "for all", "∃": "there exists", "∅": "the empty set", "∩": "intersect", "∪": "union", "⊂": "is a subset of",
    "°": "degrees", "↑": "goes up", "↓": "goes down", "⟂": "is perpendicular to", "⊥": "is perpendicular to", "∥": "is parallel to", "∠": "angle", "△": "triangle", "|": "", "\\": "", "#": "number" };
  const COMMON = new Set("a an and are as at be but by do for from go he her his i if in is it its me my no not of on or our she so than that the then they this to up us was we were what when which who why will with you your".split(" "));
  const EMOJI = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{200D}\u{20E3}\u{1F3FB}-\u{1F3FF}]/gu;
  const isNum = (s) => /^[-−]?\d[\d,]*(?:\.\d+)?$/.test(String(s || "").replace(/[.,;:!?)]+$/, ""));
  const mathy = (s) => { s = String(s || "").replace(/^[(\[]+|[.,;:!?)\]]+$/g, ""); return /[=+×÷^²³√≤≥≈≠∝⁰¹⁴-⁹ᵀⁿ₀-₉−]/.test(s) || isNum(s) || /^[a-zA-Zα-ωΔ](?:[₀-₉]|\d)?$/.test(s) || /^[A-Z]{1,3}$/.test(s) || /^[a-z]_[a-z0-9]$/i.test(s); };
  const numWord = (n) => (n >= 0 && n <= 10 && Number.isInteger(n) ? NUMW[n] : String(n));
  function power(base, exp) {
    const e = exp.replace(/^\((.*)\)$/, "$1");
    if (/^[a-z]{2}$/.test(base)) base = base.split("").join(" "); // "at²" in a formula is a·t²
    if (e === "2") return base + " squared"; if (e === "3") return base + " cubed";
    if (e === "-1" || e === "−1") return base + " to the minus one";
    if (e === "T") return base + " transpose";
    return base + " to the power " + inner(e);
  }
  // convert symbols inside one token that is (or contains) maths
  function inner(t) {
    let s = String(t);
    s = s.replace(/[₀-₉₊₋ₙₓᵢₖ]+/g, (m) => " " + [...m].map((c) => SUB[c]).join("") + " ");
    s = s.replace(/([^\s⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿˣᵀⁱ]*)([⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿˣᵀⁱ]+)/g, (m, b, e) => power(b, [...e].map((c) => SUP[c]).join("")) + " ");
    s = s.replace(/([A-Za-z0-9α-ωΑ-Ω)\]]+)\^(\([^)]*\)|[-−]?[A-Za-z0-9.]+)/g, (m, b, e) => power(b.replace(/[()]/g, ""), e) + " ");
    for (const [k, v] of Object.entries(VULGAR)) s = s.replace(new RegExp("(\\d)" + k, "g"), "$1 and " + v.replace(/^one /, "a ")).split(k).join(" " + v + " ");
    s = s.replace(/√\s*\(([^)]*)\)/g, (m, x) => " the square root of " + inner(x) + " ").replace(/√/g, " the square root of ");
    s = s.replace(/Δ\s*([A-Za-z])/g, " change in $1 ").replace(/Δ/g, " delta ");
    s = s.replace(/\)\s*\(/g, ") times (");
    s = s.replace(/(\d)\s*[x×]\s*10\s*(?:\^|to the power)\s*/g, "$1 times 10 to the power ");
    s = s.replace(/\b(\d+)\/(\d+)\b/g, (m, a, b) => FRAC[a + "/" + b] || ` ${a} over ${b} `);
    s = s.replace(/([A-Za-z0-9)]+)\s*\/\s*([A-Za-z0-9(]+)/g, (m, a, b) => (/^[a-z]{4,}$/i.test(a) && /^[a-z]{4,}$/i.test(b) ? `${a} or ${b}` : `${a} over ${b}`));
    s = s.replace(/(?<=[A-Za-z0-9)\s])[-−](?=\s*[A-Za-z0-9(])/g, (m, i) => " minus ").replace(/^[-−](?=\d)/, "minus ");
    s = s.replace(/[=+×÷*·⋅≠≈≤≥<>±∝]|<=|>=|!=|==/g, (m) => " " + SYMBOL[m] + " ");
    s = s.replace(/[αβγδεζηθικλμµνξπρσςτφϕχψωΓΘΛΞΠΦΨΩ]/g, (c) => " " + GREEK[c] + " ");
    s = s.replace(/[∑Σ∫∂∇∞∈∉∀∃∅∩∪⊂°∴∵]/g, (c) => " " + SYMBOL[c] + " ");
    s = s.replace(/[()[\]{}]/g, " ").replace(/([A-Za-z0-9])_([A-Za-z0-9])/g, "$1 $2");
    return s.replace(/\s+/g, " ").trim();
  }
  function arrowWord(ctx) {
    if (mathy(ctx.prev) && mathy(ctx.next)) return "gives";
    if (/^(?:more|less|bigger|smaller|higher|lower|hot|cold|warm|cool|liquid|gas|solid|ice|water|vapou?r)$/i.test(String(ctx.prev || "").replace(/[^a-z]/gi, ""))) return ctx.chain ? "then" : "becomes";
    return ctx.chain ? "then" : "leads to";
  }
  // one whitespace token -> spoken words (string, maybe empty)
  function speakToken(raw, ctx) {
    let t = String(raw).replace(EMOJI, "");
    if (!t) return "";
    // markdown and list markers
    if (/^(?:[-*•·▪◦‣–]|\d+[.)])$/.test(t) && ctx.first) return "";
    if (/^#{1,6}$/.test(t) || /^[*_`~>]+$/.test(t)) return "";
    t = t.replace(/^#{1,6}(?=\S)/, "").replace(/\*\*|__|~~|`+/g, "").replace(/(^|[^\w])\*(?=\S)|(?<=\S)\*(?=[^\w]|$)/g, "$1").replace(/(^|\s)_(?=\S)|(?<=\S)_(?=\s|$|[.,;:!?])/g, "$1");
    t = t.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1"); // [text](url)
    // trailing punctuation keeps the pause
    let lead = "", trail = "";
    const lm = t.match(/^[(\["“‘'«]+/); if (lm) { lead = lm[0]; t = t.slice(lead.length); }
    const tm = t.match(/[)\]"”’'»]*[.,;:!?…।॥]*[)\]"”’'»]*$/); if (tm && tm[0] && tm[0].length < t.length) { trail = tm[0]; const opens = (t.match(/\(/g) || []).length, closes = (t.slice(0, t.length - trail.length).match(/\)/g) || []).length; if (opens > closes && /^\)/.test(trail)) trail = trail.slice(1); t = t.slice(0, t.length - trail.length); }
    // abbreviations (they carry their own dots)
    for (const [re, w] of ABBR) if (re.test(t + trail.replace(/[,;:!?)\]"”’']+$/, "")) || re.test(t)) { const p = trail.replace(/^\./, ""); return w + (/[,;:!?]/.test(p) ? p.replace(/[^,;:!?]/g, "") : (/\.$/.test(t + trail) && ctx.lastInSentence ? "." : "")); }
    const punct = trail.replace(/[^.,;:!?…।॥]/g, "").replace(/…/g, ",").replace(/\.{3}/g, ",");
    if (/^(?:\.\.\.|…)$/.test(t)) return ",";
    if (!t) return punct.replace(/\./, "") ? punct : "";
    let out;
    if (ARROW_R.test(t)) out = arrowWord(ctx);
    else if (ARROW_L.test(t)) out = "comes from";
    else if (ARROW_B.test(t)) out = mathy(ctx.prev) ? "if and only if" : "goes both ways with";
    else if (EQUIL.test(t)) out = "is in equilibrium with";
    else if (t === "—" || t === "--") out = ",";
    else if (t === "–") out = isNum(ctx.prev) && isNum(ctx.next) ? "to" : ",";
    else if ((t === "-" || t === "−") && !(mathy(ctx.prev) || mathy(ctx.next))) out = ",";
    else if (t === "/" && !(mathy(ctx.prev) && mathy(ctx.next))) out = "or";
    else if (t === "~" || t === "≈" && isNum(ctx.next) && !mathy(ctx.prev)) out = "about";
    else if (t === "*" && !(mathy(ctx.prev) && mathy(ctx.next))) out = "";
    else if (t === "<" || t === ">") out = mathy(ctx.prev) || mathy(ctx.next) ? SYMBOL[t] : "";
    else if (SYMBOL[t] != null && t.length <= 2) out = SYMBOL[t];
    else if (t === "Ω") out = isNum(ctx.prev) ? "ohms" : "omega";
    else if (UNIT_MAP.has(t) && isNum(ctx.prev) && (t.length > 1 || !/^[aAIs]$/.test(t) || isNum(ctx.prev))) out = UNIT_MAP.get(t);
    else {
      // number with an attached unit: 12m/s, 9.8m/s², 70m², 20°C, 50%
      const nu = t.match(/^([-−]?\d[\d,]*(?:\.\d+)?)([^\d\s.,].*)$/);
      if (nu && UNIT_MAP.has(nu[2])) out = nu[1].replace("−", "minus ") + " " + UNIT_MAP.get(nu[2]);
      else if (/^\d+\/\d+$/.test(t) && FRAC[t]) out = FRAC[t];
      else if (/^\d+(?:\.\d+)?[–-]\d+(?:\.\d+)?$/.test(t) && /–/.test(t)) out = t.replace("–", " to ");
      else if (/^[A-Z][a-z]?(?:[₀-₉]+|[A-Z][a-z]?)*[₀-₉]+(?:[A-Z][a-z]?[₀-₉]*)*[⁺⁻]?$/.test(t)) out = [...t.matchAll(/([A-Z][a-z]?)([₀-₉]*)/g)].map(([, el, n]) => el.split("").join(" ") + (n ? " " + [...n].map((c) => SUB[c]).join("") : "")).join(" ") + (/⁺$/.test(t) ? " plus" : /⁻$/.test(t) ? " minus" : ""); // CO₂, H₂O, Na⁺
      else if (/[=+×÷^²³√≤≥≈≠∝⁰¹⁴-⁹ᵀⁿ₀-₉½¼¾Δ<>]|[a-z0-9)][\/−-][a-z0-9(]|[a-z0-9]_[a-z0-9]|\)\(/i.test(t) && !/^[a-z]{2,}(?:-[a-z]{2,})+$/i.test(t)) out = inner(t);
      else if (/[α-ωΑ-Ω]/.test(t) && t.length <= 3) out = inner(t);
      else if (/^[a-z]{2,3}$/.test(t) && /^[=+×÷−-]$/.test(ctx.prev) && (!COMMON.has(t) || !ctx.next || /^[=+×÷−-]$/.test(ctx.next) || /^[^\x00-\x7F]/.test(ctx.next) || /[.,;!?]$/.test(raw))) out = t.split("").join(" "); // "u + at" -> "u plus a t"
      else out = t.replace(/&/g, " and ").replace(/[“”"«»()[\]{}<>|\\#*_`~^]/g, " ").replace(/\s+/g, " ").trim();
    }
    out = String(out).replace(EMOJI, "").trim();
    return out ? out + punct : punct.replace(/^[.]$/, "") || "";
  }
  // text -> { words (caption tokens), spoken [{w, i}], text (spoken string) }
  function plan(text) {
    const src = String(text || "").replace(EMOJI, "").replace(/[\u200B-\u200D\uFEFF]/g, "");
    const words = src.trim().split(/\s+/).filter(Boolean);
    const spoken = []; let arrowsInSentence = 0;
    for (let i = 0; i < words.length; i++) {
      const prevRaw = words[i - 1] || "", nextRaw = words[i + 1] || "";
      const first = i === 0 || /[.!?:।]$/.test(prevRaw);
      if (first) arrowsInSentence = 0;
      const isArrow = ARROW_R.test(words[i]);
      const s = speakToken(words[i], { prev: prevRaw, next: nextRaw, first, chain: isArrow && arrowsInSentence > 0, lastInSentence: !nextRaw || /^[A-Z]/.test(nextRaw) });
      if (isArrow) arrowsInSentence++;
      for (const w of s.split(/\s+/).filter(Boolean)) {
        if (/^[,.;:!?।॥]+$/.test(w)) { if (spoken.length && !/[,.;:!?।॥]$/.test(spoken[spoken.length - 1].w)) spoken[spoken.length - 1].w += w; continue; }
        spoken.push({ w, i });
      }
    }
    return { words, spoken, text: spoken.map((x) => x.w).join(" ") };
  }
  const clean = (text) => plan(text).text;
  // caption token: what the learner reads (markdown stripped, symbols kept)
  const display = (w) => String(w).replace(/\*\*|__|~~|`+/g, "").replace(/^\*|\*(?=[.,;:!?]*$)/g, "").replace(/^#{1,6}/, "");
  // sentence chunks of <= max chars (Chrome cuts long utterances at ~15 s); each knows its first spoken word
  function chunks(spoken, max = 180) {
    const out = []; let cur = [], len = 0, start = 0;
    const flush = () => { if (cur.length) out.push({ text: cur.map((x) => x.w).join(" "), start, n: cur.length }); start += cur.length; cur = []; len = 0; };
    spoken.forEach((x, k) => {
      if (len + x.w.length + 1 > max && cur.length) { // break at the last comma inside the chunk if there is one
        let cut = -1; for (let j = cur.length - 1; j > cur.length / 2; j--) if (/[,;:]$/.test(cur[j].w)) { cut = j; break; }
        if (cut > 0) { const rest = cur.splice(cut + 1); flush(); cur = rest; len = rest.reduce((a, r) => a + r.w.length + 1, 0); } else flush();
      }
      cur.push(x); len += x.w.length + 1;
      if (/[.!?।॥]$/.test(x.w) && len > 70) flush();
    });
    flush();
    return out;
  }
  // best natural voice: Google / Microsoft Natural or Neural English voices first
  function voiceScore(v) {
    if (!v) return -99; const n = String(v.name || ""), l = String(v.lang || "").replace("_", "-");
    if (!/^en(-|$)/i.test(l)) return -50;
    let s = 10;
    if (/natural/i.test(n)) s += 12; if (/neural|online/i.test(n)) s += 8; if (/google/i.test(n)) s += 7; if (/premium|enhanced|siri/i.test(n)) s += 6;
    if (/microsoft/i.test(n) && !/natural|online/i.test(n)) s += 1;
    if (/\b(samantha|daniel|karen|moira|tessa|serena|aria|jenny|guy|ava|andrew|emma|brian|libby|sonia|ryan|natasha|william)\b/i.test(n)) s += 3;
    if (/^en-(us|gb)$/i.test(l)) s += 2; else if (/^en-(au|ca|ie|in|nz)$/i.test(l)) s += 1;
    if (/compact|espeak|robot|novelty|whisper|bells|bubbles|zarvox|trinoids|cellos|bahh|boing|albert|jester|organ|superstar|wobble|grandma|grandpa|eddy|flo|reed|rocko|sandy|shelley/i.test(n)) s -= 14;
    if (v.localService === false) s += 1;
    return s;
  }
  const rankVoices = (vs) => (vs || []).slice().sort((a, b) => voiceScore(b) - voiceScore(a) || String(a.name).localeCompare(String(b.name)));
  return { plan, clean, display, chunks, voiceScore, rankVoices, speakToken };
})();
if (typeof module !== "undefined" && module.exports) module.exports = SPEECH;
