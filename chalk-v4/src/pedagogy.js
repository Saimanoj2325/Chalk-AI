/* ================= v4.1 pedagogy: question ledger + dedupe, learner model, visual engine ================= */
// ---------- question ledger: every question asked in this lesson (placement, mcq, your turn, checkpoints) ----------
const Q_STOP = new Set("a an the of to in on for and or is are was were be been it its this that these those what which why how when who does do did can could would should will your you we our their there here with from by at as into than then so if not no yes about".split(" "));
const qTokens = (q) => new Set(String(q || "").toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((w) => w.length > 1 && !Q_STOP.has(w)).map((w) => w.replace(/(ing|ed|es|s)$/, "")));
function qJaccard(a, b) { const A = qTokens(a), B = qTokens(b); if (!A.size || !B.size) return 0; let n = 0; for (const x of A) if (B.has(x)) n++; return n / (A.size + B.size - n); }
function isRepeatQ(q) { const L = (state.asked || []); return L.some((x) => qJaccard(x.q, q) > 0.6 || String(x.q).trim().toLowerCase() === String(q).trim().toLowerCase()); }
function recordQ(q, kind) { if (!q) return; state.asked = state.asked || []; if (!state.asked.some((x) => x.q === q)) state.asked.push({ q: String(q), kind, section: state.part }); }
const LEDGER = () => { const L = (state.asked || []).slice(-24); return L.length ? `QUESTIONS ALREADY ASKED in this lesson. Never repeat or paraphrase any of these; ask something genuinely new:\n${L.map((x, i) => `${i + 1}. ${x.q}`).join("\n")}\n` : ""; };
// ---------- learner model: strengths, misconceptions, the last thing they said ----------
function learnerNote(kind, text) {
  const L = (state.learner = state.learner || { strengths: [], misconceptions: [], last: "" });
  const arr = kind === "strength" ? L.strengths : L.misconceptions; const t = String(text || "").slice(0, 140);
  if (t && !arr.includes(t)) { arr.push(t); if (arr.length > 6) arr.shift(); }
  if (kind === "misconception" && typeof memoryNote === "function") memoryNote(t);
}
const LEARNER = () => {
  const L = state.learner || {}; const past = typeof pastMistakes === "function" ? pastMistakes(state.lesson?.title || "") : [];
  const parts = [];
  if ((L.strengths || []).length) parts.push("Strengths so far: " + L.strengths.join("; "));
  if ((L.misconceptions || []).length) parts.push("Misconceptions / mistakes this lesson: " + L.misconceptions.join("; "));
  if (L.last) parts.push(`Their last own-words answer: "${L.last}"`);
  if (past.length) parts.push("Mistakes from earlier sessions (refer back to them kindly, e.g. 'last time you mixed up...'): " + past.join("; "));
  return parts.length ? "LEARNER MODEL (build on it: target the misconceptions, reuse their words, skip what they clearly know):\n" + parts.join("\n") + "\n" : "";
};
const QUESTION_CRAFT = `QUESTIONS like a human tutor: fewer but better. At most ONE check inside a section (either one mcq OR one "your turn" ask), never a quiz after every step. Vary the type across the lesson: predict ("what happens if..."), explain-to-a-friend, spot-the-error (show a wrong claim or working and ask what is wrong), apply to a new case, compare two things, estimate a number. Build on the learner's previous answer and mistakes. Every mcq has a "hint" that nudges without giving the answer away, and a "why" that names the reason. Distractors are real misconceptions, not silly options.`;
// at most one check per section: keep the first ask or mcq, drop the rest (live lessons only)
function limitChecks(steps) {
  let seen = false;
  return steps.filter((s) => {
    const has = s.ask || s.draw.some((d) => d.type === "mcq");
    if (!has) return true;
    if (!seen) { seen = true; if (s.ask) s.draw = s.draw.filter((d) => d.type !== "mcq"); return true; }
    s.ask = null; s.draw = s.draw.filter((d) => d.type !== "mcq");
    return s.draw.length > 0 || (s.say || "").split(/\s+/).length > 8; // drop "Quick check." stubs
  });
}
const NEWQ_PROMPT = (kind, part, level, domain, avoid) => `Write ONE fresh ${kind === "open" ? "open 'your turn' question the learner answers in their own words" : "multiple-choice check question"} for the section "${part.name}" (goal: ${part.goal || part.name}).
Level: ${levelGuide(level, domain)}
${LEDGER()}${LEARNER()}It must NOT be similar to: "${avoid}". ${QUESTION_CRAFT}
Return ONLY JSON: ${kind === "open" ? `{"q":"...","key_points":["2-3 points a good answer has"],"answer":"model answer"}` : `{"q":"...","options":["..","..",".."],"answer":0,"why":"one sentence","hint":"a nudge"}`}`;
// before a question is shown: a repeat is regenerated once, else dropped (returns the item to show or null)
async function dedupeQuestion(kind, q, part) {
  if (!isRepeatQ(q.q)) return q;
  console.info("[questions] repeat caught:", q.q);
  if (state.lesson?.demo || !canUseLLM()) return null;
  try {
    const r = await llmJSON([{ role: "system", content: TUTOR(state.level, domOf()) }, { role: "user", content: NEWQ_PROMPT(kind, part, state.level, domOf(), q.q) }], { maxTokens: 600, continuation: false });
    const it = kind === "open" ? (r && r.q ? { ...q, ...r, q: String(r.q) } : null) : normItem({ ...r, type: "mcq", tag: q.tag });
    if (it && (kind === "open" || it.type === "mcq") && !isRepeatQ(it.q)) return it;
  } catch (e) { if (e instanceof Abort) throw e; }
  return null;
}

// ---------- visual engine: the planner picks the best visual per concept, with a logged reason ----------
const VISUAL_ENGINE = {
  flowchart: "process, algorithm, decision, cause-and-effect sequence (also chain for a short path, cycle for a loop)",
  "3d": "anything with spatial structure: geometry, orbits, moon phases, molecules, atoms/orbitals, crystals, cells, gears, waves, fields, light through a prism, layered systems. Presets: moon_phases, atom_orbitals, molecule, cell, gears, wave, magnetic_field, surface, solar_system, prism, network_layers, dna_helix, crystal, vector_field",
  table: "comparison of 2+ things across features (compare for a simple before/after or A vs B)",
  plot: "a quantity changing with another or over time (bars for categories, numberline for ranges)",
  image: "what a real object, organism, apparatus, place or artwork LOOKS like (Wikimedia diagram first)",
  solution: "maths or a numerical problem: worked steps aligned at =",
  figure: "labelled anatomy or a device's parts drawn by hand",
  tree: "hierarchy or classification", network: "neural networks and layered computation", timeline: "events in history or stages in time", diagram: "a free labelled sketch when nothing else fits",
};
const VISUAL_MENU = () => `VISUAL ENGINE (pick the single best main visual per section from this menu, by these rules):\n${Object.entries(VISUAL_ENGINE).map(([k, v]) => `- ${k}: ${v}`).join("\n")}\nRules: process -> flowchart/chain; spatial, structural, geometric, orbital or molecular -> 3d (always, when 3d is allowed); comparison -> table/compare; quantity over time -> plot/numberline; real object appearance -> image; maths -> solution. Give "visual_kind" (one menu key) and a short "visual_reason" (internal, never spoken or shown).`;
const VISUAL_RULES = [
  ["3d", /\b(phases?|moon|orbit|orbital|planet|solar|eclipse|season|molecul|atom|electron shell|crystal|lattice|dna|helix|geometr|polyhedr|solid|cube|sphere|cone|prism|refract|disper|lens|magnet|field line|gear|wave|vsepr|bond angle|tetrahed|3d|three.dimensional|vector|cell structure|organelle|layer(ed)? (network|model)|osi)\w*/i, "spatial structure"],
  ["solution", /\b(solve|equation|deriv|proof|calculat|formula|quadratic|integral|numerical|worked)\w*/i, "maths: worked steps"],
  ["flowchart", /\b(process|steps?|algorithm|pathway|sequence|stages?|cycle|how .* works|procedure|mechanism)\b/i, "process"],
  ["table", /\b(vs\.?|versus|compar|difference|types of|classif)\w*/i, "comparison"],
  ["plot", /\b(over time|rate|growth|graph|relationship|proportional|velocity|speed|decay|trend|distribution)\b/i, "quantity changing"],
  ["image", /\b(looks? like|appearance|apparatus|organism|species|landform|painting|architecture|specimen)\b/i, "real object appearance"],
];
function inferVisual(text) { for (const [k, re, why] of VISUAL_RULES) if (re.test(text)) return { kind: k, why }; return null; }
function validateVisual(part, topic, domain = "") {
  const raw = String(part.visual_kind || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  let kind = raw === "3d" || raw === "threed" ? "3d" : Object.keys(VISUAL_ENGINE).find((k) => k === raw) || Object.keys(VISUAL_ENGINE).find((k) => String(part.visual || "").toLowerCase().startsWith(k)) || (/\b3d\b/i.test(part.visual || "") ? "3d" : "");
  let reason = String(part.visual_reason || "").trim(), src = "model";
  const text = [topic, part.name, part.goal, part.visual, ...(part.concepts || [])].join(" ");
  const rule = inferVisual(text);
  if (!kind) { kind = rule ? rule.kind : "diagram"; reason = "inferred: " + (rule ? rule.why : "no rule matched"); src = "inferred"; }
  else if (rule && rule.kind === "3d" && kind !== "3d" && kind !== "image" && cfg.use3d !== false && !/bio|med/i.test(domain)) { reason = `rule: spatial structure -> 3d (model chose ${kind}${reason ? ": " + reason : ""})`; kind = "3d"; src = "rule"; }
  if (!reason) { reason = "model gave no reason; " + (rule ? "rule agrees: " + rule.why : "kept"); src = "model-noreason"; }
  part.visual_kind = kind; part.visual_reason = reason.slice(0, 160);
  (state.visualLog = state.visualLog || []).push({ section: part.name, kind, reason: part.visual_reason, src });
  console.info("[visual]", part.name, "->", kind, "|", part.visual_reason);
  return part;
}
