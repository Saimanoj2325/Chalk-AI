/* ================= v4.2 for Indian students: exam mode + lesson styles, narration language, Snap notes,
   memory across sessions + Revise, save / replay / print lessons, teach-it-back viva ================= */

/* ---------- A. exam mode + lesson style ---------- */
const EXAM_GUIDE = {
  "CBSE": "Follow the NCERT textbook for this class: its chapter order, NCERT notation and definitions, and the CBSE marking scheme (value points, labelled diagrams, units).",
  "State Board / Intermediate": "Follow the state board / Intermediate (BIE, Telugu Akademi style) textbook: its chapter order, notation and the long-answer / short-answer pattern of the public exam.",
  "JEE": "JEE Main / Advanced depth: NCERT concepts first, then problem-solving technique, standard results, shortcuts, and the traps that appear in JEE MCQs and numericals.",
  "NEET": "NEET depth: NCERT line by line (especially biology), exact NCERT terms, diagrams, assertion-reason style traps and quick recall facts.",
  "EAMCET": "EAMCET (AP / TS EAPCET): Intermediate syllabus, speed MCQ technique, standard formulas and quick elimination tricks.",
  "GATE": "GATE depth: standard engineering textbook rigour, derivations where they matter, numerical answer type practice, common conceptual traps.",
  "University / B.Tech": "University B.Tech exam (JNTU / OU / autonomous college style): unit-wise syllabus order, long answers with definitions, labelled diagrams, derivations, advantages and applications.",
  "Other": "Follow the learner's stated syllabus and its usual order and notation.",
};
const examState = () => Object.assign({ board: "", klass: "", chapter: "", style: "learn", marks: "5" }, store.get("exam", {}));
function lessonStyle() { return (state && state.running && state.style) || examState().style || "learn"; }
function examLabel() { const e = examState(); return [e.board, e.klass && (/^\d+$/.test(e.klass) ? "Class " + e.klass : e.klass), e.chapter].filter(Boolean).join(" · "); }
function examContext() {
  const e = examState(); if (!e.board && !e.chapter && !e.klass) return "";
  return `SYLLABUS: ${e.board || "the learner's syllabus"}${e.klass ? ", " + (/^\d+$/.test(e.klass) ? "Class " + e.klass : e.klass) : ""}${e.chapter ? `, chapter "${e.chapter}"` : ""}. ${EXAM_GUIDE[e.board] || EXAM_GUIDE.Other} Follow that syllabus' order, notation, depth and terminology exactly.\n`;
}
const MARKS_PLAN = {
  2: "2-mark answer: a crisp definition or statement + one key point (or the formula with symbols explained), about 40-60 words, one small diagram only if examiners expect it.",
  5: "5-mark answer: definition / principle, explanation in 3-5 numbered points, ONE neat labelled diagram examiners expect, the key formula or example, a one-line conclusion; about 150-200 words.",
  10: "10-mark answer: introduction, principle / definition, labelled diagram, derivation or working step by step, 4-6 key points, advantages / applications, conclusion; about 350-450 words, with headings.",
};
function styleOutline() {
  const st = lessonStyle(), e = examState();
  if (st === "exam") return `EXAM ANSWER MODE: teach the learner to WRITE the ${e.marks}-mark answer for this topic as a topper would. ${MARKS_PLAN[e.marks] || MARKS_PLAN[5]} Plan the sections as the parts of that answer (each section name = an answer heading).\n`;
  if (st === "revision") return `LAST-NIGHT REVISION MODE: about 15 minutes for the WHOLE chapter. Compress: every key definition, formula, diagram, mnemonic and the most-asked questions and traps. No long stories.\n`;
  return "";
}
function styleScene() {
  const st = lessonStyle(), e = examState(); let t = "";
  if (st === "exam") t = `EXAM ANSWER MODE (${e.marks} marks): the board shows the answer exactly as it should be written in the exam paper: answer headings as subheadings, numbered points, every examiner KEYWORD in *asterisks* and marked with a highlight as you say it, the labelled diagram examiners expect, and one callout {"type":"callout","tone":"tip","title":"Examiner tip","text":"what earns / loses marks"}. ${MARKS_PLAN[e.marks] || MARKS_PLAN[5]} Narration explains WHY each part earns marks.\n`;
  else if (st === "revision") t = `LAST-NIGHT REVISION MODE: brisk. Board-first: formulas, a key diagram, a mnemonic callout (tone tip, title "Mnemonic"), and a trap callout (tone misconception). One quick check at most.\n`;
  if (state.lesson && state.lesson.snapText) t += `From the learner's photo (follow it): ${state.lesson.snapText.slice(0, 1500)}\n`;
  return t;
}

/* ---------- B. narration language ---------- */
function langGuide() {
  const k = narrLang(); if (k === "en") return "";
  const L = LANGS[k], base = L.name.replace(/ \+.*/, "");
  const bi = cfg.bilingual ? ` Board labels may add the ${base} word in brackets after the English term, e.g. "Velocity (${k.startsWith("te") ? "వేగం" : k.startsWith("hi") ? "वेग" : k === "ta" ? "திசைவேகம்" : "ವೇಗ"})".` : "";
  if (L.mix) return `NARRATION LANGUAGE: ${base} + English mix, the way students in India actually talk in class (${k === "te-en" ? "Tenglish" : "Hinglish"}): ${base} sentence flow written in ${base} script, with every technical term, formula word and unit in English (Latin script). Example: "${k === "te-en" ? "ఇప్పుడు velocity అంటే ఏంటో చూద్దాం, ఇది speed కి direction add చేస్తే వస్తుంది." : "अब देखते हैं velocity क्या होती है, ये speed में direction जोड़ने से बनती है।"}" BOARD TEXT stays in English.${bi}\n`;
  return `NARRATION LANGUAGE: write every "say" in natural spoken ${base} (${base} script). Keep technical terms, formulas and units in English. BOARD TEXT stays in English technical terms.${bi}\n`;
}
const narrHasVoice = () => { const L = LANGS[narrLang()]; return L.tts === "en" || voicesFor(L.tts).length > 0; };

/* ---------- C. Snap notes: photo -> vision model ---------- */
async function compressImage(file, max = 1280, q = 0.85) {
  const url = URL.createObjectURL(file);
  try {
    const im = await loadImg(url, 15000); const s = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
    const cv = document.createElement("canvas"); cv.width = Math.round(im.naturalWidth * s); cv.height = Math.round(im.naturalHeight * s);
    const g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(im, 0, 0, cv.width, cv.height);
    return { url: cv.toDataURL("image/jpeg", q), w: cv.width, h: cv.height, name: file.name || "photo" };
  } finally { URL.revokeObjectURL(url); }
}
const SNAP_NOTE = `\nTHE LEARNER ATTACHED A PHOTO (handwritten notes, a textbook page or a question). Read it carefully first. If it is a question or problem, the lesson SOLVES it step by step (sections = the steps of the solution, with a worked solution and the reasoning). Otherwise re-teach its content in the same order, gently fixing anything wrong in the notes. Also return "snap_text": a faithful transcription of the photo (max 1500 characters).`;
function snapContent(text, snap) { return [{ type: "text", text: text + SNAP_NOTE }, { type: "image_url", image_url: { url: snap.url } }]; }
function clearSnap() { state.snap = null; $("snapChip").hidden = true; $("snapFile").value = ""; }
$("snapBtn").onclick = () => $("snapFile").click();
$("snapFile").onchange = async () => {
  const f = $("snapFile").files && $("snapFile").files[0]; if (!f) return;
  try {
    const r = await compressImage(f); state.snap = r;
    $("snapThumb").src = r.url; $("snapInfo").textContent = `Photo attached · ${r.w}×${r.h}`; $("snapChip").hidden = false;
    if (!$("topic").value.trim()) $("topic").value = "Explain my snapped notes";
    toast("Photo attached. Chalk will read it with your model (it needs a vision model).", "success");
  } catch (e) { toast("Couldn't read that photo. Try a JPG or PNG.", "error"); }
};
$("snapClear").onclick = clearSnap;

/* ---------- D. memory across sessions + Revise ---------- */
const DAY = 864e5;
const mem = () => Object.assign({ topics: {}, examDate: "" }, store.get("memory", {}));
const memSave = (m) => store.set("memory", m);
function memTopic(m, lesson) {
  const key = String(lesson.title || "").trim(); if (!key) return null; const now = Date.now();
  return (m.topics[key] = m.topics[key] || { title: key, exam: examLabel(), first: now, last: now, sections: {}, misconceptions: [], strengths: [], reviews: [1, 3, 7, 14].map((d) => now + d * DAY), teachBack: null });
}
function memorySection(lesson, part, mastery, bullets) {
  if (!lesson || lesson.demo) return; const m = mem(), t = memTopic(m, lesson); if (!t) return;
  t.sections[part.name] = { mastery, at: Date.now(), bullets: (bullets || []).slice(0, 4).map(String) }; t.last = Date.now();
  const L = state.learner || {}; for (const x of L.misconceptions || []) if (!t.misconceptions.includes(x)) t.misconceptions.push(x);
  t.misconceptions = t.misconceptions.slice(-8); t.strengths = (L.strengths || []).slice(-6);
  memSave(m); renderRevise();
}
function memoryNote(text) { if (!state.lesson || state.lesson.demo) return; const m = mem(), t = memTopic(m, state.lesson); if (!t) return; if (!t.misconceptions.includes(text)) t.misconceptions.push(text); t.misconceptions = t.misconceptions.slice(-8); memSave(m); }
function pastMistakes(title) {
  const m = mem(), out = [];
  for (const t of Object.values(m.topics)) { if (t.title !== title && qJaccard(t.title, title) < 0.3) continue; for (const x of t.misconceptions || []) if (!(state.learner?.misconceptions || []).includes(x)) out.push(x); }
  return out.slice(-4);
}
const topicMastery = (t) => { const v = Object.values(t.sections || {}); return v.length ? v.filter((s) => s.mastery === "mastered").length / v.length : 0; };
function dueTopics(now = Date.now()) {
  const m = mem(), exam = m.examDate ? new Date(m.examDate + "T09:00:00").getTime() : 0, soon = exam && exam > now && exam - now < 21 * DAY;
  return Object.values(m.topics).map((t) => { const due = (t.reviews || []).find((r) => r <= now); const next = (t.reviews || []).find((r) => r > now); const mast = topicMastery(t);
    const prio = (due ? 2 : 0) + (soon && mast < 1 ? 1.5 : 0) + (1 - mast) + Math.min(1, (t.misconceptions || []).length / 4);
    return { ...t, due: !!due, next, mast, prio, examSoon: soon }; })
    .filter((t) => t.due || (t.examSoon && t.mast < 1)).sort((a, b) => b.prio - a.prio);
}
function renderRevise() {
  const box = $("revise"); if (!box) return;
  const m = mem(), all = Object.values(m.topics), due = dueTopics();
  if (!all.length) { box.hidden = true; return; }
  box.hidden = false;
  const exam = m.examDate ? new Date(m.examDate + "T09:00:00") : null, days = exam ? Math.ceil((exam - Date.now()) / DAY) : null;
  const list = (due.length ? due : all.slice().sort((a, b) => topicMastery(a) - topicMastery(b))).slice(0, 6);
  box.innerHTML = `<div class="rv-head"><b>Revise</b><span>${due.length ? `${due.length} topic${due.length > 1 ? "s" : ""} due` : "nothing due today"}${days != null && days >= 0 ? ` · exam in ${days} day${days === 1 ? "" : "s"}` : ""}</span><label class="rv-date">Exam date <input type="date" id="examDate" value="${escapeHtml(m.examDate || "")}"/></label></div>
  <div class="rv-list">${list.map((t) => `<div class="rv-item ${t.due ? "due" : ""}"><div class="rv-t"><b>${escapeHtml(t.title)}</b><span>${escapeHtml(t.exam || "")}${t.exam ? " · " : ""}${Math.round(topicMastery(t) * 100)}% mastered${(t.misconceptions || []).length ? ` · ${(t.misconceptions || []).length} past slip${t.misconceptions.length > 1 ? "s" : ""}` : ""}</span><i class="rv-bar"><i style="width:${Math.round(topicMastery(t) * 100)}%"></i></i></div><button class="btn" data-rv="${escapeHtml(t.title)}">${t.due ? "Revise now" : "Review"}</button></div>`).join("")}</div>
  <div class="rv-map">${all.slice(0, 24).map((t) => `<span class="rv-dot" title="${escapeHtml(t.title)}" style="--m:${topicMastery(t)}">${escapeHtml(t.title.slice(0, 26))}</span>`).join("")}</div>`;
  box.querySelectorAll("[data-rv]").forEach((b) => (b.onclick = () => startRevision(b.dataset.rv)));
  const d = $("examDate"); if (d) d.onchange = () => { const mm = mem(); mm.examDate = d.value; memSave(mm); if ($("examDateSet")) $("examDateSet").value = d.value; renderRevise(); };
}
function startRevision(title) {
  const m = mem(), t = m.topics[title]; if (!t) return;
  state.reviseTopic = t; $("topic").value = title;
  setStyle("revision"); startClass();
}
function reviseFocus() {
  const t = state.reviseTopic; state.reviseTopic = null; if (!t) return "";
  const m = mem(), tt = m.topics[t.title]; if (tt) { tt.reviews = (tt.reviews || []).filter((r) => r > Date.now()); memSave(m); }
  const weak = Object.entries(t.sections || {}).filter(([, s]) => s.mastery !== "mastered").map(([n]) => n);
  return ` Spaced-repetition revision of a topic studied before.${weak.length ? " Weak sections: " + weak.join(", ") + "." : ""}${(t.misconceptions || []).length ? " Past mistakes to fix (mention them: 'last time you...'): " + t.misconceptions.slice(-4).join("; ") + "." : ""}`;
}
$("memExport").onclick = () => { download("chalk-memory.json", new Blob([JSON.stringify(mem(), null, 2)], { type: "application/json" })); toast("Learning memory exported.", "success"); };
$("memClear").onclick = () => { if (!confirm("Forget every topic, mastery and past mistake Chalk remembers in this browser?")) return; store.set("memory", { topics: {}, examDate: "" }); renderRevise(); toast("Memory cleared.", "success"); };
$("examDateSet").onchange = () => { const m = mem(); m.examDate = $("examDateSet").value; memSave(m); renderRevise(); };

/* ---------- E. save / replay / print ---------- */
function recordScene(i, level, raw) {
  try { const steps = Array.isArray(raw) ? raw : raw?.steps || raw?.scene?.steps || []; state.recorded = state.recorded || {}; state.recorded[i] = JSON.parse(JSON.stringify(steps, (k, v) => (k.startsWith("_") ? undefined : v))); } catch (e) { console.warn("record", e); }
}
const isOffline = () => !!(state.lesson && (state.lesson.demo || state.lesson.replay));
function lessonFileData() {
  const L = state.lesson; if (!L) return null;
  const scenes = L.demo ? Object.fromEntries(DEMOS[L.demo].sections.map((s, i) => [i, s.steps])) : L.replay ? L.replay.scenes : state.recorded || {};
  return { format: "chalk.lesson", version: 1, saved: new Date().toISOString(), title: L.title, style: state.style || "learn", lang: narrLang(), exam: examLabel(),
    lesson: { title: L.title, scope: L.scope, domain: L.domain, sections: L.parts.map((p) => ({ name: p.name, goal: p.goal, concepts: p.concepts, visual: p.visual, visual_kind: p.visual_kind, visual_reason: p.visual_reason, analogy: p.analogy, misconception: p.misconception })), diagnostic: [] }, scenes };
}
function saveLessonFile() {
  const d = lessonFileData(); if (!d) return toast("Play a lesson first.");
  const n = Object.keys(d.scenes).length; if (!n) return toast("Nothing recorded yet.");
  download((d.title || "lesson").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40) + ".chalk.json", new Blob([JSON.stringify(d)], { type: "application/json" }));
  toast(`Lesson saved (${n} section${n > 1 ? "s" : ""}). Open it any time with "Open lesson": it replays offline, no API calls.`, "success");
  return d;
}
async function importLessonFile(file) {
  let d; try { d = JSON.parse(await file.text()); } catch { return toast("That file isn't a Chalk lesson.", "error"); }
  if (!d || d.format !== "chalk.lesson" || !d.lesson || !d.scenes) return toast("That file isn't a Chalk lesson (.chalk.json).", "error");
  if (state.running) endClass();
  state.replayFile = d; $("topic").value = d.title || d.lesson.title || "Saved lesson";
  toast("Replaying a saved lesson — no API calls.", "info");
  startClass();
}
$("importBtn").onclick = () => $("importFile").click();
$("importFile").onchange = () => { const f = $("importFile").files && $("importFile").files[0]; if (f) importLessonFile(f); $("importFile").value = ""; };
const PRINT_CSS = `@page{size:A4;margin:14mm}body{font-family:Inter,system-ui,sans-serif;color:#1d2433;background:#fff}h1,h2,h3,.hand{font-family:Caveat,'Segoe Print',cursive}h1{font-size:44px;color:#6b46c1;margin:0}h2{font-size:30px;color:#2b6cb0;margin:22px 0 4px;break-after:avoid}h3{font-size:24px;margin:16px 0 4px;break-after:avoid}.boards img{max-width:100%;height:auto;max-height:420px;border:1px solid #e7e5df;border-radius:8px;break-inside:avoid}li{line-height:1.55}section{break-inside:avoid}.no-print{margin:10px 0}@media print{.no-print{display:none}body{margin:0}a{color:inherit;text-decoration:none}}`;
function notesPrintHTML(notes, title) {
  const by = {}; for (const n of notes) (by[n.topic] = by[n.topic] || []).push(n);
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title || "Chalk notes")}</title><link href="https://fonts.googleapis.com/css2?family=Caveat:wght@600&family=Inter:wght@400;600&display=swap" rel="stylesheet"><style>${PRINT_CSS}</style></head><body><div class="no-print"><button onclick="print()">Print / Save as PDF</button></div><h1>${escapeHtml(title || "Study notes")}</h1><div class="meta">${escapeHtml(examLabel())} · ${new Date().toLocaleDateString()}</div>` +
    Object.entries(by).map(([t, ns]) => `<h2>${escapeHtml(t)}</h2>` + ns.map((n) => `<section><h3>${escapeHtml(n.part)}</h3>${(n.boards || []).length ? `<div class="boards">${n.boards.map((b) => `<img src="${b}" alt="board">`).join("")}</div>` : ""}<ul>${(n.bullets || []).map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul></section>`).join("")).join("") + `</body></html>`;
}
function openPrintable(html, name) {
  let w = null; try { w = window.open("", "_blank"); } catch {}
  if (w && w.document) { w.document.open(); w.document.write(html); w.document.close(); setTimeout(() => { try { w.focus(); w.print(); } catch {} }, 700); }
  else download(name, new Blob([html], { type: "text/html" }));
  state.lastPrintable = html;
}
function printNotes() {
  const t = state.lesson?.title; const notes = store.get("notes", []).filter((n) => !t || n.topic === t);
  if (!notes.length) return toast("No notes for this lesson yet.");
  openPrintable(notesPrintHTML(notes, t + " — notes"), "chalk-notes.html");
}
// one-page cheat sheet from what was actually on the board: formulas, key points, mnemonics, traps
function cheatSheetData() {
  const scenes = lessonFileData()?.scenes || {}, f = [], key = [], tips = [], traps = [];
  for (const steps of Object.values(scenes)) for (const s of steps || []) for (const d of [].concat(s.draw || [])) {
    if (!d || typeof d !== "object") continue; const t = String(d.type || "");
    if (t === "formula" && d.text) f.push((d.label ? d.label + ": " : "") + d.text);
    if (t === "solution") (d.lines || []).slice(-1).forEach((l) => l && l.math && f.push(l.math));
    if (t === "recap" || t === "bullets") (d.items || []).forEach((x) => key.push(String(x)));
    if (t === "callout" && /misconception|warn/.test(d.tone || "")) traps.push(String(d.text || ""));
    else if (t === "callout" && /tip|definition|why/.test(d.tone || "")) tips.push((d.title ? d.title + ": " : "") + String(d.text || ""));
  }
  const clean = (a, n) => [...new Set(a.map((x) => x.replace(/\*/g, "").trim()).filter(Boolean))].slice(0, n);
  return { formulas: clean(f, 14), key: clean(key, 16), tips: clean(tips, 8), traps: clean(traps, 8) };
}
function cheatSheetHTML() {
  const d = cheatSheetData(), L = state.lesson || {}, sec = (h, a) => (a.length ? `<section><h3>${h}</h3><ul>${a.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul></section>` : "");
  return `<!doctype html><html><head><meta charset="utf-8"><title>Cheat sheet — ${escapeHtml(L.title || "")}</title><link href="https://fonts.googleapis.com/css2?family=Caveat:wght@600&family=Inter:wght@400;600&display=swap" rel="stylesheet"><style>${PRINT_CSS}body{font-size:12px}.cols{columns:2;column-gap:18px}section{break-inside:avoid;border:1.5px solid #d9d4c7;border-radius:10px;padding:4px 12px;margin:0 0 10px;background:#fffdf6}h3{font-size:22px;margin:4px 0}ul{margin:0;padding-left:16px}.f li{font-family:'Cambria Math',Georgia,serif;font-size:13px}</style></head><body><div class="no-print"><button onclick="print()">Print / Save as PDF</button></div><h1>${escapeHtml(L.title || "Cheat sheet")}</h1><div class="meta">${escapeHtml(examLabel() || "Last-night revision")} · one page</div><div class="cols"><div class="f">${sec("Formulas", d.formulas)}</div>${sec("Key points", d.key)}${sec("Mnemonics & tips", d.tips)}${sec("Traps to avoid", d.traps)}</div></body></html>`;
}
function printCheatSheet() { openPrintable(cheatSheetHTML(), "chalk-cheat-sheet.html"); }

/* ---------- F. teach it back: a viva with a rubric ---------- */
const VIVA_PROMPT = (part, answer, level, domain) => `Grade this like a fair, encouraging viva examiner. The learner was asked to teach "${part.name}" (goal: ${part.goal || part.name}; key ideas: ${(part.concepts || []).join(", ")}) back in their own words.
Level: ${LEVEL_INFO[level].name}. ${examContext()}
Their explanation: "${answer}"
Rubric, each 0-5: correctness (no wrong statements), completeness (covers the key ideas), clarity (clear order, right terms, an example).
Return ONLY JSON: {"scores":{"correctness":0,"completeness":0,"clarity":0},"feedback":"2-3 warm sentences: quote one thing they did well, then the most important fix","missing":["key ideas they left out"],"wrong":["anything incorrect, or empty"]}`;
function localViva(part, answer) {
  const a = String(answer).toLowerCase(), cs = (part.concepts || []).map(String); const hit = cs.filter((c) => c.toLowerCase().split(/\s+/).some((w) => w.length > 3 && a.includes(w)));
  const comp = cs.length ? Math.round((hit.length / cs.length) * 5) : 3, len = a.split(/\s+/).length;
  return { scores: { correctness: 3, completeness: comp, clarity: len > 25 ? 4 : len > 10 ? 3 : 2 }, feedback: hit.length ? `You covered ${hit.join(", ")}.` : "Try to use the key terms from the board.", missing: cs.filter((c) => !hit.includes(c)), wrong: [] };
}
async function teachBack(i) {
  const L = state.lesson; if (!L || !L.parts.length) return toast("Play a lesson first.");
  if (state.teaching) return; state.teaching = true;
  try {
    if (i == null) { const order = L.parts.map((_, k) => k).sort((a, b) => (state.mastery[a] === "mastered") - (state.mastery[b] === "mastered")); i = order[0]; }
    const part = L.parts[i]; $("doneCard").hidden = true; state.ended = false;
    SECTION = i; await newPage(false); spotlight && spotlight();
    await draw({ type: "heading", text: "Teach it back: " + part.name }, 800);
    await draw({ type: "callout", tone: "tip", title: "Viva", text: `Explain *${part.name}* to a classmate: the idea, why it works, one example.` }, 800);
    await speak(`Now you be the teacher. Explain ${part.name} to me as if I were your classmate: the idea, why it works, and one example. Type it or use the mic.`);
    const ans = await waitForAnswer("Teach it back in your own words… (Enter to send)");
    if (!ans) { showDone(); return; }
    await draw({ type: "point", text: "You: " + ans.slice(0, 140), color: "purple" }, 700);
    setStatus("Grading like a viva…", "busy");
    let r = null;
    if (canUseLLM() && !isOffline()) { try { r = await llmJSON([{ role: "system", content: TUTOR(state.level, domOf()) }, { role: "user", content: VIVA_PROMPT(part, ans, state.level, domOf()) }], { maxTokens: 600, continuation: false }); } catch (e) { if (e instanceof Abort) throw e; } }
    if (!r || !r.scores) r = localViva(part, ans);
    const sc = { correctness: clamp(+r.scores.correctness || 0, 0, 5), completeness: clamp(+r.scores.completeness || 0, 0, 5), clarity: clamp(+r.scores.clarity || 0, 0, 5) };
    const avg = (sc.correctness + sc.completeness + sc.clarity) / 3, stars = (n) => "●".repeat(n) + "○".repeat(5 - n);
    const missing = [].concat(r.missing || []).map(String).filter(Boolean), wrong = [].concat(r.wrong || []).map(String).filter(Boolean);
    await draw({ type: "table", title: "Viva rubric", columns: ["Criterion", "Score", "Note"], rows: [["Correctness", stars(sc.correctness) + " " + sc.correctness + "/5", wrong[0] || "no errors"], ["Completeness", stars(sc.completeness) + " " + sc.completeness + "/5", missing.length ? "missing: " + missing.slice(0, 2).join(", ") : "all key ideas"], ["Clarity", stars(sc.clarity) + " " + sc.clarity + "/5", sc.clarity >= 4 ? "clear and ordered" : "add order + an example"]] }, 1400);
    if (r.feedback) await draw({ type: "callout", tone: avg >= 4 ? "example" : "tip", title: avg >= 4 ? "Viva: passed" : "Viva: almost", text: String(r.feedback).slice(0, 220) }, 900);
    const passed = avg >= 4 && sc.correctness >= 4;
    if (passed) state.mastery[i] = "mastered"; else { state.mastery[i] = state.mastery[i] === "mastered" ? "mastered" : "learning"; missing.forEach((x) => learnerNote("misconception", "teach-back missed: " + x)); }
    state.teachBack = { section: i, scores: sc, avg, passed };
    try { const m = mem(), t = memTopic(m, L); if (t) { t.sections[part.name] = { ...(t.sections[part.name] || {}), mastery: state.mastery[i], at: Date.now(), teachBack: sc }; t.teachBack = { at: Date.now(), section: part.name, scores: sc }; memSave(m); renderRevise(); } } catch {}
    renderRoadmap();
    await speak((r.feedback || "") + (passed ? " That's a pass. I've marked it mastered on your map." : " Close. I've noted what to add, and I'll bring it back in your revision."));
    showDone();
  } finally { state.teaching = false; setStatus(state.phase === "done" ? "Lesson complete" : "", "done"); }
}
$("handBtn").addEventListener("dblclick", () => { if (!state.running && state.lesson) teachBack(); });

/* ---------- start-screen wiring ---------- */
function setStyle(v) { const e = examState(); e.style = v; store.set("exam", e); renderExamBar(); }
function renderExamBar() {
  const e = examState();
  $("styleSeg").querySelectorAll("button").forEach((b) => { b.classList.toggle("on", b.dataset.v === e.style); b.setAttribute("aria-checked", b.dataset.v === e.style); });
  $("examMarks").hidden = e.style !== "exam"; $("examMarks").value = e.marks || "5";
  $("examBoard").value = e.board || ""; $("examClass").value = e.klass || ""; $("examChapter").value = e.chapter || ""; $("langSel").value = narrLang();
}
$("styleSeg").querySelectorAll("button").forEach((b) => (b.onclick = () => setStyle(b.dataset.v)));
for (const [id, k] of [["examBoard", "board"], ["examClass", "klass"], ["examChapter", "chapter"], ["examMarks", "marks"]]) $(id).addEventListener("change", () => { const e = examState(); e[k] = $(id).value.trim(); store.set("exam", e); renderExamBar(); });
$("langSel").onchange = () => { cfg.lang = $("langSel").value; store.set("cfg", cfg); if ($("lang")) $("lang").value = cfg.lang; pickVoice.warned = false; if (!narrHasVoice()) toast(`No ${LANGS[cfg.lang].name.replace(/ \+.*/, "")} voice is installed in this browser. Chalk will show ${LANGS[cfg.lang].name} captions; add a voice in your system's speech settings (Android: Google Text-to-speech, Windows: Settings › Time & language › Speech).`, "info"); };
$("rate").addEventListener("input", () => ($("rateVal").textContent = (+$("rate").value).toFixed(2).replace(/0$/, "") + "×"));
$("voiceTest").onclick = () => { readSettings(); const sample = narrLang() === "en" ? "Hi! I'm Chalk. Velocity → speed with direction, so v = u + at, in m/s²." : langGuide() && narrLang().startsWith("te") ? "నమస్తే! ఇప్పుడు velocity అంటే ఏంటో చూద్దాం: v = u + at." : narrLang().startsWith("hi") ? "नमस्ते! अब velocity समझते हैं: v = u + at." : "Hello! v = u + at."; const was = state.ended; state.ended = false; speak(sample).finally(() => (state.ended = was)); };
renderExamBar(); renderRevise();
if ($("examDateSet")) $("examDateSet").value = mem().examDate || "";
