/* ================= basics ================= */
"use strict";
const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const escapeHtml = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem("chalk." + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("chalk." + k, JSON.stringify(v)); return true; } catch { return false; } },
};

/* ================= whiteboard engine =================
   viewBox 1000x620. Diagrams live in the left region (x 40..640, ~290 tall);
   the right column (x 690..960) holds margin labels that point at the diagram.
   Models never give coordinates: everything is laid out here. */
const svg = $("board");
const NS = "http://www.w3.org/2000/svg";
let W = 1000, H = 620, BOTTOM = H - 10;
let NARROW = false; // portrait board on phones: margin labels stack under the diagram instead of a right column
const REG = { x: 40, w: 600, h: 290 };
const COL = { x: 690, w: 270 };
const FONT = "Caveat, 'Segoe Print', 'Bradley Hand', 'Comic Sans MS', cursive";
const C = { ink: "#1d2433", blue: "#2b6cb0", green: "#2f855a", orange: "#e4572e", amber: "#b7791f", purple: "#6b46c1", grey: "#8a919e", edge: "#a9b1bd", paper: "#fbfaf6" };
const PAL = [C.blue, C.green, C.orange, C.purple, C.amber];
const TINT = { [C.blue]: "#dce8f6", [C.green]: "#d8efe0", [C.orange]: "#fde2d8", [C.purple]: "#e8dffa", [C.amber]: "#f6eacc", [C.ink]: "#e5e7eb", [C.grey]: "#eceef1" };
const NAMED = { blue: C.blue, green: C.green, red: C.orange, orange: C.orange, purple: C.purple, yellow: C.amber, gold: C.amber, amber: C.amber, black: C.ink, grey: C.grey, gray: C.grey };
const GENERIC = new Set(["layer", "layers", "the", "a", "an", "of", "and", "to", "is", "in", "on", "for", "with", "part", "this", "that", "it", "its", "are", "be", "by", "from", "each", "all", "one", "two", "here", "these", "where"]);

let rc = null, page = null, measureEl = null, boardText = [], lastHeading = "";
let onPageFlip = null; // called with a snapshot of a page just before it fades away
function addObs(x, y, w, h) { if (page) page.obs.push({ x, y, w, h }); }

function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
  (parent || page.g).appendChild(e);
  return e;
}
function initBoard() {
  // v4: the board is an infinite canvas of columns. Each column is a "page" W wide and H tall in its own
  // local coordinates (translated into the world), so every renderer lays out exactly as before.
  NARROW = true; MOBILE = window.matchMedia("(max-width: 720px)").matches;
  W = 600; H = 880; BOTTOM = H - 10; REG.w = W - 80; REG.h = 300;
  svg.innerHTML = ""; PAGES.length = 0; ALL_MARKS.length = 0;
  const st = document.createElementNS(NS, "style");
  st.textContent = `text{font-family:${FONT}} text.ui{font-family:Inter,system-ui,sans-serif}`;
  svg.appendChild(st);
  measureEl = document.createElementNS(NS, "text");
  measureEl.setAttribute("x", -9999); measureEl.setAttribute("y", -9999); measureEl.setAttribute("visibility", "hidden");
  svg.appendChild(measureEl);
  rc = rough.svg(svg);
  camInit();
  penInit();
  page = freshPage();
  boardText = []; lastHeading = "";
}
let MOBILE = false;
const PAGES = [], ALL_MARKS = [];
let SECTION = 0; // which lesson section new columns belong to (spotlight dims the others)
function freshPage(opts = {}) {
  const g = document.createElementNS(NS, "g");
  g.setAttribute("class", "page");
  const o = nextOrigin(opts);
  g.setAttribute("transform", `translate(${o.x} ${o.y})`);
  g.dataset.section = opts.section ?? SECTION;
  (svg.querySelector(".world") || svg).appendChild(g);
  penFront();
  const p = { g, ox: o.x, oy: o.y, section: opts.section ?? SECTION, kind: opts.kind || "lesson", idx: PAGES.length, y: 26, rightY: 26, fixedY: 26, diagram: null, nets: [], labels: [], obs: [], used: false, targets: [], marks: [] };
  PAGES.push(p); if (typeof spotlight === "function") spotlight();
  return p;
}

/* ---------- live pencil ----------
   One pencil sits above the board and is always the thing drawing: it follows each stroke as its dash
   animates (getPointAtLength), travels along the baseline while text is written, glides between items,
   and rests at the side when idle. Coordinates are viewBox units; the tip is the pencil's origin. */
const REDUCED = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
const PEN = { g: null, x: 0, y: 0, ang: -52, op: 0, job: null, idleAt: 0, raf: 0, hidden: () => false, tf: "", ops: "" };
const smooth = (t) => t * t * (3 - 2 * t);
const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
function penScale() { return NARROW ? 1.3 : 1; }
function penRest() { const v = camView(); return { x: v.x + v.w - 40 / CAM.z, y: v.y + v.h - 30 / CAM.z }; }
function penHiddenWhen(fn) { PEN.hidden = fn; }
function penInit() {
  const g = document.createElementNS(NS, "g");
  g.setAttribute("class", "pencil"); g.setAttribute("pointer-events", "none"); g.setAttribute("aria-hidden", "true");
  g.innerHTML = `<defs><filter id="penShadow" x="-60%" y="-120%" width="220%" height="340%"><feDropShadow dx="3" dy="6" stdDeviation="3.2" flood-color="#1d2433" flood-opacity=".30"/></filter>
<linearGradient id="penBody" x1="0" y1="-5.2" x2="0" y2="5.2" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffdf80"/><stop offset=".42" stop-color="#f7c544"/><stop offset="1" stop-color="#d2901a"/></linearGradient>
<linearGradient id="penMetal" x1="0" y1="-5.4" x2="0" y2="5.4" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#e9ecf1"/><stop offset=".5" stop-color="#b9bfc9"/><stop offset="1" stop-color="#8c939e"/></linearGradient></defs>
<g filter="url(#penShadow)">
<path d="M0.6,0 L17,-5.2 L17,5.2 Z" fill="#f1d2a1" stroke="#c79a5f" stroke-width=".6" stroke-linejoin="round"/>
<path d="M0,0 L6.2,-1.95 L6.2,1.95 Z" fill="#2a2f3a"/>
<path d="M17,-5.2 h40 v10.4 h-40 q1.8,-1.73 0,-3.47 q1.8,-1.73 0,-3.47 q1.8,-1.73 0,-3.46 Z" fill="url(#penBody)" stroke="#b9801a" stroke-width=".5"/>
<path d="M19,-1.75 H57 M19,1.75 H57" stroke="#c8891c" stroke-width=".7" opacity=".55"/>
<rect x="57" y="-5.5" width="7.5" height="11" rx="1" fill="url(#penMetal)"/>
<path d="M59.4,-5.5 v11 M62,-5.5 v11" stroke="#848b96" stroke-width=".7"/>
<rect x="64.2" y="-5.2" width="8.4" height="10.4" rx="2.6" fill="#ee8b9c" stroke="#cf6b7e" stroke-width=".5"/>
</g>`;
  svg.appendChild(g);
  PEN.g = g; PEN.job = null; PEN.tf = PEN.ops = "";
  const r = penRest(); PEN.x = r.x; PEN.y = r.y; PEN.op = 0; PEN.idleAt = 0;
  g.setAttribute("opacity", 0);
  if (!PEN.raf) PEN.raf = requestAnimationFrame(penTick);
}
function penFront() { if (PEN.g && PEN.g.parentNode === svg && svg.lastChild !== PEN.g) svg.appendChild(PEN.g); }
function penTick(now) {
  PEN.raf = requestAnimationFrame(penTick);
  if (!PEN.g || !PEN.g.isConnected) return;
  const reduced = REDUCED(), j = PEN.job, px = PEN.x;
  let targetOp;
  if (j) {
    const e = now - j.t0; let p;
    if (e < j.glide) { const k = easeIO(e / j.glide); p = { x: j.fx + (j.start.x - j.fx) * k, y: j.fy + (j.start.y - j.fy) * k }; }
    else {
      const u = j.dur > 0 ? clamp((e - j.glide) / j.dur, 0, 1) : 1;
      try { p = j.fn(u); } catch { p = null; }
      if (u >= 1) { PEN.job = null; PEN.idleAt = now + (j.hold ?? 450); }
    }
    if (p && isFinite(p.x) && isFinite(p.y)) { PEN.x = p.x; PEN.y = p.y; }
    targetOp = 1;
  } else if (now > PEN.idleAt) {
    const r = penRest(), k = reduced ? 1 : 0.07;
    PEN.x += (r.x - PEN.x) * k; PEN.y += (r.y - PEN.y) * k;
    targetOp = PEN.hidden() ? 0 : 0.5;
  } else targetOp = PEN.hidden() ? 0 : 1;
  PEN.op += (targetOp - PEN.op) * (reduced ? 1 : 0.14);
  // lean a little with the direction of travel, like a hand
  const lean = clamp((PEN.x - px) * 0.9, -9, 9);
  PEN.ang += (-52 + lean - PEN.ang) * (reduced ? 1 : 0.12);
  const tf = `translate(${PEN.x.toFixed(1)} ${PEN.y.toFixed(1)}) rotate(${PEN.ang.toFixed(1)}) scale(${penScale()})`;
  if (tf !== PEN.tf) { PEN.g.setAttribute("transform", tf); PEN.tf = tf; }
  const ops = PEN.op < 0.01 ? "0" : PEN.op.toFixed(2);
  if (ops !== PEN.ops) { PEN.g.setAttribute("opacity", ops); PEN.ops = ops; }
}
// Hand the pencil a path to follow: fn(u) gives the tip position for u in 0..1 over dur ms.
// Returns the glide time (ms) the caller should wait before its ink starts.
function penRun(fn0, dur, opts = {}) {
  if (!PEN.g || !PEN.g.isConnected) return 0;
  const off = opts.off || (page ? { x: page.ox, y: page.oy } : { x: 0, y: 0 });
  const fn = (u) => { const p = fn0(u); return p && { x: p.x + off.x, y: p.y + off.y }; };
  if (typeof camNote === "function") { try { const s0 = fn(0); if (s0) camNote(s0.x, s0.y); } catch {} }
  const now = performance.now();
  if (PEN.job && now - PEN.job.t0 < 3 && !opts.force) return PEN.job.glide; // a batch started this frame: pen takes the first
  let s; try { s = fn(0); } catch { return 0; }
  if (!s || !isFinite(s.x) || !isFinite(s.y)) return 0;
  const d = Math.hypot(s.x - PEN.x, s.y - PEN.y);
  if (PEN.op < 0.08) { PEN.x = s.x; PEN.y = s.y; } // appearing: start right there
  const glide = REDUCED() || PEN.op < 0.08 || d < 4 ? 0 : clamp(70 + d * 0.32, 90, 300);
  PEN.job = { fn, dur: Math.max(0, dur), glide, t0: now, fx: PEN.x, fy: PEN.y, start: s, hold: opts.hold };
  return glide;
}
function strokeFollower(paths, parallel) {
  let segs = paths.map((p) => { let len = 0; try { len = p.getTotalLength(); } catch {} return { p, len }; });
  if (parallel) { segs = segs.filter((s) => s.len > 1); if (segs.length > 8) { const k = Math.ceil(segs.length / 8); segs = segs.filter((_, i) => i % k === 0); } }
  if (!segs.some((s) => s.len > 0.5)) return null;
  const n = segs.length; let last = null;
  return (u) => {
    const f = Math.min(n - 1e-6, Math.max(0, u) * n), i = Math.floor(f), s = segs[i];
    if (!s.len) return last || segs.find((q) => q.len).p.getPointAtLength(0);
    const pt = s.p.getPointAtLength(s.len * (parallel ? f - i : smooth(f - i)));
    return (last = { x: pt.x, y: pt.y });
  };
}

/* ---------- text ---------- */
function measure(text, size) {
  measureEl.setAttribute("font-size", size);
  measureEl.textContent = String(text);
  let w = 0; try { w = measureEl.getComputedTextLength(); } catch {}
  return w || String(text).length * size * 0.52;
}
function fit(text, maxW, size, min = 14) {
  text = String(text ?? "").replace(/\s+/g, " ").trim();
  let s = size;
  while (s > min && measure(text, s) > maxW) s--;
  if (measure(text, s) > maxW) {
    let t = text;
    while (t.length > 1 && measure(t + "…", s) > maxW) t = t.slice(0, -1);
    text = t.trimEnd() + "…";
  }
  return { text, size: s };
}
function breakLines(text, maxW, size) {
  const words = String(text).split(/\s+/).filter(Boolean); const lines = []; let cur = "";
  for (const w of words) { const t = cur ? cur + " " + w : w; if (cur && measure(t, size) > maxW) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur);
  return lines.length ? lines : [""];
}
function wrap(text, maxW, size, maxLines = 2, min = 16) {
  text = String(text ?? "").replace(/\s+/g, " ").trim();
  for (let s = size; s >= min; s -= 2) {
    const lines = breakLines(text, maxW, s);
    if (lines.length <= maxLines && lines.every((l) => measure(l, s) <= maxW)) return { lines, size: s };
  }
  const s = min; const all = breakLines(text, maxW, s);
  const lines = all.slice(0, maxLines).map((l) => fit(l, maxW, s, s).text);
  if (all.length > maxLines) lines[maxLines - 1] = fit(all.slice(maxLines - 1).join(" "), maxW, s, s).text;
  return { lines, size: s };
}
function textW(node) { try { return node.getComputedTextLength(); } catch { return node.textContent.length * 14; } }
// Handwritten text: outline is traced first, then the ink fills in
function writeText(text, x, y, size, color, ms, anchor = "start", parent) {
  const t = el("text", { x, y, "font-size": size, fill: color, stroke: color, "stroke-width": 0.6, "text-anchor": anchor }, parent);
  t.textContent = text;
  if (!parent || parent === page.g || parent.parentNode === page.g) { const w = measure(text, size); addObs(anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x, y - size * 0.8, w, size); }
  const len = Math.max(200, String(text).length * size * 0.9);
  ms = Math.max(120, ms);
  // the pencil travels along the baseline, bobbing a little like handwriting
  const tw = measure(text, size), x0 = anchor === "middle" ? x - tw / 2 : anchor === "end" ? x - tw : x;
  const bobs = Math.max(1, tw / (size * 0.55));
  const glide = penRun((u) => ({ x: x0 + tw * u, y: y - size * 0.3 + Math.sin(u * bobs * Math.PI) * size * 0.2 }), ms);
  t.style.strokeDasharray = len; t.style.strokeDashoffset = len; t.style.fillOpacity = 0;
  t.style.transition = `stroke-dashoffset ${ms}ms linear ${glide}ms, fill-opacity ${ms * 0.6}ms ease ${ms * 0.45 + glide}ms`;
  requestAnimationFrame(() => requestAnimationFrame(() => { t.style.strokeDashoffset = 0; t.style.fillOpacity = 1; }));
  return { node: t, done: sleep(ms + glide) };
}
// Small paper-backed text (edge labels, ticks) that fades in
function smallText(text, x, y, size, color, anchor = "middle", parent) {
  const t = el("text", { x, y, "font-size": size, fill: color, "text-anchor": anchor, stroke: C.paper, "stroke-width": 5, "paint-order": "stroke", "stroke-linejoin": "round" }, parent);
  t.textContent = text; t.style.opacity = 0; t.style.transition = "opacity .35s";
  { const w = measure(text, size); addObs(anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x, y - size * 0.8, w, size); }
  requestAnimationFrame(() => requestAnimationFrame(() => (t.style.opacity = 1)));
  return t;
}

/* ---------- strokes ---------- */
// Draws a rough.js node stroke-by-stroke using the dash-offset trick
function animateStrokes(node, ms, parallel = false, penOpts = {}) {
  const paths = node.tagName === "path" ? [node] : [...node.querySelectorAll("path")];
  const n = paths.length; if (!n) return sleep(0);
  ms = Math.max(60, ms);
  const per = parallel ? ms : ms / n;
  const fol = penOpts === false ? null : strokeFollower(paths, parallel);
  const glide = fol ? penRun(fol, ms, penOpts || {}) : 0;
  paths.forEach((p, i) => {
    let len = 0; try { len = p.getTotalLength(); } catch {}
    if (!len) return;
    const fill = p.getAttribute("fill");
    const delay = (parallel ? 0 : i * per) + glide;
    p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
    if (fill && fill !== "none") p.style.fillOpacity = 0;
    p.style.transition = `stroke-dashoffset ${per}ms ease-in-out ${delay}ms, fill-opacity 220ms ${delay + per}ms`;
    requestAnimationFrame(() => requestAnimationFrame(() => { p.style.strokeDashoffset = 0; p.style.fillOpacity = 1; }));
  });
  return sleep(ms + 60 + glide);
}
function rr(kind, args, opts = {}, parent) {
  const n = rc[kind](...args, { roughness: 1.1, bowing: 0.8, stroke: C.ink, strokeWidth: 1.7, ...opts });
  (parent || page.g).appendChild(n);
  return n;
}
async function drawRough(kind, args, opts, ms, parent) { const n = rr(kind, args, opts, parent); await animateStrokes(n, ms); return n; }
function arrowNode(x1, y1, x2, y2, { color = C.ink, width = 2, bend = 0, head = 12, parent } = {}) {
  const g = el("g", {}, parent);
  let cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
  if (bend) {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
    cx += (-dy / L) * bend; cy += (dx / L) * bend;
    g.appendChild(rc.curve([[x1, y1], [cx, cy], [x2, y2]], { stroke: color, strokeWidth: width, roughness: 0.8 }));
  } else g.appendChild(rc.line(x1, y1, x2, y2, { stroke: color, strokeWidth: width, roughness: 0.8 }));
  const a = Math.atan2(y2 - cy, x2 - cx);
  for (const s of [-1, 1]) g.appendChild(rc.line(x2, y2, x2 - head * Math.cos(a + s * 0.42), y2 - head * Math.sin(a + s * 0.42), { stroke: color, strokeWidth: width, roughness: 0.5 }));
  return g;
}
function headAt(x2, y2, a, color, g, head = 11) {
  for (const s of [-1, 1]) g.appendChild(rc.line(x2, y2, x2 - head * Math.cos(a + s * 0.42), y2 - head * Math.sin(a + s * 0.42), { stroke: color, strokeWidth: 2, roughness: 0.5 }));
}
// Board snapshot for notes: paper background added, coordinates rounded to keep localStorage small
function snapshot(pg = page) {
  const c = svg.cloneNode(true);
  const hh = Math.min(H, Math.max(200, (pg?.y || H) + 30));
  c.setAttribute("viewBox", `${pg.ox} ${pg.oy} ${W} ${hh}`); c.setAttribute("width", W); c.setAttribute("height", hh);
  c.querySelectorAll("g.page").forEach((g) => { if (g !== pg.g && g.getAttribute("transform") !== pg.g.getAttribute("transform")) g.remove(); });
  c.querySelectorAll("g.page").forEach((g) => g.removeAttribute("class"));
  c.querySelectorAll("image[data-thumb]").forEach((im) => im.setAttribute("href", im.dataset.thumb));
  c.querySelectorAll("image:not([data-thumb])").forEach((im) => { if (!/^data:/.test(im.getAttribute("href") || "")) im.remove(); });
  c.querySelectorAll(".userink,.spot").forEach((t) => t.remove());
  const bg = document.createElementNS(NS, "rect"); bg.setAttribute("x", pg.ox); bg.setAttribute("y", pg.oy); bg.setAttribute("width", W); bg.setAttribute("height", hh); bg.setAttribute("fill", C.paper);
  c.insertBefore(bg, c.firstChild); c.setAttribute("xmlns", NS);
  c.querySelectorAll("text[visibility=hidden]").forEach((t) => t.remove());
  c.querySelectorAll(".pencil").forEach((t) => t.remove());
  return "data:image/svg+xml;utf8," + encodeURIComponent(new XMLSerializer().serializeToString(c).replace(/ d="([^"]*)"/g, (m, p) => ' d="' + p.replace(/(\d+\.\d)\d+/g, "$1") + '"'));
}

/* ---------- pages & layout ---------- */
async function fadeOut(g) { g.style.transition = "opacity .45s ease"; g.style.opacity = "0"; await sleep(460); g.remove(); }
// v4: a full column opens a new column to the right (phones: below). Nothing is erased.
async function newPage(cont = true, opts = {}) {
  const old = page;
  if (old && old.diagram && onPageFlip) { try { onPageFlip(snapshot(old)); } catch {} }
  if (old && !old.used && !old.g.childNodes.length && !opts.kind) { old.section = SECTION; old.g.dataset.section = SECTION; return; } // reuse an empty column
  page = freshPage(opts);
  if (old) old.sealed = true;
  if (typeof camFollowNow === "function") camFollowNow();
}
async function clearBoard() { lastHeading = ""; if (!page || page.used) await newPage(false); }
// Q&A answers go to their own side column; the lesson column is restored afterwards (not erased)
function stashPage() { const p = page; page = freshPage({ kind: "qa", section: p.section }); return { p, heading: lastHeading }; }
async function restorePage(st) {
  const qa = page; qa.sealed = true;
  if (!qa.used && !qa.g.childNodes.length) { qa.g.remove(); PAGES.splice(PAGES.indexOf(qa), 1); }
  page = st.p; lastHeading = st.heading;
  if (typeof camFollowNow === "function") camFollowNow();
  await sleep(300);
}
async function placeDiagram(h = REG.h) {
  // phones: leave room under the diagram for at least two labels that point at it
  if (page.y + h + (NARROW ? 130 : 0) > BOTTOM) await newPage(true);
  const box = { x: REG.x, y: page.y, w: REG.w, h };
  page.y += h + 14; page.used = true; page.fixedY = page.y;
  page.rightY = Math.max(page.rightY, box.y);
  return box;
}
function setDiagram(kind, box, anchors, extra = {}) {
  page.diagram = { kind, box, anchors: anchors.filter((a) => a && isFinite(a.x) && isFinite(a.y)), edges: [], labelIdx: 0, ...extra };
  if (kind === "network") page.nets.push(page.diagram);
  return page.diagram;
}
function takeRight(h) { const y = page.rightY; page.rightY += h; return { x: COL.x, y, w: COL.w, right: true }; }
async function placeBlock(h, preferRight = false) {
  const d = page.diagram;
  if (d && !NARROW && preferRight && page.rightY + h <= BOTTOM) return takeRight(h);
  if (page.y + h > BOTTOM) {
    if (d && !NARROW && page.rightY + h <= BOTTOM) return takeRight(h);
    await newPage(true);
  }
  const y = page.y; page.y += h; page.used = true; page.fixedY = page.y;
  if (!page.diagram) page.rightY = Math.max(page.rightY, page.y);
  return { x: 40, y, w: page.diagram ? REG.w : W - 80 };
}

/* ---------- simple items ---------- */
async function drawHeading(it, ms) {
  if (page.used && page.y > BOTTOM - 260) await newPage(false);
  const b = await placeBlock(68);
  const f = fit(it.text, W - 80, it.size || 40, 22);
  lastHeading = f.text;
  const w = writeText(f.text, b.x, b.y + 44, f.size, it.color || C.blue, ms * 0.55); await w.done;
  w.node.setAttribute("font-weight", 700);
  addTarget(f.text, b.x, b.y + 44 - f.size * 0.8, textW(w.node), f.size, { kind: "text", alias: ["heading", "title"] });
  await drawRough("line", [b.x, b.y + 56, b.x + textW(w.node), b.y + 58], { stroke: it.color || C.orange, strokeWidth: 2.2, roughness: 1.5 }, ms * 0.2);
}
async function drawPoint(it, ms) {
  const right = !!page.diagram && !NARROW;
  let L = wrap(it.text, (right ? COL.w : W - 80) - 34, 28, 2, 18);
  const h = L.lines.length * (L.size + 6) + 14;
  const b = await placeBlock(h, right);
  L = wrap(it.text, b.w - 34, L.size, 2, 16);
  const color = PAL[boardText.length % PAL.length];
  await drawRough("circle", [b.x + 10, b.y + L.size * 0.62, 9], { fill: color, fillStyle: "solid", stroke: color }, 160);
  let pw = 0;
  for (let i = 0; i < L.lines.length; i++) { const w = writeText(L.lines[i], b.x + 28, b.y + L.size * 0.9 + i * (L.size + 6), L.size, C.ink, (ms * 0.8) / L.lines.length); await w.done; pw = Math.max(pw, textW(w.node)); }
  addTarget(it.text, b.x, b.y + L.size * 0.1, pw + 28, L.lines.length * (L.size + 6) - 2, { kind: "text", alias: ["point"] });
}
async function drawFormula(it, ms) {
  const b = await placeBlock(78);
  const f = fit(it.text, b.w - 56, 40, 18);
  const cx = b.x + b.w / 2;
  if (it._gate) { // term by term, each one as it is spoken, pencil following
    const toks = f.text.split(/(\s+)/).filter((x) => x.trim()), full = measure(f.text, f.size), x0 = cx - full / 2;
    let pos = 0;
    for (let k = 0; k < toks.length; k++) {
      await it._gate(k, toks.length);
      const at = f.text.indexOf(toks[k], pos); pos = at + toks[k].length;
      await writeText(toks[k], x0 + measure(f.text.slice(0, at), f.size), b.y + 50, f.size, C.blue, clamp(toks[k].length * 90, 140, 420)).done;
    }
    registerFormula(f.text, full, cx, b.y + 50, f.size);
    const tw = Math.min(b.w - 4, full + 48);
    await drawRough("rectangle", [cx - tw / 2, b.y + 10, tw, 58], { stroke: C.blue, roughness: 1.6 }, ms * 0.2);
    return;
  }
  const w = writeText(f.text, cx, b.y + 50, f.size, C.blue, ms * 0.65, "middle"); await w.done;
  registerFormula(f.text, textW(w.node), cx, b.y + 50, f.size);
  const tw = Math.min(b.w - 4, textW(w.node) + 48);
  await drawRough("rectangle", [cx - tw / 2, b.y + 10, tw, 58], { stroke: C.blue, roughness: 1.6 }, ms * 0.25);
}
async function drawHighlight(it, ms) {
  const wide = page.diagram ? REG.w : W - 80;
  let L = wrap("★ " + it.text, wide - 70, 32, 2, 18);
  const h = L.lines.length * (L.size + 6) + 34;
  const b = await placeBlock(h, false);
  L = wrap("★ " + it.text, b.w - 70, L.size, 2, 16);
  const nodes = [];
  for (let i = 0; i < L.lines.length; i++) { const w = writeText(L.lines[i], b.x + 30, b.y + 16 + L.size * 0.9 + i * (L.size + 6), L.size, C.orange, (ms * 0.6) / L.lines.length); nodes.push(w.node); await w.done; }
  const tw = Math.max(...nodes.map(textW));
  const th = L.lines.length * (L.size + 6);
  addTarget(it.text, b.x + 30, b.y + 16 + L.size * 0.1, tw, th - 4, { kind: "text", alias: ["takeaway", "highlight"] });
  if (L.lines.length === 1) await drawRough("ellipse", [b.x + 30 + tw / 2, b.y + 16 + th / 2, Math.min(b.w, tw + 60), th + 26], { stroke: C.orange, strokeWidth: 2, roughness: 2 }, ms * 0.35);
  else await drawRough("rectangle", [b.x + 14, b.y + 6, Math.min(b.w - 14, tw + 34), th + 20], { stroke: C.orange, strokeWidth: 2, roughness: 2 }, ms * 0.35);
}
function wordsOf(s) { return String(s || "").toLowerCase().split(/[^a-z0-9σ]+/).filter((w) => w.length >= 2 && !GENERIC.has(w)); }
function pickAnchor(d, item) {
  const scoreWith = (words) => {
    let best = null, bs = 0;
    for (const a of d.anchors) {
      let sc = 0;
      const nm = String(a.name).toLowerCase();
      if (item.target && nm === String(item.target).toLowerCase()) sc += 10;
      for (const w of wordsOf(a.name)) if (words.includes(w) || words.some((x) => w.length > 3 && (x.startsWith(w) || w.startsWith(x) && x.length > 3))) sc += 2;
      for (const al of a.alias || []) if (words.includes(al)) sc += 1.5;
      if (sc > bs) { bs = sc; best = a; }
    }
    return best;
  };
  let a = item.target != null ? scoreWith(wordsOf(item.target)) : null;
  if (a) return a;
  const b = d.box, side = String(item.side || "").toLowerCase();
  const sides = { left: [b.x + 40, b.y + b.h / 2], right: [b.x + b.w - 40, b.y + b.h / 2], top: [b.x + b.w / 2, b.y + 10], bottom: [b.x + b.w / 2, b.y + b.h - 10], center: [b.x + b.w / 2, b.y + b.h / 2], middle: [b.x + b.w / 2, b.y + b.h / 2] };
  if (sides[side]) {
    const [sx, sy] = sides[side];
    if (d.anchors.length) return d.anchors.reduce((m, q) => (Math.hypot(q.x - sx, q.y - sy) < Math.hypot(m.x - sx, m.y - sy) ? q : m));
    return { x: sx, y: sy, r: 4 };
  }
  a = scoreWith(wordsOf(item.text));
  if (a) return a;
  if (d.anchors.length) return d.anchors[d.labelIdx++ % d.anchors.length];
  return { x: sides.center[0], y: sides.center[1], r: 4 };
}
// Phones: the label goes under the diagram and its arrow points back up at the part
async function drawLabelBelow(d, it, ms) {
  const x = 104;
  const L = wrap(it.text, W - x - 30, 28, 2, 18);
  const h = L.lines.length * (L.size + 4) + 16;
  if (page.y + h > BOTTOM && page.labels.length) {
    const ls = page.labels.splice(0); await Promise.all(ls.map(fadeOut));
    page.y = page.fixedY; page.obs = page.obs.filter((o) => o.y < page.fixedY);
  }
  if (page.y + h > BOTTOM) return RENDER.point(it, ms);
  const y = page.y; page.y += h;
  const g = el("g", { class: "lbl" }); page.labels.push(g);
  const nodes = [];
  for (let i = 0; i < L.lines.length; i++) { const w = writeText(L.lines[i], x, y + L.size * 0.9 + i * (L.size + 4), L.size, C.purple, (ms * 0.5) / L.lines.length, "start", g); nodes.push(w.node); await w.done; }
  const a = pickAnchor(d, it);
  const tw = Math.max(...nodes.map(textW));
  addTarget(it.text, x, y + 2, tw, L.lines.length * (L.size + 4), { kind: "text", alias: ["label", "note"] });
  // start from the top edge of the label, right under the target when possible
  // try starting at the label's top edge (under the target) and at its left side; keep the cleaner route
  const starts = [[x - 10, y + L.size * 0.55]];
  if (a.y < y) starts.unshift([clamp(a.x, x + 6, x + tw - 6), y + 2]);
  let pick = null;
  for (const [sx, sy] of starts) {
    const dx = a.x - sx, dy = a.y - sy, len = Math.hypot(dx, dy) || 1, stop = (a.r || 4) + 6;
    const ex = a.x - (dx / len) * stop, ey = a.y - (dy / len) * stop;
    const bend = routeBend(sx, sy, ex, ey), score = routeBend.score;
    if (!pick || score < pick.score - 5) pick = { sx, sy, ex, ey, bend, score };
  }
  await animateStrokes(arrowNode(pick.sx, pick.sy, pick.ex, pick.ey, { color: C.purple, width: 2, bend: pick.bend, parent: g }), Math.min(700, ms * 0.3));
}
// Pick the arrow bend that crosses the fewest drawn things (text, nodes) on its way to the target
function routeBend(sx, sy, ex, ey, extra = []) {
  const L = Math.hypot(ex - sx, ey - sy) || 1, px = -(ey - sy) / L, py = (ex - sx) / L;
  let best = 0, bs = Infinity;
  for (const b of [14, 30, 50, 75, 105, 150, -14, -30, -50, -75, -105, -150, 0, ...extra]) {
    const cx = (sx + ex) / 2 + px * b, cy = (sy + ey) / 2 + py * b;
    const qx = 2 * cx - (sx + ex) / 2, qy = 2 * cy - (sy + ey) / 2;
    let hits = 0;
    for (let i = 1; i < 40; i++) {
      const t = i / 40, u = 1 - t, x = u * u * sx + 2 * u * t * qx + t * t * ex, y = u * u * sy + 2 * u * t * qy + t * t * ey;
      if (y < 6 || y > H - 6 || x < 4 || x > W - 4) hits += 3;
      if ((!NARROW && x > COL.x - 12) || (NARROW && Math.hypot(x - sx, y - sy) < 18) || Math.hypot(x - ex, y - ey) < 16) continue;
      for (const o of page.obs) if (x > o.x - 4 && x < o.x + o.w + 4 && y > o.y - 4 && y < o.y + o.h + 4) { hits++; break; }
    }
    const sc = hits * 10 + Math.abs(b) * 0.04;
    if (sc < bs) { bs = sc; best = b; }
  }
  routeBend.score = bs;
  return best;
}
async function clearLabels() { const ls = page.labels.splice(0); await Promise.all(ls.map(fadeOut)); page.rightY = page.diagram ? page.diagram.box.y : page.rightY; }
async function drawLabel(it, ms) {
  const d = page.diagram;
  if (!d) return RENDER.point(it, ms);
  if (NARROW) return drawLabelBelow(d, it, ms);
  let L = wrap(it.text, COL.w - 8, 27, 3, 17);
  const h = L.lines.length * (L.size + 4) + 18;
  if (page.rightY + h > BOTTOM) await clearLabels();
  if (page.rightY + h > BOTTOM) return RENDER.point(it, ms);
  const y = page.rightY; page.rightY += h;
  const g = el("g", { class: "lbl" }); page.labels.push(g);
  const color = C.purple;
  let lw = 0;
  for (let i = 0; i < L.lines.length; i++) { const w = writeText(L.lines[i], COL.x + 8, y + L.size * 0.9 + i * (L.size + 4), L.size, color, (ms * 0.5) / L.lines.length, "start", g); await w.done; lw = Math.max(lw, textW(w.node)); }
  addTarget(it.text, COL.x + 8, y + 2, lw, L.lines.length * (L.size + 4), { kind: "text", alias: ["label", "note"] });
  const a = pickAnchor(d, it);
  const sx = COL.x - 4, sy = y + L.size * 0.6;
  const dx = a.x - sx, dy = a.y - sy, len = Math.hypot(dx, dy) || 1;
  const stop = (a.r || 4) + 6;
  const ex = a.x - (dx / len) * stop, ey = a.y - (dy / len) * stop;
  const bend = routeBend(sx, sy, ex, ey);
  await animateStrokes(arrowNode(sx, sy, ex, ey, { color, width: 1.8, bend, parent: g }), Math.min(700, ms * 0.3));
}

/* ---------- network ---------- */
async function drawNetwork(it, ms) {
  let names = Array.isArray(it.names) ? it.names.slice() : Array.isArray(it.labels) ? it.labels.slice() : [];
  let layers = Array.isArray(it.layers) ? it.layers : Array.isArray(it.sizes) ? it.sizes : [3, 4, 2];
  layers = layers.map((l, i) => {
    if (typeof l === "number") return l;
    if (typeof l === "string") { const n = parseInt(l, 10); if (!isNaN(n)) return n; if (!names[i]) names[i] = l; return 3; }
    if (l && typeof l === "object") { if (!names[i]) names[i] = l.name || l.label || l.title; return +(l.size ?? l.neurons ?? l.units ?? l.nodes ?? l.n ?? l.count) || 3; }
    return 3;
  }).slice(0, 6).map((n) => clamp(Math.round(n) || 1, 1, 100000));
  if (layers.length < 2) layers.push(2);
  const L = layers.length;
  names = layers.map((_, i) => String(names[i] || (i === 0 ? "Input" : i === L - 1 ? "Output" : L > 3 ? `Hidden ${i}` : "Hidden")));
  const box = await placeDiagram();
  const top = box.y + 22, bot = box.y + box.h - 44, avail = bot - top;
  const slots = layers.map((n) => Math.min(n, 7)); const maxS = Math.max(...slots);
  const r = clamp(avail / maxS / 2 - 6, 9, 22);
  const gapX = (box.w - 140) / (L - 1);
  const xs = layers.map((_, i) => box.x + 70 + i * gapX);
  const cols = layers.map((n, i) => {
    const s = slots[i], sp = Math.min(avail / s, r * 2 + 22), y0 = top + avail / 2 - (sp * (s - 1)) / 2;
    return Array.from({ length: s }, (_, k) => ({ x: xs[i], y: y0 + k * sp, dots: n > 7 && k === 5 }));
  });
  const real = cols.map((c) => c.filter((p) => !p.dots));
  const eg = el("g", { class: "edges" }); const edges = [];
  for (let i = 0; i < L - 1; i++) for (const a of real[i]) for (const b of real[i + 1]) {
    edges.push([a.x, a.y, b.x, b.y]);
    eg.appendChild(rc.line(a.x + r, a.y, b.x - r, b.y, { stroke: C.edge, strokeWidth: 1, roughness: 0.5, disableMultiStroke: true }));
  }
  await animateStrokes(eg, clamp(ms * 0.3, 500, 1300), true);
  const layerColor = (i) => (i === 0 ? C.blue : i === L - 1 ? C.orange : C.green);
  for (let i = 0; i < L; i++) {
    const g = el("g", {}); const col = layerColor(i);
    for (const p of cols[i]) {
      if (p.dots) { const t = el("text", { x: p.x, y: p.y + 9, "font-size": 28, "text-anchor": "middle", fill: C.ink }, g); t.textContent = "⋮"; continue; }
      g.appendChild(rc.circle(p.x, p.y, r * 2, { fill: TINT[col], fillStyle: "solid", stroke: col, strokeWidth: 2, roughness: 0.9 }));
      addObs(p.x - r, p.y - r, 2 * r, 2 * r);
    }
    await animateStrokes(g, clamp(ms * 0.13, 250, 650));
    if (layers[i] > 7) smallText(String(layers[i]), xs[i], cols[i][0].y - r - 6, 16, C.grey);
    const f = fit(names[i], gapX - 12, 25, 15);
    await writeText(f.text, xs[i], box.y + box.h - 12, f.size, col, 260, "middle").done;
  }
  // wide board: labels sit to the right, so point at the top of a layer; phones: labels sit below, so point at the layer's name
  const anchors = names.map((nm, i) => ({ name: nm, x: xs[i], y: NARROW ? box.y + box.h - 2 : real[i][0].y - r - 2, r: 2,
    alias: i === 0 ? ["input", "inputs", "features", "data", "x"] : i === L - 1 ? ["output", "outputs", "prediction", "predictions", "result", "answer", "class", "y"] : ["hidden", "middle", "patterns", "representation"] }));
  const mid = real[Math.min(1, L - 1)], nn = mid[Math.floor(mid.length / 2)];
  anchors.push({ name: "neuron", alias: ["neurons", "node", "nodes", "unit", "units", "activation", "bias", "sum", "circle", "circles"], x: nn.x, y: nn.y, r: r + 2 });
  const e0 = edges[Math.floor(edges.length / 3)];
  if (e0) anchors.push({ name: "weights", alias: ["weight", "edges", "edge", "connection", "connections", "lines", "line", "synapse", "synapses", "arrows", "strength"], x: (e0[0] + e0[2]) / 2, y: (e0[1] + e0[3]) / 2, r: 2 });
  setDiagram("network", box, anchors, { net: { real, r, colors: real.map((_, i) => layerColor(i)) }, edges });
  // pencil targets: whole layers, single neurons ("Hidden 2", also x1 / h1 / y1), single weights (w12) and the net
  const layerSet = new Set(names.map((s) => s.toLowerCase()));
  names.forEach((nm, i) => {
    const c = cols[i], y0 = c[0].y - r, y1 = c.at(-1).y + r;
    addTarget(nm, xs[i] - r, y0, 2 * r, y1 - y0, { kind: "layer", auto: true, alias: anchors[i].alias.concat([nm.toLowerCase() + " layer"]) });
  });
  names.forEach((nm, i) => {
    const pre = i === 0 ? "x" : i === L - 1 ? "y" : L === 3 ? "h" : "h" + i + "_";
    real[i].forEach((p, k) => {
      const num = k === real[i].length - 1 && layers[i] > 7 ? layers[i] : k + 1;
      const own = `${nm} ${num}`;
      addTarget(layerSet.has(own.toLowerCase()) ? `${nm} neuron ${num}` : own, p.x - r, p.y - r, 2 * r, 2 * r, { kind: "neuron", alias: [pre + num, `${nm.toLowerCase()} neuron ${num}`] });
    });
  });
  if (L > 1) real[0].forEach((a, i) => real[1].forEach((b, j) => {
    if (i > 8 || j > 8) return;
    const mx = (a.x + r + b.x - r) / 2, my = (a.y + b.y) / 2;
    addTarget(`w${i + 1}${j + 1}`, mx - 12, my - 12, 24, 24, { kind: "weight", alias: [`w${i + 1},${j + 1}`, `w_${i + 1}${j + 1}`] });
  }));
  if (e0) { const mx = (e0[0] + e0[2]) / 2, my = (e0[1] + e0[3]) / 2; addTarget("weights", mx - 13, my - 13, 26, 26, { kind: "weight", auto: true, alias: anchors.at(-1).alias }); }
  addTarget("network", box.x, box.y, box.w, box.h - 36, { kind: "diagram", alias: ["net", "neural network", "whole network"] });
}
function pulse(points, r, g, color) {
  for (const p of points) {
    const c = el("circle", { cx: p.x, cy: p.y, r, fill: color, "fill-opacity": 0.35, stroke: color, "stroke-width": 3 }, g);
    c.style.transformBox = "fill-box"; c.style.transformOrigin = "center"; c.style.transition = "transform .5s ease-out, opacity .5s ease-out";
    requestAnimationFrame(() => requestAnimationFrame(() => { c.style.transform = "scale(1.7)"; c.style.opacity = 0; }));
    setTimeout(() => c.remove(), 650);
  }
  return sleep(360);
}
function flowDots(pairs, g, ms = 700) {
  const dots = pairs.map(([x1, y1, x2, y2]) => {
    const c = el("circle", { cx: 0, cy: 0, r: 5, fill: C.orange, stroke: "#fff", "stroke-width": 1 }, g);
    c.style.transform = `translate(${x1}px, ${y1}px)`;
    c.style.transition = `transform ${ms}ms cubic-bezier(.45,0,.25,1), opacity 200ms`;
    return [c, x2, y2];
  });
  return nextFrame().then(nextFrame).then(() => {
    dots.forEach(([c, x2, y2]) => (c.style.transform = `translate(${x2}px, ${y2}px)`));
    return sleep(ms + 30);
  }).then(() => { dots.forEach(([c]) => { c.style.opacity = 0; setTimeout(() => c.remove(), 220); }); });
}
async function drawSignal(it, ms) {
  const d = page.nets.at(-1);
  const g = el("g", { class: "signal" });
  if (d) {
    const { real, r, colors } = d.net;
    await pulse(real[0], r, g, colors[0]);
    for (let i = 0; i < real.length - 1; i++) {
      let pairs = []; for (const a of real[i]) for (const b of real[i + 1]) pairs.push([a.x, a.y, b.x, b.y]);
      if (pairs.length > 36) { const k = Math.ceil(pairs.length / 36); pairs = pairs.filter((_, j) => j % k === 0); }
      await flowDots(pairs, g, 700);
      await pulse(real[i + 1], r, g, colors[i + 1]);
    }
  } else if (page.diagram && page.diagram.edges.length) {
    await flowDots(page.diagram.edges.slice(0, 40), g, 900);
  }
  await sleep(200); g.remove();
}

/* ---------- tree ---------- */
function normTree(item) {
  let root = item.root;
  if (typeof root === "string") root = { label: root, children: item.children || [] };
  if (!root && (item.label || item.children)) root = { label: item.label || item.text || "root", children: item.children || [] };
  const norm = (n, d) => {
    if (n == null) return null;
    if (typeof n !== "object") n = { label: String(n) };
    const label = String(n.label ?? n.name ?? n.text ?? n.value ?? n.key ?? "?");
    const kids = d >= 3 ? [] : (Array.isArray(n.children) ? n.children : Array.isArray(n.kids) ? n.kids : [n.left, n.right].filter((x) => x != null)).slice(0, 5).map((c) => norm(c, d + 1)).filter(Boolean);
    return { label, children: kids };
  };
  return norm(root || { label: "?" }, 0);
}
async function drawTree(it, ms) {
  const root = normTree(it); const nodes = []; let maxD = 0;
  (function walk(n, d) { n.d = d; maxD = Math.max(maxD, d); nodes.push(n); n.children.forEach((c) => walk(c, d + 1)); n.leaves = n.children.length ? n.children.reduce((s, c) => s + c.leaves, 0) : 1; })(root, 0);
  const box = await placeDiagram();
  const slot = box.w / root.leaves; let cursor = 0;
  (function place(n) { if (!n.children.length) { n.x = box.x + (cursor + 0.5) * slot; cursor++; } else { n.children.forEach(place); n.x = (n.children[0].x + n.children.at(-1).x) / 2; } })(root);
  const rowH = maxD ? (box.h - 56) / maxD : 0;
  for (const n of nodes) {
    n.y = box.y + 26 + n.d * rowH + (maxD ? 0 : box.h / 2 - 26);
    const maxW = clamp(slot * n.leaves - 10, 34, 170);
    n.f = fit(n.label, maxW - 14, 23, 13);
    const m = measure(n.f.text, n.f.size);
    n.short = n.f.text.length <= 3;
    n.w = n.short ? 40 : Math.min(maxW, m + 22); n.h = n.short ? 40 : 36;
  }
  const edges = [];
  for (let d = 0; d <= maxD; d++) {
    const lvl = nodes.filter((n) => n.d === d);
    const eg = el("g", {});
    for (const p of nodes.filter((n) => n.d === d - 1)) for (const c of p.children) {
      eg.appendChild(rc.line(p.x, p.y + p.h / 2, c.x, c.y - c.h / 2, { stroke: C.ink, strokeWidth: 1.6, roughness: 0.8 }));
      edges.push([p.x, p.y, c.x, c.y]);
    }
    if (d) await animateStrokes(eg, clamp(ms * 0.12, 250, 500), true);
    const col = PAL[d % PAL.length];
    const ng = el("g", {});
    for (const n of lvl) addObs(n.x - n.w / 2, n.y - n.h / 2, n.w, n.h);
    for (const n of lvl) ng.appendChild(rc.ellipse(n.x, n.y, n.w, n.h, { fill: TINT[col], fillStyle: "solid", stroke: col, strokeWidth: 1.8, roughness: 0.9 }));
    await animateStrokes(ng, clamp(ms * 0.12, 250, 600));
    await Promise.all(lvl.map((n) => writeText(n.f.text, n.x, n.y + n.f.size * 0.33, n.f.size, C.ink, 260, "middle").done));
  }
  const anchors = nodes.map((n) => ({ name: n.label, x: n.x, y: n.y, r: n.h / 2 + 2, alias: n === root ? ["root", "top"] : !n.children.length ? ["leaf", "leaves"] : ["child", "children", "subtree", "branch"] }));
  setDiagram("tree", box, anchors, { edges });
  for (const n of nodes) addTarget(n.label, n.x - n.w / 2, n.y - n.h / 2, n.w, n.h, { kind: "node", auto: true, alias: n === root ? ["root", "root node", "top"] : [] });
  addTarget("tree", box.x, box.y, box.w, box.h, { kind: "diagram" });
}

/* ---------- graph ---------- */
function ellipseEdge(n, tx, ty, gap = 4) {
  const dx = tx - n.x, dy = ty - n.y; const a = n.w / 2 + gap, b = n.h / 2 + gap;
  const t = 1 / Math.sqrt((dx * dx) / (a * a) + (dy * dy) / (b * b) || 1);
  return [n.x + dx * t, n.y + dy * t];
}
async function drawGraph(it, ms) {
  const raw = Array.isArray(it.nodes) ? it.nodes : [];
  const labels = raw.map((n) => (n && typeof n === "object" ? String(n.label ?? n.name ?? n.id) : String(n)));
  const idx = new Map();
  raw.forEach((n, i) => { if (n && typeof n === "object" && n.id != null) idx.set(String(n.id), i); idx.set(labels[i], i); });
  let edges = (Array.isArray(it.edges) ? it.edges : Array.isArray(it.links) ? it.links : []).map((e) => {
    if (Array.isArray(e)) return [String(e[0]), String(e[1] ?? ""), e[2] != null ? String(e[2]) : ""];
    if (typeof e === "string") { const m = e.split(/\s*(?:->|→|—|–|-)\s*/); return [m[0], m[1] || "", ""]; }
    if (e && typeof e === "object") return [String(e.from ?? e.source ?? e.a), String(e.to ?? e.target ?? e.b), e.label != null ? String(e.label) : ""];
    return null;
  }).filter((e) => e && e[0] && e[1] && e[0] !== "undefined" && e[1] !== "undefined");
  for (const e of edges) for (const k of [0, 1]) if (!idx.has(e[k]) && labels.length < 8) { idx.set(e[k], labels.length); labels.push(e[k]); }
  const n = Math.min(8, labels.length);
  edges = edges.filter((e) => idx.get(e[0]) < n && idx.get(e[1]) < n).slice(0, 16);
  const directed = it.directed === true || it.directed === "true";
  const box = await placeDiagram();
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2, rx = box.w / 2 - 80, ry = box.h / 2 - 40;
  const nodes = labels.slice(0, n).map((lab, i) => {
    const ang = -Math.PI / 2 + (i * 2 * Math.PI) / Math.max(1, n);
    const x = n === 1 ? cx : n === 2 ? cx + (i ? 1 : -1) * rx * 0.75 : cx + rx * Math.cos(ang);
    const y = n <= 2 ? cy : cy + ry * Math.sin(ang);
    const f = fit(lab, 128, 23, 14); const m = measure(f.text, f.size);
    return { label: lab, f, x, y, w: m <= 34 ? 52 : Math.min(150, m + 30), h: m <= 34 ? 52 : 48, col: PAL[i % PAL.length] };
  });
  for (const nd of nodes) {
    addObs(nd.x - nd.w / 2, nd.y - nd.h / 2, nd.w, nd.h);
    await drawRough("ellipse", [nd.x, nd.y, nd.w, nd.h], { fill: TINT[nd.col], fillStyle: "solid", stroke: nd.col, strokeWidth: 2, roughness: 0.9 }, clamp(ms * 0.08, 200, 400));
    writeText(nd.f.text, nd.x, nd.y + nd.f.size * 0.33, nd.f.size, C.ink, 240, "middle");
  }
  const has = new Set(edges.map((e) => e[0] + "\u0000" + e[1]));
  const anchors = nodes.map((nd) => ({ name: nd.label, x: nd.x, y: nd.y, r: nd.h / 2 + 2, alias: ["node", "state", "vertex"] }));
  const sigEdges = [];
  for (const e of edges) {
    const a = nodes[idx.get(e[0])], b = nodes[idx.get(e[1])];
    const g = el("g", {});
    let mx, my;
    if (a === b) {
      const lx = a.x, ly = a.y - a.h / 2 - 14;
      g.appendChild(rc.ellipse(lx, ly, 34, 28, { stroke: C.ink, strokeWidth: 1.7, roughness: 0.8 }));
      if (directed) headAt(lx + 12, ly + 10, Math.PI * 0.6, C.ink, g, 9);
      mx = lx; my = ly - 22;
    } else {
      const bend = has.has(e[1] + "\u0000" + e[0]) ? 24 : 0;
      const [x1, y1] = ellipseEdge(a, b.x, b.y, 3), [x2, y2] = ellipseEdge(b, a.x, a.y, directed ? 5 : 3);
      const node = directed ? arrowNode(x1, y1, x2, y2, { bend, width: 1.8, head: 11, parent: g }) : null;
      if (!directed) g.appendChild(rc.line(x1, y1, x2, y2, { stroke: C.ink, strokeWidth: 1.7, roughness: 0.8 }));
      const L = Math.hypot(x2 - x1, y2 - y1) || 1, off = (bend || 0) * 0.6 + 13;
      mx = (x1 + x2) / 2 + (-(y2 - y1) / L) * off; my = (y1 + y2) / 2 + ((x2 - x1) / L) * off;
      sigEdges.push([x1, y1, x2, y2]);
      void node;
    }
    await animateStrokes(g, clamp(ms * 0.07, 180, 380));
    if (e[2]) { const f = fit(e[2], 120, 19, 13); smallText(f.text, mx, my + 6, f.size, C.purple); anchors.push({ name: e[2], x: mx, y: my, r: 10, alias: ["edge", "transition", "arrow", "link"] }); }
  }
  await sleep(200);
  setDiagram("graph", box, anchors, { edges: sigEdges });
  for (const nd of nodes) addTarget(nd.label, nd.x - nd.w / 2, nd.y - nd.h / 2, nd.w, nd.h, { kind: "node", auto: true, alias: ["state " + nd.label.toLowerCase()] });
  for (const a of anchors.filter((a) => a.r === 10)) { const w = measure(a.name, 19); addTarget(a.name, a.x - w / 2, a.y - 10, w, 20, { kind: "edge", alias: [a.name.toLowerCase() + " edge"] }); }
  addTarget("graph", box.x, box.y, box.w, box.h, { kind: "diagram" });
}

/* ---------- plot ---------- */
const PLOT_LIB = { exp: Math.exp, sin: Math.sin, cos: Math.cos, tan: Math.tan, log: Math.log, ln: Math.log, sqrt: Math.sqrt, abs: Math.abs, tanh: Math.tanh, max: Math.max, min: Math.min, pow: Math.pow, PI: Math.PI, pi: Math.PI, E: Math.E, e: Math.E, sigmoid: (x) => 1 / (1 + Math.exp(-x)), relu: (x) => Math.max(0, x) };
function compileFn(src) {
  let s = String(src ?? "").trim()
    .replace(/^\s*(?:y|f\s*\(\s*x\s*\))\s*=\s*/i, "").replace(/Math\./g, "")
    .replace(/σ/g, "sigmoid").replace(/π/g, "PI").replace(/[×·]/g, "*").replace(/[−–]/g, "-").replace(/÷/g, "/").replace(/\^/g, "**");
  if (!s || s.length > 200) throw new Error("empty function");
  if (!/^[0-9a-zA-Z_+\-*/().,\s]*$/.test(s)) throw new Error("unsafe characters");
  s = s.replace(/(\d)\s*(?=[a-df-zA-DF-Z_(])/g, "$1*").replace(/\)\s*(?=[\w(])/g, ")*");
  s = s.replace(/(^|[(,+\-/]|[^*]\*)\s*-/g, "$1-1*");
  for (const id of s.match(/[A-Za-z_]\w*/g) || []) if (id !== "x" && !Object.prototype.hasOwnProperty.call(PLOT_LIB, id)) throw new Error("unknown name " + id);
  const keys = Object.keys(PLOT_LIB);
  const f = new Function("H", "x", `const {${keys.join(",")}} = H; return (${s});`);
  f(PLOT_LIB, 0.5);
  return (x) => { try { const v = f(PLOT_LIB, x); return typeof v === "number" ? v : NaN; } catch { return NaN; } };
}
function niceTicks(a, b, n = 5) {
  const span = b - a; if (!(span > 0)) return [a];
  const step0 = span / n, mag = 10 ** Math.floor(Math.log10(step0)), err = step0 / mag;
  const step = (err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1) * mag;
  const out = []; for (let v = Math.ceil(a / step) * step; v <= b + step * 1e-6; v += step) out.push(+v.toFixed(10));
  return out;
}
const fmtNum = (v) => { if (typeof v !== "number" || !isFinite(v)) return String(v); const a = Math.abs(v); if (a !== 0 && (a >= 1e5 || a < 1e-3)) return v.toExponential(1); return String(+v.toFixed(a >= 100 ? 0 : a >= 10 ? 1 : 2)); };
async function drawPlot(it, ms) {
  const srcs = (Array.isArray(it.fn) ? it.fn : Array.isArray(it.fns) ? it.fns : [it.fn]).slice(0, 3);
  const names = Array.isArray(it.label) ? it.label : Array.isArray(it.labels) ? it.labels : [it.label];
  let xmin = parseFloat(it.xmin), xmax = parseFloat(it.xmax);
  if (!isFinite(xmin)) xmin = -6; if (!isFinite(xmax)) xmax = 6; if (xmax <= xmin) [xmin, xmax] = [xmin, xmin + 10];
  const N = 120, fns = [], errs = [];
  for (const s of srcs) { try { fns.push(compileFn(s)); } catch (e) { errs.push(String(s)); } }
  const series = fns.map((f) => Array.from({ length: N + 1 }, (_, i) => { const x = xmin + ((xmax - xmin) * i) / N; return [x, f(x)]; }));
  const ys = series.flat().map((p) => p[1]).filter(isFinite).sort((a, b) => a - b);
  let ymin = -1, ymax = 1;
  if (ys.length) {
    const q = (p) => ys[Math.min(ys.length - 1, Math.floor(p * (ys.length - 1)))];
    ymin = ys[0]; ymax = ys.at(-1);
    const lo = q(0.03), hi = q(0.97);
    if (ymax - ymin > 6 * (hi - lo || 1e-9)) { ymin = lo; ymax = hi; }
    if (it.ymin != null && isFinite(+it.ymin)) ymin = +it.ymin; if (it.ymax != null && isFinite(+it.ymax)) ymax = +it.ymax;
    if (ymax - ymin < 1e-9) { ymin -= 1; ymax += 1; }
    const span = ymax - ymin;
    if (ymin > 0 && ymin < 0.35 * span) ymin = 0; if (ymax < 0 && -ymax < 0.35 * span) ymax = 0;
    const pad = (ymax - ymin) * 0.08; ymax += pad; if (ymin !== 0) ymin -= pad;
  }
  const box = await placeDiagram();
  const x0 = box.x + 52, x1 = box.x + box.w - 22, y0 = box.y + 24, y1 = box.y + box.h - 30;
  const X = (x) => x0 + ((x - xmin) / (xmax - xmin)) * (x1 - x0), Y = (y) => y1 - ((y - ymin) / (ymax - ymin)) * (y1 - y0);
  const axY = ymin <= 0 && ymax >= 0 ? Y(0) : y1, axX = xmin <= 0 && xmax >= 0 ? X(0) : x0;
  const ag = el("g", {});
  ag.appendChild(arrowNode(x0 - 8, axY, x1 + 12, axY, { width: 1.6, head: 9, parent: ag }));
  ag.appendChild(arrowNode(axX, y1 + 8, axX, y0 - 12, { width: 1.6, head: 9, parent: ag }));
  const tg = el("g", {});
  for (const v of niceTicks(xmin, xmax, 6)) { if (Math.abs(X(v) - axX) < 2 && axX !== x0) continue; tg.appendChild(rc.line(X(v), axY - 4, X(v), axY + 4, { stroke: C.ink, strokeWidth: 1.2, roughness: 0.3 })); }
  for (const v of niceTicks(ymin, ymax, 4)) { if (Math.abs(Y(v) - axY) < 2) continue; tg.appendChild(rc.line(axX - 4, Y(v), axX + 4, Y(v), { stroke: C.ink, strokeWidth: 1.2, roughness: 0.3 })); }
  await animateStrokes(ag, clamp(ms * 0.2, 400, 800));
  await animateStrokes(tg, 300, true);
  const labelBelow = axY + 20 > box.y + box.h ? axY - 8 : axY + 20;
  for (const v of niceTicks(xmin, xmax, 6)) { if (Math.abs(X(v) - axX) < 2 && axX !== x0) continue; smallText(fmtNum(v), X(v), labelBelow, 15, C.grey); }
  for (const v of niceTicks(ymin, ymax, 4)) { if (Math.abs(Y(v) - axY) < 2) continue; smallText(fmtNum(v), axX - 8, Y(v) + 5, 15, C.grey, "end"); }
  smallText("x", x1 + 6, axY - 10, 18, C.ink); smallText("y", axX + 12, y0 - 4, 18, C.ink, "start");
  const span = ymax - ymin; const anchors = [];
  for (let k = 0; k < series.length; k++) {
    const col = [C.blue, C.orange, C.green][k];
    let segs = [], cur = [];
    for (const [x, y] of series[k]) { if (isFinite(y) && y >= ymin - span * 0.02 && y <= ymax + span * 0.02) cur.push([X(x), Y(y)]); else { if (cur.length > 1) segs.push(cur); cur = []; } }
    if (cur.length > 1) segs.push(cur);
    const g = el("g", {});
    for (const sg of segs) g.appendChild(rc.curve(sg, { stroke: col, strokeWidth: 2.8, roughness: 0.6 }));
    await animateStrokes(g, clamp(ms * 0.45, 700, 1800));
    const nm = names[k] || (srcs[k] ? String(srcs[k]) : "f(x)");
    const f = fit(nm, 240, 25, 15), lw = measure(f.text, f.size), ly = y0 + 14 + k * 26;
    const lx = Math.max(x0, axX) + 16;
    const crowd = (rx) => series.flat().filter(([x, y]) => isFinite(y) && X(x) > rx - 8 && X(x) < rx + lw + 8 && Y(y) > ly - f.size - 8 && Y(y) < ly + 10).length;
    if (lx + lw < x1 - 40 && crowd(lx) < crowd(x1 - 4 - lw)) writeText(f.text, lx, ly, f.size, col, 300, "start");
    else writeText(f.text, x1 - 4, ly, f.size, col, 300, "end");
    const at = (frac) => { const p = series[k][Math.round(frac * N)]; return p && isFinite(p[1]) ? { x: X(p[0]), y: clamp(Y(p[1]), y0, y1) } : null; };
    const p70 = at(0.72), p10 = at(0.1), p90 = at(0.92);
    const all = segs.flat();
    if (all.length) { const xs_ = all.map((q) => q[0]), ys_ = all.map((q) => q[1]); const bx = Math.min(...xs_), by = Math.min(...ys_); addTarget(nm, bx, by, Math.max(...xs_) - bx, Math.max(8, Math.max(...ys_) - by), { kind: "curve", auto: true, alias: ["curve", "function", "graph", "the curve", "plot"] }); }
    if (p10) addTarget("left tail", p10.x - 22, p10.y - 18, 44, 36, { kind: "region", alias: ["left", "tail", "negative side"] });
    if (p90) addTarget("right side", p90.x - 22, p90.y - 18, 44, 36, { kind: "region", alias: ["right", "plateau", "saturation", "flat part"] });
    if (xmin < 0 && xmax > 0) { const yv = fns[k](0); if (isFinite(yv) && yv >= ymin && yv <= ymax) addTarget("midpoint", X(0) - 16, Y(yv) - 16, 32, 32, { kind: "region", alias: ["middle", "center", "centre", "origin", "threshold", "steepest point"] }); }
    if (p70) anchors.push({ name: nm, x: p70.x, y: p70.y, r: 4, alias: ["curve", "function", "graph", "line", "shape"] });
    if (p10) anchors.push({ name: "left tail", x: p10.x, y: p10.y, r: 4, alias: ["left", "negative", "low", "small", "tail"] });
    if (p90) anchors.push({ name: "right side", x: p90.x, y: p90.y, r: 4, alias: ["right", "large", "high", "flat", "saturates", "saturation", "plateau"] });
    if (xmin < 0 && xmax > 0) { const y = fns[k](0); if (isFinite(y) && y >= ymin && y <= ymax) anchors.push({ name: "midpoint", x: X(0), y: Y(y), r: 5, alias: ["middle", "center", "centre", "zero", "origin", "threshold", "0.5", "steep", "steepest"] }); }
  }
  if (errs.length && !fns.length) await writeText("can't plot: " + fit(errs[0], 300, 22).text, box.x + box.w / 2, box.y + box.h / 2, 22, C.grey, 400, "middle").done;
  anchors.push({ name: "x axis", x: x1, y: axY, r: 4, alias: ["input", "horizontal"] }, { name: "y axis", x: axX, y: y0, r: 4, alias: ["output", "vertical"] });
  addTarget("x axis", x0, axY - 7, x1 - x0 + 12, 14, { kind: "axis", alias: ["x-axis", "horizontal axis", "x"] });
  addTarget("y axis", axX - 7, y0 - 12, 14, y1 - y0 + 12, { kind: "axis", alias: ["y-axis", "vertical axis", "y"] });
  addTarget("plot", box.x, box.y, box.w, box.h, { kind: "diagram", alias: ["chart"] });
  await sleep(250);
  setDiagram("plot", box, anchors);
}

/* ---------- matrix ---------- */
function fmtCell(v) { if (v == null || v === "") return ""; const n = typeof v === "number" ? v : Number(v); return isFinite(n) && String(v).trim() !== "" && typeof v !== "boolean" ? fmtNum(n) : String(v); }
async function drawMatrix(it, ms) {
  let rows = it.rows ?? it.values ?? it.data ?? it.cells ?? [[1, 0], [0, 1]];
  if (typeof rows === "string") rows = rows.split(/;|\n/).map((r) => r.trim().replace(/^\[|\]$/g, "").split(/[\s,]+/));
  if (!Array.isArray(rows)) rows = [[rows]];
  if (!rows.some(Array.isArray)) rows = [rows];
  rows = rows.map((r) => (Array.isArray(r) ? r : typeof r === "string" ? r.trim().split(/[\s,]+/) : [r]));
  const R = Math.min(6, rows.length), CC = clamp(Math.max(...rows.map((r) => r.length)), 1, 6);
  const cells = rows.slice(0, R).map((r) => Array.from({ length: CC }, (_, j) => fmtCell(r[j])));
  const label = String(it.label || it.name || "");
  const pixels = !!it.pixels || /pixel|image|grayscale|greyscale|picture/i.test(label);
  const box = await placeDiagram(Math.min(REG.h, 70 + R * 44));
  const lab = label ? fit(label + (pixels ? "" : " ="), 170, 32, 16) : null;
  const lw = lab ? measure(lab.text, lab.size) + 16 : 0;
  let cw = clamp(Math.max(...cells.flat().map((c) => measure(c, 24))) + 24, 44, 96);
  const ch = clamp((box.h - 30) / R, 30, 44);
  if (lw + CC * cw + 40 > box.w) cw = (box.w - lw - 40) / CC;
  const mw = CC * cw, x0 = box.x + (box.w - (lw + mw)) / 2 + lw, y0 = box.y + (box.h - R * ch) / 2;
  if (lab) writeText(lab.text, x0 - 14, y0 + (R * ch) / 2 + lab.size * 0.32, lab.size, C.blue, 400, "end");
  const bg = el("g", {});
  for (const [x, dir] of [[x0 - 6, 1], [x0 + mw + 6, -1]]) {
    bg.appendChild(rc.line(x, y0 - 4, x, y0 + R * ch + 4, { stroke: C.ink, strokeWidth: 2, roughness: 0.7 }));
    bg.appendChild(rc.line(x, y0 - 4, x + 11 * dir, y0 - 4, { stroke: C.ink, strokeWidth: 2, roughness: 0.5 }));
    bg.appendChild(rc.line(x, y0 + R * ch + 4, x + 11 * dir, y0 + R * ch + 4, { stroke: C.ink, strokeWidth: 2, roughness: 0.5 }));
  }
  await animateStrokes(bg, 500);
  const nums = cells.flat().map(Number).filter(isFinite); const vmax = Math.max(1e-9, ...nums.map(Math.abs));
  const fs = clamp(Math.min(24, cw * 0.42), 13, 24);
  for (let i = 0; i < R; i++) {
    const jobs = [];
    for (let j = 0; j < CC; j++) {
      const cx = x0 + j * cw + cw / 2, cy = y0 + i * ch + ch / 2; let color = C.ink;
      if (pixels) {
        const v = clamp(Math.abs(Number(cells[i][j])) / vmax, 0, 1) || 0; const shade = Math.round(245 - v * 205);
        el("rect", { x: x0 + j * cw + 2, y: y0 + i * ch + 2, width: cw - 4, height: ch - 4, rx: 3, fill: `rgb(${shade},${shade},${shade})`, stroke: "#c9ccd2" });
        color = v > 0.55 ? "#ffffff" : C.ink;
      }
      const f = fit(cells[i][j], cw - 8, fs, 11);
      jobs.push(writeText(f.text, cx, cy + f.size * 0.33, f.size, color, clamp(ms * 0.5 / R, 150, 450), "middle").done);
    }
    await Promise.all(jobs);
  }
  const anchors = [
    { name: label || "matrix", x: x0 + mw + 8, y: y0 + (R * ch) / 2, r: 4, alias: ["matrix", "vector", "image", "grid", "table"] },
    { name: "first row", x: x0 + mw + 8, y: y0 + ch / 2, r: 4, alias: ["row", "rows"] },
    { name: "column", x: x0 + cw * (CC - 1) + cw / 2, y: y0 - 6, r: 3, alias: ["columns", "col"] },
    { name: "entry", x: x0 + cw * (CC - 1) + cw / 2, y: y0 + ch / 2, r: 12, alias: ["cell", "cells", "element", "elements", "value", "values", "number", "pixel", "pixels", "brightness"] },
  ];
  setDiagram("matrix", box, anchors);
  addTarget(label || "matrix", x0 - 6, y0 - 4, mw + 12, R * ch + 8, { kind: "matrix", auto: !!label && label.length > 2, alias: ["matrix", "the matrix", "grid", "table", "vector", "image"] });
  for (let i = 0; i < R; i++) {
    addTarget(`row ${i + 1}`, x0, y0 + i * ch + 2, mw, ch - 4, { kind: "row", alias: i === 0 ? ["first row", "top row"] : i === R - 1 ? ["last row", "bottom row"] : [] });
    for (let j = 0; j < CC; j++) addTarget(`${i + 1},${j + 1}`, x0 + j * cw + 4, y0 + i * ch + 4, cw - 8, ch - 8, { kind: "cell", alias: [`${i + 1}, ${j + 1}`, `cell ${i + 1},${j + 1}`, `(${i + 1},${j + 1})`, `[${i + 1},${j + 1}]`] });
  }
  for (let j = 0; j < CC; j++) addTarget(`column ${j + 1}`, x0 + j * cw + 4, y0, cw - 8, R * ch, { kind: "column", alias: [`col ${j + 1}`].concat(j === 0 ? ["first column"] : j === CC - 1 ? ["last column"] : []) });
}

/* ---------- bars ---------- */
async function drawBars(it, ms) {
  let labels = it.labels || it.items || it.names || it.categories || [], values = it.values || it.data || it.counts || [];
  if (Array.isArray(it.bars)) { labels = it.bars.map((b) => b.label ?? b.name); values = it.bars.map((b) => b.value); }
  if (labels.length && typeof labels[0] === "object") { values = labels.map((b) => b.value); labels = labels.map((b) => b.label ?? b.name); }
  const n = clamp(Math.max(labels.length, values.length), 1, 8);
  const vals = Array.from({ length: n }, (_, i) => parseFloat(values[i]) || 0);
  const box = await placeDiagram();
  const x0 = box.x + 46, x1 = box.x + box.w - 10, yT = box.y + 34, yB = box.y + box.h - 40;
  const vmax = Math.max(0, ...vals), vmin = Math.min(0, ...vals), span = vmax - vmin || 1;
  const Y = (v) => yB - ((v - vmin) / span) * (yB - yT), base = Y(0);
  const ag = el("g", {});
  ag.appendChild(rc.line(x0, base, x1, base, { stroke: C.ink, strokeWidth: 1.8, roughness: 0.6 }));
  ag.appendChild(rc.line(x0, yT - 14, x0, yB + 4, { stroke: C.ink, strokeWidth: 1.8, roughness: 0.6 }));
  await animateStrokes(ag, 400);
  if (it.label || it.title) { const f = fit(it.label || it.title, box.w - 80, 22, 14); smallText(f.text, x0 + 10, box.y + 16, f.size, C.grey, "start"); }
  const slot = (x1 - x0) / n, bw = Math.min(74, slot * 0.6); const anchors = [];
  const imax = vals.indexOf(Math.max(...vals)), imin = vals.indexOf(Math.min(...vals));
  for (let i = 0; i < n; i++) {
    const x = x0 + slot * (i + 0.5), top = Y(vals[i]), col = PAL[i % PAL.length];
    const hh = Math.max(2, Math.abs(base - top));
    await drawRough("rectangle", [x - bw / 2, Math.min(top, base), bw, hh], { stroke: col, fill: col, fillStyle: "hachure", hachureGap: 7, fillWeight: 1.4, strokeWidth: 2, roughness: 1 }, clamp(ms * 0.1, 220, 500));
    smallText(fmtNum(vals[i]), x, vals[i] >= 0 ? top - 8 : top + 20, 18, C.ink);
    const f = fit(labels[i] ?? "", slot - 6, 21, 12);
    writeText(f.text, x, yB + 26, f.size, C.ink, 220, "middle");
    addTarget(String(labels[i] ?? i + 1), x - bw / 2, Math.min(top, base), bw, hh, { kind: "bar", auto: true, alias: i === imax ? ["tallest", "highest", "largest", "biggest"] : i === imin ? ["lowest", "smallest", "shortest"] : [] });
    anchors.push({ name: String(labels[i] ?? i + 1), x, y: Math.min(top, base) - 4, r: 16, alias: i === imax ? ["highest", "tallest", "largest", "biggest", "most", "max", "peak", "top"] : i === imin ? ["lowest", "smallest", "least", "min", "shortest"] : [] });
  }
  await sleep(240);
  setDiagram("bars", box, anchors);
}

/* ---------- cycle ---------- */
async function drawCycle(it, ms) {
  const items = (it.items || it.steps || it.stages || []).slice(0, 6).map((x) => (typeof x === "object" && x ? x.label ?? x.name ?? "" : String(x)));
  if (items.length < 2) return RENDER.point({ text: items[0] || it.title || "cycle" }, ms);
  const box = await placeDiagram();
  const n = items.length, cx = box.x + box.w / 2, cy = box.y + box.h / 2, rx = box.w / 2 - 96, ry = box.h / 2 - 34;
  const nodes = items.map((t, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n; const f = fit(t, 160, 22, 13);
    return { a, x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a), f, w: Math.max(74, measure(f.text, f.size) + 26), h: 40, col: PAL[i % PAL.length], label: t };
  });
  const inside = (p, nd) => Math.abs(p[0] - nd.x) < nd.w / 2 + 7 && Math.abs(p[1] - nd.y) < nd.h / 2 + 7;
  const drawNode = async (nd) => { addObs(nd.x - nd.w / 2, nd.y - nd.h / 2, nd.w, nd.h); await drawRough("rectangle", [nd.x - nd.w / 2, nd.y - nd.h / 2, nd.w, nd.h], { fill: TINT[nd.col], fillStyle: "solid", stroke: nd.col, strokeWidth: 2, roughness: 1 }, 260); await writeText(nd.f.text, nd.x, nd.y + nd.f.size * 0.33, nd.f.size, C.ink, 260, "middle").done; };
  const edges = [];
  const drawArc = async (A, B) => {
    const pts = []; const a1 = A.a, a2 = A.a + (2 * Math.PI) / n;
    for (let k = 0; k <= 40; k++) { const a = a1 + ((a2 - a1) * k) / 40; const p = [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; if (!inside(p, A) && !inside(p, B)) pts.push(p); }
    if (pts.length < 3) return;
    const g = el("g", {}); g.appendChild(rc.curve(pts, { stroke: C.ink, strokeWidth: 1.8, roughness: 0.6 }));
    const [pa, pb] = [pts.at(-3), pts.at(-1)]; headAt(pb[0], pb[1], Math.atan2(pb[1] - pa[1], pb[0] - pa[0]), C.ink, g, 11);
    edges.push([pts[0][0], pts[0][1], pb[0], pb[1]]);
    await animateStrokes(g, 360);
  };
  await drawNode(nodes[0]);
  for (let i = 1; i < n; i++) { await drawNode(nodes[i]); await drawArc(nodes[i - 1], nodes[i]); }
  await drawArc(nodes[n - 1], nodes[0]);
  if (it.title || it.label) { const f = fit(it.title || it.label, rx * 1.1, 24, 14); await writeText(f.text, cx, cy + 8, f.size, C.grey, 300, "middle").done; }
  for (const nd of nodes) addTarget(nd.label, nd.x - nd.w / 2, nd.y - nd.h / 2, nd.w, nd.h, { kind: "node", auto: true });
  const anchors = nodes.map((nd) => ({ name: nd.label, x: nd.x, y: nd.y, r: nd.h / 2 + 2 }));
  anchors.push({ name: "loop", x: cx + rx * 0.7, y: cy + ry * 0.72, r: 3, alias: ["cycle", "repeat", "repeats", "again", "back"] });
  setDiagram("cycle", box, anchors, { edges });
}

/* ---------- stack ---------- */
async function drawStack(it, ms) {
  const items = (it.items || it.layers || []).slice(0, 7).map((x) => (typeof x === "object" && x ? x.label ?? x.name ?? "" : String(x)));
  if (!items.length) return;
  const box = await placeDiagram();
  const n = items.length, gap = 12, bh = Math.min(48, (box.h - 16 - gap * (n - 1)) / n), bw = 420;
  const x = box.x + (box.w - bw) / 2, total = n * bh + (n - 1) * gap, y0 = box.y + (box.h - total) / 2;
  const anchors = [], edges = [];
  for (let i = 0; i < n; i++) {
    const y = y0 + i * (bh + gap), col = PAL[i % PAL.length];
    addObs(x, y, bw, bh);
    await drawRough("rectangle", [x, y, bw, bh], { fill: TINT[col], fillStyle: "solid", stroke: col, strokeWidth: 2, roughness: 1 }, clamp(ms * 0.08, 220, 420));
    const f = fit(items[i], bw - 24, Math.min(25, bh * 0.62), 13);
    await writeText(f.text, x + bw / 2, y + bh / 2 + f.size * 0.33, f.size, C.ink, 260, "middle").done;
    anchors.push({ name: items[i], x: x + bw, y: y + bh / 2, r: 2 });
    addTarget(items[i], x, y, bw, bh, { kind: "item", auto: true, alias: i === 0 ? ["top"] : i === n - 1 ? ["bottom", "base"] : [] });
    if (i) edges.push([x + bw / 2, y - gap - bh / 2, x + bw / 2, y + bh / 2]);
  }
  anchors.push({ name: "top", x: x + bw, y: y0 + bh / 2, r: 2, alias: ["first"] }, { name: "bottom", x: x + bw, y: y0 + total - bh / 2, r: 2, alias: ["last", "base", "foundation"] });
  setDiagram("stack", box, anchors, { edges });
}

/* ---------- venn ---------- */
function vennSide(v, def) {
  if (v == null) return { title: def, items: [] };
  if (typeof v === "string") return { title: v, items: [] };
  if (Array.isArray(v)) return { title: def, items: v.map(String) };
  return { title: String(v.title ?? v.name ?? v.label ?? def), items: (Array.isArray(v.items) ? v.items : v.items ? [v.items] : []).map(String) };
}
async function drawVenn(it, ms) {
  const L = vennSide(it.left ?? it.a, "A"), R = vennSide(it.right ?? it.b, "B");
  const both = it.both ?? it.overlap ?? it.shared ?? it.common;
  const B = both == null ? [] : Array.isArray(both) ? both.map(String) : typeof both === "object" ? (both.items || []).map(String) : [String(both)];
  const box = await placeDiagram();
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2 + 16, rx = 165, ry = 112, d = 112;
  await drawRough("ellipse", [cx - d, cy, rx * 2, ry * 2], { fill: "rgba(43,108,176,0.11)", fillStyle: "solid", stroke: C.blue, strokeWidth: 2.2, roughness: 1 }, ms * 0.18);
  await drawRough("ellipse", [cx + d, cy, rx * 2, ry * 2], { fill: "rgba(228,87,46,0.11)", fillStyle: "solid", stroke: C.orange, strokeWidth: 2.2, roughness: 1 }, ms * 0.18);
  const t1 = fit(L.title, 240, 28, 15), t2 = fit(R.title, 240, 28, 15);
  await writeText(t1.text, cx - d - 40, box.y + 24, t1.size, C.blue, 300, "middle").done;
  await writeText(t2.text, cx + d + 40, box.y + 24, t2.size, C.orange, 300, "middle").done;
  const list = async (items, x, maxW) => {
    const its = items.slice(0, 4); const step = 28; const y0 = cy - ((its.length - 1) * step) / 2;
    for (let i = 0; i < its.length; i++) { const f = fit(its[i], maxW, 21, 12); await writeText(f.text, x, y0 + i * step + 7, f.size, C.ink, 220, "middle").done; }
  };
  await list(L.items, cx - d - 70, 150); await list(R.items, cx + d + 70, 150); await list(B, cx, 100);
  addTarget(L.title, cx - d - rx, cy - ry, rx * 2, ry * 2, { kind: "set", auto: true, alias: ["left set", "left circle"] });
  addTarget(R.title, cx + d - rx, cy - ry, rx * 2, ry * 2, { kind: "set", auto: true, alias: ["right set", "right circle"] });
  addTarget("overlap", cx - (rx - d) + 6, cy - ry * 0.75, (rx - d) * 2 - 12, ry * 1.5, { kind: "region", alias: ["both", "intersection", "common", "shared", "middle"] });
  setDiagram("venn", box, [
    { name: L.title, x: cx - d - rx * 0.62, y: cy - ry * 0.7, r: 3, alias: ["left", "only"] },
    { name: R.title, x: cx + d + rx * 0.62, y: cy - ry * 0.7, r: 3, alias: ["right"] },
    { name: "overlap", x: cx, y: cy - ry * 0.55, r: 3, alias: ["both", "common", "shared", "intersection", "middle", "together"].concat(B.flatMap(wordsOf)) },
  ]);
}

/* ---------- sketch (12 x 8 grid over the region) ---------- */
async function drawSketch(it, ms) {
  const shapes = (Array.isArray(it.shapes) ? it.shapes : Array.isArray(it.items) ? it.items : []).slice(0, 18);
  const box = await placeDiagram();
  const cw = box.w / 12, ch = box.h / 8, u = (cw + ch) / 2;
  const P = (p, def = [6, 4]) => {
    let a = p;
    if (typeof a === "string") a = a.split(/[\s,]+/).map(Number);
    if (a && !Array.isArray(a) && typeof a === "object") a = [a.x ?? a.col ?? a.c, a.y ?? a.row ?? a.r];
    if (!Array.isArray(a) || a.length < 2 || !isFinite(+a[0]) || !isFinite(+a[1])) a = def;
    return [box.x + clamp(+a[0], 0, 12) * cw, box.y + clamp(+a[1], 0, 8) * ch];
  };
  const per = clamp((ms * 0.9) / Math.max(1, shapes.length), 220, 700);
  const anchors = []; const edges = [];
  const label = async (text, x, y, anchor = "middle", size = 22, color = C.ink, maxW = 170) => {
    if (!text) return; const f = fit(text, maxW, size, 13);
    let lx = x; const w = measure(f.text, f.size);
    if (anchor === "middle") lx = clamp(x, box.x + w / 2, box.x + box.w + 30 - w / 2);
    if (anchor === "start" && x + w > (NARROW ? W - 8 : COL.x - 8)) { anchor = "end"; lx = x - 12; }
    await writeText(f.text, lx, clamp(y, box.y + f.size, box.y + box.h), f.size, color, 260, anchor).done;
  };
  for (let k = 0; k < shapes.length; k++) {
    const s = typeof shapes[k] === "string" ? { shape: "text", label: shapes[k] } : shapes[k] || {};
    const kind = String(s.shape || s.type || s.kind || "circle").toLowerCase();
    const col = NAMED[String(s.color || "").toLowerCase()] || PAL[k % PAL.length];
    const text = s.label ?? s.text ?? s.name ?? "";
    const [x, y] = P(s.at ?? s.center ?? s.pos ?? s.from ?? s.position);
    if (["circle", "dot", "ellipse", "ball", "point"].includes(kind)) {
      let Rr = (kind === "dot" || kind === "point" ? 0.22 : +(s.r ?? s.radius ?? s.size ?? 1) || 1) * u;
      Rr = clamp(Rr, 5, box.h / 2 - 4);
      const solid = Rr < 16 || s.fill;
      await drawRough("circle", [x, y, Rr * 2], solid ? { fill: Rr < 16 ? col : TINT[col] || "#eee", fillStyle: "solid", stroke: col, strokeWidth: 1.8 } : { stroke: col, strokeWidth: 1.9, roughness: 1 }, per);
      if (text) {
        const fitsInside = Rr >= 24 && measure(text, 18) < Rr * 1.7;
        if (fitsInside && Rr < 70) await label(text, x, y + 7, "middle", Math.min(22, Rr * 0.6), C.ink, Rr * 1.8);
        else if (Rr < 70) await label(text, x + Rr + 8, y + 7, "start", 21, col);
        else await label(text, x + Rr * 0.9 + 10, y - Rr * 0.62, "start", 21, col);
      }
      anchors.push({ name: text || kind, x, y, r: Rr + 2 });
      addTarget(text || kind, x - Rr, y - Rr, Rr * 2, Rr * 2, { kind: "shape", auto: !!text });
    } else if (["box", "rect", "rectangle", "square"].includes(kind)) {
      const [x2, y2] = s.to ? P(s.to) : [x + 2 * cw, y + ch];
      const X = Math.min(x, x2), Y = Math.min(y, y2), Wd = Math.max(16, Math.abs(x2 - x)), Hd = Math.max(16, Math.abs(y2 - y));
      await drawRough("rectangle", [X, Y, Wd, Hd], { stroke: col, fill: TINT[col], fillStyle: "solid", strokeWidth: 1.9 }, per);
      if (text) { const f = fit(text, Wd - 10, Math.min(22, Hd * 0.6), 12); await writeText(f.text, X + Wd / 2, Y + Hd / 2 + f.size * 0.33, f.size, C.ink, 240, "middle").done; }
      anchors.push({ name: text || "box", x: X + Wd / 2, y: Y + Hd / 2, r: Math.min(Wd, Hd) / 2 });
      addTarget(text || "box", X, Y, Wd, Hd, { kind: "shape", auto: !!text });
    } else if (["arrow", "line", "vector", "force"].includes(kind)) {
      const [x2, y2] = s.to ? P(s.to) : [x + 2 * cw, y];
      if (kind === "line") await drawRough("line", [x, y, x2, y2], { stroke: col, strokeWidth: 2 }, per);
      else await animateStrokes(arrowNode(x, y, x2, y2, { color: col, width: 2.2 }), per);
      edges.push([x, y, x2, y2]);
      if (text) { const L = Math.hypot(x2 - x, y2 - y) || 1; await label(text, (x + x2) / 2 + (-(y2 - y) / L) * 16, (y + y2) / 2 + ((x2 - x) / L) * 16 + 6, "middle", 20, col); }
      anchors.push({ name: text || kind, x: (x + x2) / 2, y: (y + y2) / 2, r: 3 });
      addTarget(text || kind, Math.min(x, x2), Math.min(y, y2) - 4, Math.max(10, Math.abs(x2 - x)), Math.max(10, Math.abs(y2 - y)) + 8, { kind: "shape", auto: !!text });
    } else if (["triangle", "polygon"].includes(kind)) {
      let pts = Array.isArray(s.points) ? s.points.map((p) => P(p)) : [];
      if (pts.length < 3) { const sz = +(s.size ?? s.r ?? 1.6) || 1.6; pts = [[x, y - sz * ch], [x - sz * cw, y + sz * ch], [x + sz * cw, y + sz * ch]]; }
      await drawRough("polygon", [pts], { stroke: col, strokeWidth: 2, fill: TINT[col], fillStyle: "hachure", hachureGap: 10, fillWeight: 0.7 }, per);
      const gx = pts.reduce((a, p) => a + p[0], 0) / pts.length, gy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
      if (text) await label(text, gx, gy + 7, "middle", 20, C.ink, 140);
      anchors.push({ name: text || kind, x: gx, y: gy, r: 6 });
      { const xs_ = pts.map((q) => q[0]), ys_ = pts.map((q) => q[1]); addTarget(text || kind, Math.min(...xs_), Math.min(...ys_), Math.max(...xs_) - Math.min(...xs_), Math.max(...ys_) - Math.min(...ys_), { kind: "shape", auto: !!text }); }
    } else {
      await label(String(text), x, y + 7, "middle", 23, C.ink, 220);
      anchors.push({ name: String(text), x, y, r: 10 });
      { const w = Math.min(220, measure(String(text), 23)); addTarget(String(text), clamp(x - w / 2, box.x, W - w), y - 14, w, 24, { kind: "text", auto: true }); }
    }
  }
  setDiagram("sketch", box, anchors, { edges });
}

/* ---------- flow & compare ---------- */
async function drawFlow(it, ms) {
  const items = (it.items || it.steps || []).slice(0, 5).map((x) => (typeof x === "object" && x ? x.label ?? x.name ?? "" : String(x)));
  if (!items.length) return;
  const box = await placeDiagram(150);
  const n = items.length, gap = 36, bw = (box.w - gap * (n - 1)) / n, y = box.y + 30, bh = 86;
  const anchors = [], edges = [];
  for (let i = 0; i < n; i++) {
    const x = box.x + i * (bw + gap), col = PAL[i % PAL.length];
    addObs(x, y, bw, bh);
    await drawRough("rectangle", [x, y, bw, bh], { stroke: col, roughness: 1.3, fill: TINT[col], fillStyle: "solid", strokeWidth: 2 }, clamp(ms * 0.1, 200, 450));
    const L = wrap(items[i], bw - 16, 24, 2, 14);
    const th = L.lines.length * (L.size + 2);
    await Promise.all(L.lines.map((ln, k) => writeText(ln, x + bw / 2, y + bh / 2 - th / 2 + (k + 0.78) * (L.size + 2), L.size, C.ink, 260, "middle").done));
    anchors.push({ name: items[i], x: x + bw / 2, y, r: 3 });
    addTarget(items[i], x, y, bw, bh, { kind: "item", auto: true });
    if (i < n - 1) { await animateStrokes(arrowNode(x + bw + 4, y + bh / 2, x + bw + gap - 4, y + bh / 2, { width: 2, head: 9 }), 200); edges.push([x + bw / 2, y + bh / 2, x + bw + gap + bw / 2, y + bh / 2]); }
  }
  setDiagram("flow", box, anchors, { edges });
}
async function drawCompare(it, ms) {
  const sides = [it.left || {}, it.right || {}].map((s) => (typeof s === "string" ? { title: s, items: [] } : { title: String(s.title ?? s.name ?? ""), items: (Array.isArray(s.items) ? s.items : []).slice(0, 6).map(String) }));
  const rows = Math.max(1, ...sides.map((s) => s.items.length));
  const h = Math.min(REG.h, 62 + 34 * rows);
  const box = await placeDiagram(h);
  const half = box.w / 2; const anchors = [];
  for (let s = 0; s < 2; s++) {
    const x = box.x + s * half + 14, col = PAL[s];
    const t = fit(sides[s].title, half - 30, 30, 16);
    await writeText(t.text, x, box.y + 32, t.size, col, 300).done;
    anchors.push({ name: sides[s].title, x: x + measure(t.text, t.size) + 6, y: box.y + 22, r: 3 });
    addTarget(sides[s].title, x, box.y + 32 - t.size * 0.8, measure(t.text, t.size), t.size, { kind: "title", auto: true });
    for (let i = 0; i < sides[s].items.length; i++) { const f = fit("• " + sides[s].items[i], half - 34, 23, 13); await writeText(f.text, x + 4, box.y + 70 + i * 34, f.size, C.ink, clamp(ms * 0.07, 150, 350)).done; addTarget(sides[s].items[i], x + 4, box.y + 70 + i * 34 - f.size * 0.8, measure(f.text, f.size), f.size, { kind: "item", auto: true }); }
  }
  await drawRough("line", [box.x + half, box.y + 6, box.x + half, box.y + h - 6], { stroke: C.grey }, 260);
  setDiagram("compare", box, anchors);
}

/* ---------- named targets & pencil marks ----------
   Everything drawn registers named boxes so the tutor can point at "Hidden", "nucleus", "b", "2,3"... */
C.mark = "#e5306b";
let TSEQ = 0;
function addTarget(name, x, y, w, h, o = {}) {
  if (!page || name == null || String(name).trim() === "" || ![x, y, w, h].every(isFinite)) return;
  page.targets.push({ name: String(name).trim(), x, y, w: Math.max(4, w), h: Math.max(4, h), kind: o.kind || "part", alias: (o.alias || []).map((a) => String(a).toLowerCase()), auto: !!o.auto, seq: ++TSEQ, page, hook: o.hook, text: !!o.text || o.kind === "text" || o.kind === "term" || o.kind === "item" || o.kind === "formula" });
}
// Formula terms: each symbol run gets its own box (measured in the same font), short runs like "Wx" also per letter
function registerFormula(text, drawnW, cx, baseY, size) {
  const full = measure(text, size) || 1, k = drawnW / full, x0 = cx - drawnW / 2, top = baseY - size * 0.78, h = size * 0.98;
  addTarget(text, x0, top, drawnW, h, { kind: "formula", alias: ["formula", "equation", "the formula", "the equation"] });
  const re = /[A-Za-z0-9_.]+|[^\sA-Za-z0-9_.]/g; let m;
  while ((m = re.exec(text))) {
    const tok = m[0], tx = x0 + measure(text.slice(0, m.index), size) * k, tw = measure(tok, size) * k;
    if (/^[=+\-*/×·()[\]{},.]$/.test(tok)) continue;
    addTarget(tok, tx - 2, top, tw + 4, h, { kind: "term" });
    if (/^[A-Za-zα-ω]{2,3}$/.test(tok)) for (let i = 0; i < tok.length; i++) {
      const sx = x0 + measure(text.slice(0, m.index + i), size) * k, sw = measure(tok[i], size) * k;
      addTarget(tok[i], sx - 2, top, sw + 4, h, { kind: "term" });
    }
  }
}
const toks = (s) => String(s || "").toLowerCase().split(/[^a-z0-9σα-ω]+/).filter((w) => w && !GENERIC.has(w));
const normName = (s) => String(s ?? "").toLowerCase().replace(/[“”"'`]/g, "").replace(/\s+/g, " ").trim();
const PART_WORDS = /\b(the|a|an|layer|layers|node|nodes|neuron|neurons|term|cell|part|shape|bar|item|box|circle|value|entry)\b/g;
function resolveTarget(q) {
  if (!page) return null;
  // newest first: this column, then this section's columns, then everything on the canvas
  const cur = page.targets.slice().reverse();
  const sec = PAGES.filter((p) => p !== page && p.section === page.section).flatMap((p) => p.targets).reverse();
  const rest = PAGES.filter((p) => p !== page && p.section !== page.section).flatMap((p) => p.targets).reverse();
  const list = cur.concat(sec, rest);
  const raw = String(q ?? "").trim(), n = normName(raw);
  if (raw && list.length) {
    let t = list.find((t) => t.name === raw) || list.find((t) => normName(t.name) === n);
    if (t) return t;
    const cell = n.match(/^(?:cell\s*)?[[(]?\s*(\d+)\s*[, ]\s*(\d+)\s*[\])]?$/);
    if (cell) { t = list.find((t) => t.name === `${cell[1]},${cell[2]}`); if (t) return t; }
    t = list.find((t) => t.alias.includes(n)); if (t) return t;
    const n2 = n.replace(PART_WORDS, " ").replace(/\s+/g, " ").trim();
    if (n2 && n2 !== n) { t = list.find((t) => normName(t.name) === n2) || list.find((t) => t.alias.includes(n2)); if (t) return t; }
    // fuzzy: shared words (prefix-tolerant: "hidden" ~ "Hidden 2", "electrons" ~ "electron")
    const qw = toks(raw); let best = null, bs = 0;
    if (qw.length) for (const t of list) {
      const tw = toks(t.name); let hit = 0;
      for (const w of tw) if (qw.some((x) => x === w || (w.length > 3 && x.length > 3 && (x.startsWith(w) || w.startsWith(x))))) hit++;
      let sc = hit * 2 - (tw.length - hit) * 0.6 + (t.alias.some((a) => qw.includes(a)) ? 1 : 0);
      if (t.kind === "diagram") sc -= 0.5;
      if (sc > bs + 1e-9) { bs = sc; best = t; }
    }
    if (best && bs >= 1) return best;
  }
  const d = page.diagram; // fallback: the most recent diagram
  if (d) return { name: d.kind, x: d.box.x, y: d.box.y, w: d.box.w, h: d.box.h, kind: "diagram", fallback: true };
  return list[0] ? { ...list[0], fallback: true } : null;
}
function seeded(str) { let h = 2166136261; for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296; }
function smoothPath(pts) {
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; d += ` Q${pts[i][0].toFixed(1)},${pts[i][1].toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)}`; }
  const L = pts.at(-1); return d + ` L${L[0].toFixed(1)},${L[1].toFixed(1)}`;
}
// The strokes for one mark, as path strings drawn in order
function markStrokes(style, t, R) {
  const cx = t.x + t.w / 2, cy = t.y + t.h / 2, M = 5;
  if (style === "underline") {
    const y = Math.min(H - 6, t.y + t.h + 6), x1 = Math.max(M, t.x - 6), x2 = Math.min(W - M, t.x + t.w + 8), pts = [];
    for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push([x1 + (x2 - x1) * u, y + Math.sin(u * Math.PI * 3 + R() * 2) * 2.2 - u * 2]); }
    return [smoothPath(pts)];
  }
  if (style === "strike") {
    const x1 = t.x - 4, x2 = t.x + t.w + 4, y1 = t.y + t.h * 0.75, y2 = t.y + t.h * 0.25;
    return [`M${x1},${y1} Q${(x1 + x2) / 2},${(y1 + y2) / 2 + 3} ${x2},${y2}`, `M${x1},${y2 + 2} Q${(x1 + x2) / 2},${(y1 + y2) / 2 - 3} ${x2},${y1 - 2}`];
  }
  if (style === "tick") {
    const s = clamp(t.h * 0.6, 14, 26), left = t.x + t.w + 10 + 1.9 * s > W - M;
    const x = left ? t.x - 12 - 1.9 * s : t.x + t.w + 10, y = cy;
    return [`M${x},${y} Q${x + s * 0.3},${y + s * 0.35} ${x + s * 0.55},${y + s * 0.7} Q${x + s * 1.1},${y - s * 0.2} ${x + s * 1.9},${y - s * 0.95}`];
  }
  if (style === "arrow") {
    const fromRight = t.x + t.w + 90 < W - M, ty = Math.max(t.y + 4, Math.min(cy, t.y + 18));
    const ex = fromRight ? t.x + t.w + 6 : t.x - 6, ey = t.y > 60 ? ty - 4 : ty;
    const sx = clamp(fromRight ? ex + 70 : ex - 70, M, W - M), sy = clamp(t.y > 60 ? ey - 52 : ey + 52, M, H - M);
    const qx = (sx + ex) / 2 + (fromRight ? 12 : -12), qy = (sy + ey) / 2 + 10;
    const a = Math.atan2(ey - qy, ex - qx), hd = 13;
    return [`M${sx},${sy} Q${qx},${qy} ${ex},${ey}`, `M${(ex - hd * Math.cos(a - 0.45)).toFixed(1)},${(ey - hd * Math.sin(a - 0.45)).toFixed(1)} L${ex},${ey} L${(ex - hd * Math.cos(a + 0.45)).toFixed(1)},${(ey - hd * Math.sin(a + 0.45)).toFixed(1)}`];
  }
  if (style === "box") {
    const p = 7, x1 = Math.max(M, t.x - p), y1 = Math.max(M, t.y - p), x2 = Math.min(W - M, t.x + t.w + p), y2 = Math.min(H - M, t.y + t.h + p), j = () => (R() - 0.5) * 3;
    return [`M${x1 + 6},${y1 + j()} L${x2 + j()},${y1 + j()} L${x2 + j()},${y2 + j()} L${x1 + j()},${y2 + j()} L${x1 + j()},${y1 - 4} L${x1 + 18},${y1 + j() - 1}`];
  }
  // circle: a loose hand-drawn loop with overshoot, so the end runs past the start ("rounding it off")
  // round things (neurons, nodes, layers of circles) need little slack; boxy things (text, cells) need room for corners
  const round = ["layer", "neuron", "node", "shape", "set", "diagram", "weight", "region", "figpart"].includes(t.kind);
  let rx = round ? (t.w / 2) * 1.12 + 10 : (t.w / 2) * 1.14 + 9, ry = round ? (t.h / 2) * 1.06 + 10 : (t.h / 2) * 1.4 + 8;
  if (!round && t.w > 3 * t.h) ry = Math.max(ry, t.h / 2 + 12);
  rx = Math.max(t.w / 2 + 5, Math.min(rx, cx - M, W - M - cx)); ry = Math.max(t.h / 2 + 4, Math.min(ry, cy - M, H - M - cy));
  const a0 = -2.35 + (R() - 0.5) * 0.5, sweep = 2 * Math.PI + 0.55 + R() * 0.25, tilt = (R() - 0.5) * 0.1, ph = R() * 6, N = 64, pts = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, a = a0 + sweep * u, sc = 0.97 + 0.08 * u + 0.025 * Math.sin(a * 2 + ph);
    const ex = rx * sc * Math.cos(a), ey = ry * sc * Math.sin(a);
    pts.push([cx + ex * Math.cos(tilt) - ey * Math.sin(tilt), cy + ex * Math.sin(tilt) + ey * Math.cos(tilt)]);
  }
  return [smoothPath(pts)];
}
const HL = ["#ffd84d", "#9be7a8", "#ffb3c7", "#a8d4ff"];
const MARK_STYLES = { auto: "auto", highlight: "highlight", highlighter: "highlight", swipe: "highlight", marker: "highlight", strike: "strike", cross: "strike", crossout: "strike", cross_out: "strike", erase: "strike", circle: "circle", ring: "circle", round: "circle", loop: "circle", ellipse: "circle", underline: "underline", line: "underline", tick: "tick", check: "tick", checkmark: "tick", arrow: "arrow", point: "arrow", pointer: "arrow", box: "box", rect: "box", rectangle: "box", square: "box" };
const markStyle = (s) => MARK_STYLES[String(s || "").toLowerCase().trim()] || "circle";
// Pencil glides to the target and marks it, stroke by stroke. Returns the target used (or null).
async function drawMark(spec = {}, o = {}) {
  if (!rc || !page) return null;
  const t = spec.ref && spec.ref.page ? spec.ref : resolveTarget(spec.target ?? spec.text ?? spec.name);
  if (!t) return null;
  const tp = t.page || page;
  for (const m of ALL_MARKS) { if (m.dataset.style === "highlight") continue; m.style.transition = "opacity .45s ease"; m.style.opacity = "0.3"; }
  let style = markStyle(spec.style); const light = !!(o.light || spec.light);
  if (style === "auto") style = t.text && t.h < 44 ? "highlight" : "circle";
  if (style === "highlight" && (t.h > 54 || t.w > W - 60)) style = t.h > 54 ? "circle" : "underline";
  if (t.hook) { try { t.hook(style); } catch (e) { console.warn("mark hook", e); } }
  const g = el("g", { class: "mark", "data-target": t.name, "data-style": style }, tp.g); tp.marks.push(g); ALL_MARKS.push(g);
  if (typeof camFocus === "function") camFocus(tp.ox + t.x, tp.oy + t.y, t.w, t.h);
  const R = seeded(t.name + ALL_MARKS.length);
  if (style === "highlight") {
    const col = HL[(ALL_MARKS.length) % HL.length];
    for (const d of markStrokes("underline", { ...t, y: t.y - t.h * 0.55 }, R)) el("path", { d, fill: "none", stroke: col, "stroke-width": Math.max(10, t.h * 0.95), "stroke-linecap": "round", opacity: 0.42, style: "mix-blend-mode:multiply" }, g);
    g.style.mixBlendMode = "multiply"; // on top of cards, but the ink shows through
  } else for (const d of markStrokes(style, t, R)) el("path", { d, fill: "none", stroke: style === "strike" ? C.orange : C.mark, "stroke-width": light ? 2.2 : 3.2, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: light ? 0.62 : 0.95 }, g);
  const ms = REDUCED() ? 0 : o.ms || (style === "circle" ? 780 : style === "arrow" ? 620 : 520);
  if (!ms) { // reduced motion: mark appears at once, pencil jumps to it
    const ps = [...g.querySelectorAll("path")], last = ps.at(-1); let end = { x: t.x + t.w, y: t.y + t.h };
    try { const L = last.getTotalLength(), p = last.getPointAtLength(L); end = { x: p.x, y: p.y }; } catch {}
    penRun(() => end, 0, { hold: 1600, force: true, off: { x: tp.ox, y: tp.oy } });
    return t;
  }
  await animateStrokes(g, ms, false, { hold: 1600, force: true, off: { x: tp.ox, y: tp.oy } });
  return t;
}
// Targets whose names the narration mentions (for steps without an explicit mark)
function mentionedTargets(say, maxSeq = Infinity) {
  if (!page) return [];
  const text = " " + String(say || "").toLowerCase() + " ", out = [], seen = new Set();
  const pool = PAGES.filter((p) => p.section === page.section).flatMap((p) => p.targets).reverse();
  for (const t of pool) {
    if (!t.auto || t.seq > maxSeq) continue;
    const nm = normName(t.name);
    if (seen.has(nm) || nm.length < 3 || (/^\d+$/.test(nm) && nm.length < 2)) continue;
    const esc = nm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const m = new RegExp(`(^|[^a-z0-9])${esc}(?:s|es)?(?=[^a-z0-9]|$)`).exec(text);
    if (!m) continue;
    seen.add(nm); out.push({ t, pos: m.index + m[1].length - 1 });
  }
  return out.sort((a, b) => a.pos - b.pos);
}
async function drawMarkItem(it) { await drawMark(it); }

/* ---------- dispatcher ---------- */
const RENDER = { heading: drawHeading, point: drawPoint, formula: drawFormula, highlight: drawHighlight, label: drawLabel, signal: drawSignal,
  network: drawNetwork, tree: drawTree, graph: drawGraph, plot: drawPlot, matrix: drawMatrix, bars: drawBars, cycle: drawCycle, stack: drawStack,
  venn: drawVenn, sketch: drawSketch, flow: drawFlow, compare: drawCompare, mark: drawMarkItem, figure: drawFigure };
const DIAGRAMS = new Set(["figure", "network", "tree", "graph", "plot", "matrix", "bars", "cycle", "stack", "venn", "sketch"]);
function describe(item) {
  const { type, ...rest } = item; let s = "";
  try { s = JSON.stringify(rest); } catch {}
  return type + " " + s.slice(0, 160);
}
async function draw(item, ms = 2500) {
  if (!item) return;
  const f = RENDER[item.type]; if (!f) return;
  if (!rc) initBoard();
  boardText.push(describe(item)); if (boardText.length > 14) boardText.shift();
  await f(item, clamp(ms, 900, 5000));
}
