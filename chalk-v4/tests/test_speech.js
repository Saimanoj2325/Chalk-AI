// Unit test for the speech sanitiser (src/speech.js). Run: node tests/test_speech.js
const S = require("../src/speech.js");
const CASES = [
  ["Nasal cavity → Pharynx → Larynx", "Nasal cavity leads to Pharynx then Larynx"],
  ["Text -> tokens -> IDs", "Text leads to tokens then IDs"],
  ["Warm air => rises.", "Warm air leads to rises."],
  ["2 + 3 → 5", "2 plus 3 gives 5"],
  ["Volume ↑, pressure ↓", "Volume goes up, pressure goes down"],
  ["**Key idea:** the *alveoli* are `tiny` # sacs 🫁 ✨", "Key idea: the alveoli are tiny sacs"],
  ["- first point", "first point"],
  ["• Bullet with [brackets] and (parens)", "Bullet with brackets and parens"],
  ["x² + y² = r²", "x squared plus y squared equals r squared"],
  ["v² = u² + 2as", "v squared equals u squared plus 2as"],
  ["a^n grows fast", "a to the power n grows fast"],
  ["e^(x+1)", "e to the power x plus 1"],
  ["√x and sqrt", "the square root of x and sqrt"],
  ["√(a + b)", "the square root of a plus b"],
  ["x ≤ 3 and y ≥ 2", "x is less than or equal to 3 and y is greater than or equal to 2"],
  ["a ≠ b, c ≈ 3.14", "a is not equal to b, c is approximately 3.14"],
  ["6 × 7 ÷ 2 ± 1", "6 times 7 divided by 2 plus or minus 1"],
  ["a/b of it", "a over b of it"],
  ["1/2 the time", "one half the time"],
  ["½ at²", "one half a t squared"],
  ["Greek: α, β, θ, λ and π", "Greek: alpha, beta, theta, lambda and pi"],
  ["a = Δv/Δt", "a equals change in v over change in t"],
  ["It accelerates at 3 m/s² for 4 s.", "It accelerates at 3 metres per second squared for 4 seconds."],
  ["A car at 60 km/h", "A car at 60 kilometres per hour"],
  ["It moves at 12m/s.", "It moves at 12 metres per second."],
  ["about 70 m² of surface", "about 70 square metres of surface"],
  ["Water boils at 100 °C", "Water boils at 100 degrees Celsius"],
  ["A 9 V battery and a 3 Ω resistor", "A 9 volts battery and a 3 ohms resistor"],
  ["Fruits, e.g. apples, i.e. sweet ones, cats vs dogs etc.", "Fruits, for example apples, that is sweet ones, cats versus dogs et cetera."],
  ["CO₂ and H₂O", "C O 2 and H 2 O"],
  ["x₁ + x₂", "x 1 plus x 2"],
  ["(x − 2)(x − 3) = 0", "x minus 2 times x minus 3 equals 0"],
  ["v = u + at", "v equals u plus a t"],
  ["P ∝ 1 / V", "P is proportional to 1 over V"],
  ["input/output", "input or output"],
  ["A well-known 3–5 day trip", "A well-known 3 to 5 day trip"],
  ["50% of 200", "50 percent of 200"],
  ["Wait... really?", "Wait, really?"],
  ["QKᵀ / √d_k", "QK transpose over the square root of d k"],
  // Indian languages: script kept, symbols spoken, English terms untouched
  ["ఇప్పుడు velocity → speed + direction.", "ఇప్పుడు velocity leads to speed plus direction."],
  ["వేగం v = u + at అవుతుంది", "వేగం v equals u plus a t అవుతుంది"],
  ["अब देखो: F = ma, यानी 10 m/s² ।", "अब देखो: F equals m a, यानी 10 metres per second squared।"],
  ["தமிழ் **முக்கியம்** 😀", "தமிழ் முக்கியம்"],
  ["ಕನ್ನಡ x² ಆಗುತ್ತದೆ", "ಕನ್ನಡ x squared ಆಗುತ್ತದೆ"],
];
let fail = 0;
for (const [inp, want] of CASES) {
  const got = S.clean(inp);
  const ok = got === want;
  if (!ok) fail++;
  console.log((ok ? "ok   " : "FAIL ") + JSON.stringify(inp) + " -> " + JSON.stringify(got) + (ok ? "" : "   (want " + JSON.stringify(want) + ")"));
}
// no symbol may survive in spoken output
const SYMS = /[→←↔⇒=+×÷^²³√≤≥≈≠∝*_`#•αβθλπΔ<>{}\[\]]/;
const nasty = "## Step 1 → **v = u + at**, so v² = 2·a·s ≈ 9.8 m/s² × t ≥ 0 [see fig.] {ok} <done> 😀 α β θ";
const cleaned = S.clean(nasty);
if (SYMS.test(cleaned)) { fail++; console.log("FAIL symbols left in: " + cleaned); } else console.log("ok   no symbols left: " + cleaned);
// index map: every spoken word points back to a caption word, in order
const p = S.plan("The trachea → bronchi → bronchioles, at 3 m/s².");
const mono = p.spoken.every((x, k) => k === 0 || x.i >= p.spoken[k - 1].i) && p.spoken.every((x) => x.i >= 0 && x.i < p.words.length);
if (!mono) { fail++; console.log("FAIL word map not monotonic", p.spoken); } else console.log("ok   word map: " + p.spoken.map((x) => x.w + "→" + x.i).join(" "));
// chunks: long narration is split under 180 chars at sentence or comma boundaries, losing nothing
const long = Array.from({ length: 12 }, (_, k) => `Sentence number ${k + 1} explains one more idea about the water cycle, and why it matters.`).join(" ");
const sp = S.plan(long).spoken, ch = S.chunks(sp);
const okCh = ch.every((c) => c.text.length <= 180) && ch.reduce((a, c) => a + c.n, 0) === sp.length && ch.length >= 6;
if (!okCh) { fail++; console.log("FAIL chunks", ch.map((c) => c.text.length)); } else console.log("ok   chunks: " + ch.length + " chunks, max " + Math.max(...ch.map((c) => c.text.length)) + " chars");
// danda ends a sentence for chunking (Hindi)
const hiLong = Array.from({ length: 10 }, (_, k) => `यह वाक्य संख्या ${k + 1} है और यह velocity के बारे में थोड़ा और समझाता है।`).join(" ");
const hch = S.chunks(S.plan(hiLong).spoken);
if (!(hch.length >= 4 && hch.every((c) => c.text.length <= 180 && /।$/.test(c.text)))) { fail++; console.log("FAIL danda chunks", hch.map((c) => c.text.slice(-6))); } else console.log("ok   Hindi chunks split at danda: " + hch.length);
// voices: natural / neural first, novelty voices last, non-English excluded from the top
const vs = [{ name: "Albert", lang: "en-US" }, { name: "Microsoft David - English (United States)", lang: "en-US" }, { name: "Google US English", lang: "en-US" }, { name: "Microsoft Aria Online (Natural) - English (United States)", lang: "en-US" }, { name: "Google Deutsch", lang: "de-DE" }];
const top = S.rankVoices(vs).map((v) => v.name);
const okV = top[0].includes("Aria Online (Natural)") && top[1] === "Google US English" && top.at(-1) === "Google Deutsch" && top.indexOf("Albert") > 1;
if (!okV) { fail++; console.log("FAIL voice ranking", top); } else console.log("ok   voice ranking: " + top.join(" > "));
console.log(fail ? `SPEECH TEST: ${fail} FAILED` : `SPEECH TEST: all ${CASES.length + 5} passed`);
process.exit(fail ? 1 : 0);
