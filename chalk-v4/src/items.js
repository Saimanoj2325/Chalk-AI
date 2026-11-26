/* ================= v4 board items: notebook text, chains, tables, MCQ cards, fractions, worked solutions,
   number lines, flowcharts, free diagrams, timelines, callouts, recaps. All validated before drawing. ================= */
const S = { body: 24, small: 19, lh: 1.32 };
function withUIFont(fn) { measureEl.style.fontFamily = "Inter, system-ui, sans-serif"; try { return fn(); } finally { measureEl.style.fontFamily = ""; } }
const strList = (a, n = 8) => (Array.isArray(a) ? a : typeof a === "string" ? a.split(/\n|;|•/) : []).map((x) => (x && typeof x === "object" ? x.text ?? x.label ?? x.name ?? "" : String(x ?? ""))).map((x) => x.trim()).filter(Boolean).slice(0, n);
// *key term* in board text: drawn plain, underlined in blue and registered as a target the tutor can highlight
function richLayout(text, maxW, size, maxLines = 3, min = 16) {
  const terms = []; const plain = String(text ?? "").replace(/\*\*?([^*]{1,60})\*\*?/g, (m, t) => { terms.push(t.trim()); return t; }).replace(/\s+/g, " ").trim();
  const L = wrap(plain, maxW, size, maxLines, min);
  return { ...L, terms, plain };
}
async function writeRich(L, x, y0, color, ms, parent, o = {}) {
  const lh = L.size * S.lh; let maxw = 0; const nodes = [];
  for (let i = 0; i < L.lines.length; i++) {
    const y = y0 + L.size * 0.9 + i * lh;
    const w = writeText(L.lines[i], x, y, L.size, color, Math.max(160, (ms * 0.8) / L.lines.length), "start", parent); await w.done;
    nodes.push(w.node); const tw = textW(w.node); maxw = Math.max(maxw, tw);
    const k = tw / (measure(L.lines[i], L.size) || 1);
    for (const term of L.terms) {
      const at = L.lines[i].toLowerCase().indexOf(term.toLowerCase()); if (at < 0) continue;
      const tx = x + measure(L.lines[i].slice(0, at), L.size) * k, tww = measure(term, L.size) * k;
      addTarget(term, tx, y - L.size * 0.8, tww, L.size, { kind: "item", auto: true, text: true });
      if (o.underline !== false) await drawRough("line", [tx, y + 5, tx + tww, y + 4], { stroke: C.blue, strokeWidth: 1.6, roughness: 1.2 }, 140);
    }
  }
  return { w: maxw, h: L.lines.length * lh, nodes };
}
const richH = (L) => L.lines.length * L.size * S.lh;

async function drawTitle(it, ms) {
  const f = fit(it.text || "Lesson", W - 80, 46, 26);
  const sc = it.scope ? richLayout("Scope: " + it.scope, W - 80, 22, 3, 16) : null;
  const b = await placeBlock(70 + (sc ? richH(sc) + 16 : 0));
  const w = writeText(f.text, b.x, b.y + 46, f.size, C.purple, ms * 0.5); await w.done; w.node.setAttribute("font-weight", 700);
  addTarget(f.text, b.x, b.y + 46 - f.size * 0.8, textW(w.node), f.size, { kind: "text", alias: ["title"] });
  if (sc) await writeRich(sc, b.x, b.y + 66, C.ink, ms * 0.4);
}
async function drawSubheading(it, ms) {
  const f = fit(it.text, W - 80, 28, 18);
  const b = await placeBlock(46);
  const w = writeText(f.text, b.x, b.y + 32, f.size, C.ink, ms * 0.4); await w.done; w.node.setAttribute("font-weight", 700);
  addTarget(f.text, b.x, b.y + 32 - f.size * 0.8, textW(w.node), f.size, { kind: "text", auto: f.text.length < 30 });
}
async function drawRichPoint(it, ms) {
  const L = richLayout(it.text, W - 80 - 30, it.size || S.body, 3, 17);
  const b = await placeBlock(richH(L) + 12);
  const color = it.color ? NAMED[it.color] || C.ink : C.ink;
  el("circle", { cx: b.x + 10, cy: b.y + L.size * 0.62, r: 3.6, fill: C.ink });
  const r = await writeRich(L, b.x + 26, b.y, color, ms);
  addTarget(L.plain, b.x, b.y + L.size * 0.1, r.w + 28, r.h - 2, { kind: "text", alias: ["point"] });
}
async function drawBullets(it, ms) {
  const items = strList(it.items ?? it.points ?? it.bullets, 7); if (!items.length) return;
  const head = it.title ? fit(it.title, W - 80, 26, 17) : null;
  const Ls = items.map((t) => richLayout(t, W - 80 - 30, it.size || S.body - 1, 3, 16));
  const h = (head ? 40 : 0) + Ls.reduce((a, L) => a + richH(L) + 10, 0);
  if (h > BOTTOM - 40) { const half = Math.ceil(items.length / 2); await drawBullets({ ...it, items: items.slice(0, half) }, ms / 2); return drawBullets({ ...it, title: null, items: items.slice(half) }, ms / 2); }
  const b = await placeBlock(h + 6);
  let y = b.y;
  if (head) { const w = writeText(head.text, b.x, y + 28, head.size, it.titleColor || C.ink, 300); await w.done; w.node.setAttribute("font-weight", 700); addTarget(head.text, b.x, y + 28 - head.size * 0.8, textW(w.node), head.size, { kind: "text", auto: true }); y += 40; }
  for (let i = 0; i < Ls.length; i++) {
    const L = Ls[i];
    el("circle", { cx: b.x + 10, cy: y + L.size * 0.62, r: 3.4, fill: C.ink });
    const r = await writeRich(L, b.x + 26, y, C.ink, (ms * 0.9) / Ls.length);
    addTarget(L.plain, b.x + 26, y + L.size * 0.1, r.w, r.h - 2, { kind: "item", auto: L.plain.length <= 28, text: true });
    y += richH(L) + 10;
  }
}
async function drawRecap(it, ms) {
  const items = strList(it.items ?? it.points ?? (it.text ? [it.text] : []), 6);
  if (!items.length) return;
  return drawBullets({ ...it, items, title: it.title || "Recap", titleColor: C.blue }, ms);
}
// A → B → C written inline, wrapping onto more lines; every link is a target
async function drawChain(it, ms) {
  const items = strList(it.items ?? it.steps ?? it.chain, 9); if (!items.length) return;
  const size = it.size || 26, aw = 30, maxX = W - 40;
  let f = items.map((t) => fit(t, W - 80 - aw, size, 16));
  const head = it.title ? fit(it.title, W - 80, 22, 16) : null;
  const rows = []; let row = [], x = 40;
  for (const t of f) { const w = measure(t.text, t.size); if (row.length && x + w > maxX) { rows.push(row); row = []; x = 40 + aw; } row.push({ ...t, w, x }); x += w + aw + 8; }
  if (row.length) rows.push(row);
  const lh = size * 1.45, h = (head ? 30 : 0) + rows.length * lh + 10;
  const b = await placeBlock(h);
  let y = b.y + (head ? 30 : 0);
  if (head) { const w = writeText(head.text, b.x, b.y + 22, head.size, C.ink, 220); await w.done; w.node.setAttribute("font-weight", 700); }
  const per = clamp((ms * 0.9) / items.length, 160, 600); let first = true; const anchors = [];
  for (const r of rows) {
    const by = y + size * 0.95;
    for (const c of r) {
      if (!first) { const ax = c.x - aw - 4; await animateStrokes(arrowNode(ax, by - size * 0.32, ax + aw - 4, by - size * 0.32, { width: 1.7, head: 8 }), 140); }
      const w = writeText(c.text, c.x, by, c.size, C.ink, per); await w.done;
      addTarget(c.text, c.x, by - c.size * 0.8, textW(w.node), c.size, { kind: "item", auto: true, text: true });
      anchors.push({ name: c.text, x: c.x + c.w / 2, y: by - c.size, r: 3 });
      first = false;
    }
    y += lh;
  }
}
// Tables: column widths from content, wrapped cells, tinted header; cells are targets "r,c" and by text
async function drawTable(it, ms) {
  let cols = strList(it.columns ?? it.headers ?? it.header, 6);
  let rows = (Array.isArray(it.rows) ? it.rows : Array.isArray(it.data) ? it.data : []).slice(0, 9).map((r) => (Array.isArray(r) ? r : r && typeof r === "object" ? Object.values(r) : [r]).map((c) => String(c ?? "")));
  if (!cols.length && rows.length > 1) { cols = rows[0]; rows = rows.slice(1); }
  const n = Math.max(cols.length, ...rows.map((r) => r.length), 1); if (!rows.length && !cols.length) return;
  cols = Array.from({ length: n }, (_, i) => cols[i] || ""); rows = rows.map((r) => Array.from({ length: n }, (_, i) => r[i] ?? ""));
  const size = n > 4 ? 16 : 18, pad = 8, total = W - 80;
  const need = cols.map((c, i) => Math.max(measure(c, size) + 2 * pad, ...rows.map((r) => Math.min(220, measure(r[i], size) + 2 * pad))));
  const sum = need.reduce((a, b) => a + b, 0);
  const cw = need.map((w) => Math.max(60, (w / sum) * total)); const k = total / cw.reduce((a, b) => a + b, 0); for (let i = 0; i < n; i++) cw[i] *= k;
  const cellL = (t, i) => wrap(t, cw[i] - 2 * pad, size, 3, 13);
  const headL = cols.map(cellL), bodyL = rows.map((r) => r.map(cellL));
  const rh = (Ls) => Math.max(...Ls.map((L) => L.lines.length)) * (Ls[0].size + 4) + 14;
  const hh = cols.some(Boolean) ? rh(headL) : 0, rhs = bodyL.map(rh);
  const title = it.title || it.label ? fit(it.title || it.label, total, 21, 15) : null;
  const H0 = (title ? 30 : 0) + hh + rhs.reduce((a, b) => a + b, 0) + 8;
  const b = await placeBlock(Math.min(H0, BOTTOM - 30) + 8);
  let y = b.y;
  if (title) { const w = writeText(title.text, b.x, y + 20, title.size, C.ink, 220); await w.done; w.node.setAttribute("font-weight", 700); y += 30; }
  const x0 = b.x, tw = cw.reduce((a, b) => a + b, 0), th = hh + rhs.reduce((a, b) => a + b, 0);
  el("rect", { x: x0, y, width: tw, height: th, rx: 8, fill: "#fff", stroke: "#d9d6cc", "stroke-width": 1.2 });
  if (hh) el("rect", { x: x0 + 0.6, y: y + 0.6, width: tw - 1.2, height: hh, rx: 7, fill: "#f1efe6" });
  addObs(x0, y, tw, th);
  const g = el("g", {});
  let yy = y + hh; for (const r of rhs.slice(0, -1)) { yy += r; g.appendChild(rc.line(x0, yy, x0 + tw, yy, { stroke: "#c9c5b8", strokeWidth: 1, roughness: 0.5 })); }
  if (hh) g.appendChild(rc.line(x0, y + hh, x0 + tw, y + hh, { stroke: "#a9a496", strokeWidth: 1.3, roughness: 0.5 }));
  let xx = x0; for (const w of cw.slice(0, -1)) { xx += w; g.appendChild(rc.line(xx, y, xx, y + th, { stroke: "#d6d2c6", strokeWidth: 1, roughness: 0.4 })); }
  await animateStrokes(g, clamp(ms * 0.15, 200, 500), true);
  const writeCell = async (L, cx, cy, bold, name, alias) => {
    for (let i = 0; i < L.lines.length; i++) { const w = writeText(L.lines[i], cx + pad, cy + 7 + L.size * 0.9 + i * (L.size + 4), L.size, C.ink, 120); if (bold) w.node.setAttribute("font-weight", 700); await w.done; }
    const ww = Math.max(...L.lines.map((l) => measure(l, L.size)));
    if (name) addTarget(name, cx + pad - 2, cy + 6, ww + 4, L.lines.length * (L.size + 4), { kind: "item", auto: name.length > 2 && name.length < 32, alias, text: true });
  };
  let cx = x0; for (let i = 0; i < n; i++) { if (hh) await writeCell(headL[i], cx, y, true, cols[i], ["column " + (i + 1)]); cx += cw[i]; }
  let cy = y + hh;
  for (let r = 0; r < rows.length; r++) {
    cx = x0;
    for (let i = 0; i < n; i++) { await writeCell(bodyL[r][i], cx, cy, i === 0, rows[r][i], [`${r + 1},${i + 1}`]); addTarget(`${r + 1},${i + 1}`, cx, cy, cw[i], rhs[r], { kind: "cell" }); cx += cw[i]; }
    addTarget("row " + (r + 1), x0, cy, tw, rhs[r], { kind: "row", alias: [String(rows[r][0]).toLowerCase() + " row"] });
    cy += rhs[r];
  }
  addTarget(title ? title.text : "table", x0, y, tw, th, { kind: "diagram", alias: ["table"] });
}
// Inline multiple-choice card: clickable options, ✓ / ✗ states. The app awaits it._wait().
async function drawMcq(it, ms) {
  const opts = strList(it.options ?? it.choices, 4); if (opts.length < 2 || !it.q) return drawRichPoint({ text: String(it.q || "Question") }, ms);
  const cardW = W - 80, inner = cardW - 36;
  const Q = wrap(it.q, inner, 23, 4, 16);
  const OL = withUIFont(() => opts.map((o) => wrap(o, inner - 48, 15, 3, 12)));
  const oh = OL.map((L) => L.lines.length * (L.size + 5) + 18);
  const tag = it.tag || "Check yourself";
  const h = 34 + Q.lines.length * (Q.size + 5) + 12 + oh.reduce((a, b) => a + b + 8, 0) + 10;
  const b = await placeBlock(h + 12);
  const card = el("g", { class: "mcq" });
  el("rect", { x: b.x, y: b.y, width: cardW, height: h, rx: 14, fill: "#fff", stroke: "#e2dfd6", "stroke-width": 1.3, filter: "url(#cardShadow)" }, card);
  addObs(b.x, b.y, cardW, h);
  smallText(tag.toUpperCase(), b.x + 18, b.y + 24, 12, C.orange, "start", card).setAttribute("class", "ui");
  let y = b.y + 34;
  for (let i = 0; i < Q.lines.length; i++) { const w = writeText(Q.lines[i], b.x + 18, y + Q.size * 0.9 + i * (Q.size + 5), Q.size, C.ink, (ms * 0.5) / Q.lines.length, "start", card); await w.done; }
  addTarget(it.q, b.x + 18, y, inner, Q.lines.length * (Q.size + 5), { kind: "text", alias: ["question"] });
  y += Q.lines.length * (Q.size + 5) + 12;
  const boxes = [];
  let resolveFn = null; let picked = new Promise((r) => (resolveFn = r)); const tried = new Set();
  for (let k = 0; k < opts.length; k++) {
    const og = el("g", { class: "clickable opt", "data-k": k, role: "button", tabindex: 0, "aria-label": `Option ${k + 1}: ${opts[k]}` }, card);
    const r = el("rect", { x: b.x + 14, y, width: cardW - 28, height: oh[k], rx: 9, fill: "#fff", stroke: "#dedad0", "stroke-width": 1.2 }, og);
    const badge = el("text", { x: b.x + 32, y: y + 13 + OL[k].size * 0.9, "font-size": 15, fill: C.grey, "text-anchor": "middle", class: "ui" }, og); badge.textContent = k + 1;
    for (let i = 0; i < OL[k].lines.length; i++) { const t = el("text", { x: b.x + 52, y: y + 10 + OL[k].size * 0.95 + i * (OL[k].size + 5), "font-size": OL[k].size, fill: C.ink, class: "ui" }, og); t.textContent = OL[k].lines[i]; }
    og.style.opacity = 0; og.style.transition = "opacity .3s"; requestAnimationFrame(() => requestAnimationFrame(() => (og.style.opacity = 1)));
    addTarget(opts[k], b.x + 14, y, cardW - 28, oh[k], { kind: "option", alias: ["option " + (k + 1), "choice " + (k + 1)] });
    og.addEventListener("click", (e) => { e.stopPropagation(); if (!tried.has(k)) resolveFn(k); });
    og.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && !tried.has(k)) { e.preventDefault(); resolveFn(k); } });
    boxes.push({ og, r, badge, y, h: oh[k] });
    y += oh[k] + 8;
    await sleep(80);
  }
  const answer = clamp(parseInt(it.answer, 10) || 0, 0, opts.length - 1);
  it._card = {
    options: opts, answer, card,
    wait: () => picked,
    pick: (k) => { if (!tried.has(k)) resolveFn(k); },
    // a wrong first pick: cross it out, keep the card open for one more try (the hint is spoken meanwhile)
    retry: (k) => { tried.add(k); const bx = boxes[k]; if (bx) { bx.r.setAttribute("fill", "#fde8e6"); bx.r.setAttribute("stroke", "#ee9a91"); bx.badge.textContent = "✗"; bx.badge.setAttribute("fill", "#c53030"); bx.og.classList.remove("clickable"); bx.og.style.opacity = 0.55; } picked = new Promise((r) => (resolveFn = r)); },
    reveal: (k) => {
      card.classList.add("answered");
      boxes.forEach((bx, i) => { bx.og.classList.remove("clickable"); bx.og.style.cursor = "default"; });
      const mark = (i, ok) => { const bx = boxes[i]; bx.r.setAttribute("fill", ok ? "#e7f5ea" : "#fde8e6"); bx.r.setAttribute("stroke", ok ? "#86c79a" : "#ee9a91"); bx.badge.textContent = ok ? "✓" : "✗"; bx.badge.setAttribute("fill", ok ? C.green : "#c53030"); bx.badge.setAttribute("font-size", 18); };
      if (k >= 0 && k !== answer) mark(k, false);
      if (k >= 0) mark(answer, true);
      if (k < 0) boxes.forEach((bx) => (bx.og.style.opacity = 0.6));
    },
  };
}
// Fractions written as real stacked fractions: "Diffusion rate ∝ Surface area × ΔP / Membrane thickness"
function splitFraction(text) {
  const t = String(text || "");
  const rel = t.match(/\s(=|∝|≈|∼|→)\s/);
  const lhs = rel ? t.slice(0, rel.index).trim() : "", op = rel ? rel[1] : "", rhs = rel ? t.slice(rel.index + rel[0].length).trim() : t.trim();
  let depth = 0, at = -1;
  for (let i = 0; i < rhs.length; i++) { const c = rhs[i]; if (c === "(") depth++; else if (c === ")") depth--; else if (c === "/" && depth === 0 && rhs[i - 1] === " " && rhs[i + 1] === " ") { at = i; break; } }
  if (at < 0) return null;
  const strip = (s) => s.trim().replace(/^\((.*)\)$/, "$1");
  return { lhs, op, num: strip(rhs.slice(0, at)), den: strip(rhs.slice(at + 1)) };
}
async function drawFraction(it, ms, fr) {
  const size = 30, b = await placeBlock(118);
  const lhsT = fr.lhs ? fr.lhs + " " + fr.op + " " : "";
  let lw = measure(lhsT, size), nw = measure(fr.num, size - 2), dw = measure(fr.den, size - 2);
  let fw = Math.max(nw, dw) + 16, total = lw + fw;
  let sc = Math.min(1, (b.w - 20) / total); const s1 = Math.max(16, size * sc), s2 = Math.max(15, (size - 2) * sc);
  lw = measure(lhsT, s1); nw = measure(fr.num, s2); dw = measure(fr.den, s2); fw = Math.max(nw, dw) + 16; total = lw + fw;
  const x0 = b.x + (b.w - total) / 2, mid = b.y + 62, fx = x0 + lw;
  const gate = it._gate || (async () => {});
  const color = C.blue;
  if (lhsT) { await gate(0, 3); await writeText(lhsT.trim(), x0, mid + s1 * 0.32, s1, color, clamp(lhsT.length * 60, 200, 900)).done; registerFormula(lhsT.trim(), measure(lhsT.trim(), s1), x0 + measure(lhsT.trim(), s1) / 2, mid + s1 * 0.32, s1); }
  await gate(1, 3);
  const ncx = fx + fw / 2;
  await writeText(fr.num, ncx, mid - 12, s2, color, clamp(fr.num.length * 60, 200, 900), "middle").done; registerFormula(fr.num, nw, ncx, mid - 12, s2);
  await drawRough("line", [fx, mid, fx + fw, mid], { stroke: color, strokeWidth: 2, roughness: 0.6 }, 200);
  await gate(2, 3);
  await writeText(fr.den, ncx, mid + 14 + s2 * 0.8, s2, color, clamp(fr.den.length * 60, 200, 900), "middle").done; registerFormula(fr.den, dw, ncx, mid + 14 + s2 * 0.8, s2);
  addTarget(it.text, x0, b.y + 20, total, 90, { kind: "formula", alias: ["formula", "equation"] });
  if (it.label) smallText(it.label, b.x + b.w / 2, b.y + 14, 16, C.grey);
}
const drawFormulaV3 = drawFormula;
async function drawFormulaV4(it, ms) {
  const fr = splitFraction(it.text);
  if (fr && fr.num && fr.den) return drawFraction(it, ms, fr);
  if (it.label) { const b = await placeBlock(24); const w = writeText(fit(it.label, b.w, 20, 14).text, b.x, b.y + 20, 20, C.ink, 200); await w.done; w.node.setAttribute("font-weight", 700); }
  return drawFormulaV3(it, ms);
}
// Worked solution, textbook style: lines aligned at "=", "what we did" notes on the right, boxed answer, crossed-out terms
async function drawSolution(it, ms) {
  const raw = (Array.isArray(it.lines) ? it.lines : Array.isArray(it.steps) ? it.steps : []).slice(0, 9);
  const lines = raw.map((l) => (typeof l === "string" ? { math: l } : l && typeof l === "object" ? { math: String(l.math ?? l.text ?? l.eq ?? l.line ?? ""), note: String(l.note ?? l.why ?? l.did ?? l.explain ?? ""), box: !!(l.box || l.answer || l.final), strike: l.strike ?? l.cross ?? null } : null)).filter((l) => l && l.math.trim());
  if (!lines.length) return;
  if (it.boxLast !== false && !lines.some((l) => l.box)) lines.at(-1).box = true;
  const size = 27, lh = 46;
  const eqAt = (s) => { const m = s.match(/\s?(=|≈|∝|<|>|≤|≥)\s?/); return m ? m.index : -1; };
  const lefts = lines.map((l) => { const i = eqAt(l.math); return i < 0 ? 0 : measure(l.math.slice(0, i), size); });
  const rights = lines.map((l, k) => measure(l.math, size) - lefts[k]);
  const hasNotes = lines.some((l) => l.note);
  const mathW = Math.max(...lefts) + Math.max(...rights);
  const noteW = hasNotes ? Math.max(130, W - 80 - mathW - 40) : 0;
  const noteBelow = hasNotes && noteW < 150;
  const NL = lines.map((l) => (l.note ? wrap(l.note, noteBelow ? W - 120 : noteW, 18, 3, 13) : null));
  const rowH = lines.map((l, k) => Math.max(lh, NL[k] && !noteBelow ? NL[k].lines.length * 21 + 14 : 0) + (NL[k] && noteBelow ? NL[k].lines.length * 21 : 0));
  const title = it.title ? fit(it.title, W - 80, 22, 15) : null;
  const b = await placeBlock((title ? 30 : 0) + rowH.reduce((a, c) => a + c, 0) + 10);
  let y = b.y;
  if (title) { const w = writeText(title.text, b.x, y + 20, title.size, C.ink, 200); await w.done; w.node.setAttribute("font-weight", 700); y += 30; }
  const ax = b.x + Math.min(Math.max(...lefts), (noteBelow ? W - 80 : W - 80 - noteW - 30) * 0.5) + 6;
  for (let k = 0; k < lines.length; k++) {
    const l = lines[k], base = y + 32;
    if (it._gate) await it._gate(k, lines.length);
    const lx = Math.max(b.x, ax - lefts[k]);
    const f = fit(l.math, W - 40 - lx - (noteBelow ? 0 : noteW + 20), size, 16);
    const w = writeText(f.text, lx, base, f.size, k === lines.length - 1 && l.box ? C.ink : C.ink, clamp(f.text.length * 55, 300, 1400)); await w.done;
    const tw = textW(w.node);
    registerFormula(f.text, tw, lx + tw / 2, base, f.size);
    addTarget("line " + (k + 1), lx, base - f.size * 0.8, tw, f.size, { kind: "text", alias: ["step " + (k + 1)] });
    if (l.box) await drawRough("rectangle", [lx - 10, base - f.size - 4, tw + 20, f.size + 16], { stroke: C.orange, strokeWidth: 2.2, roughness: 1.4 }, 360);
    if (l.strike) { const st = String(l.strike), at = f.text.indexOf(st); if (at >= 0) { const sx = lx + measure(f.text.slice(0, at), f.size), sw = measure(st, f.size); await drawRough("line", [sx - 3, base - 2, sx + sw + 3, base - f.size * 0.6], { stroke: C.orange, strokeWidth: 2.2 }, 220); } }
    if (NL[k]) {
      const nx = noteBelow ? b.x + 40 : W - 40 - noteW, ny = noteBelow ? base + 10 : base - 18;
      for (let i = 0; i < NL[k].lines.length; i++) await writeText(NL[k].lines[i], nx, ny + NL[k].size + i * 21, NL[k].size, "#55607a", 160).done;
      addTarget(l.note, nx, ny + 4, noteW, NL[k].lines.length * 21, { kind: "text", alias: ["note " + (k + 1)] });
    }
    y += rowH[k];
  }
}
async function drawNumberLine(it, ms) {
  let mn = +(it.min ?? it.from ?? -5), mx = +(it.max ?? it.to ?? 5); if (!isFinite(mn) || !isFinite(mx) || mn === mx) { mn = -5; mx = 5; } if (mn > mx) [mn, mx] = [mx, mn];
  const b = await placeBlock(120), x0 = b.x + 20, x1 = b.x + b.w - 20, y = b.y + 62;
  const X = (v) => x0 + ((v - mn) / (mx - mn)) * (x1 - x0);
  await animateStrokes(arrowNode(x0 - 10, y, x1 + 14, y, { width: 2, head: 10 }), 400);
  const ticks = niceTicks(mn, mx, 10);
  for (const t of ticks) { if (t < mn - 1e-9 || t > mx + 1e-9) continue; el("line", { x1: X(t), y1: y - 7, x2: X(t), y2: y + 7, stroke: C.ink, "stroke-width": 1.5 }); smallText(fmtNum(t), X(t), y + 28, 17, C.ink); addTarget(fmtNum(t), X(t) - 8, y - 8, 16, 40, { kind: "term" }); }
  const iv = Array.isArray(it.interval) ? it.interval.map(Number) : null;
  if (iv && iv.length === 2 && iv.every(isFinite)) {
    const a = X(clamp(Math.min(...iv), mn, mx)), c = X(clamp(Math.max(...iv), mn, mx));
    await drawRough("line", [a, y - 1, c, y - 1], { stroke: C.blue, strokeWidth: 6, roughness: 0.4 }, 400);
    for (const [v, open] of [[a, it.openLeft], [c, it.openRight]]) el("circle", { cx: v, cy: y, r: 6, fill: open ? "#fff" : C.blue, stroke: C.blue, "stroke-width": 2 });
    addTarget(it.intervalLabel || "interval", a, y - 10, c - a, 20, { kind: "region", auto: !!it.intervalLabel });
  }
  const pts = (Array.isArray(it.points) ? it.points : []).slice(0, 8);
  for (let i = 0; i < pts.length; i++) {
    const p = typeof pts[i] === "number" ? { at: pts[i] } : pts[i] || {}; const v = +(p.at ?? p.value ?? p.x); if (!isFinite(v)) continue;
    const px = X(clamp(v, mn, mx)), col = PAL[i % PAL.length];
    await drawRough("circle", [px, y, 13], { fill: col, fillStyle: "solid", stroke: col }, 200);
    if (p.label) { const f = fit(String(p.label), 120, 19, 13); await writeText(f.text, px, y - 18, f.size, col, 200, "middle").done; addTarget(f.text, px - measure(f.text, f.size) / 2, y - 34, measure(f.text, f.size), 22, { kind: "item", auto: true }); }
  }
  addTarget("number line", x0, y - 12, x1 - x0, 24, { kind: "diagram" });
}
/* ---------- flowchart: layered auto-layout (mermaid-like), boxes / diamonds / ovals, labelled branches ---------- */
function normFlowchart(it) {
  const rawN = Array.isArray(it.nodes) ? it.nodes : Array.isArray(it.steps) ? it.steps : [];
  const nodes = []; const byId = new Map();
  const add = (n) => {
    if (n == null) return null;
    const o = typeof n === "object" ? n : { id: String(n), label: String(n) };
    const id = String(o.id ?? o.name ?? o.label ?? o.text ?? nodes.length).trim(); if (byId.has(id.toLowerCase())) return byId.get(id.toLowerCase());
    const label = String(o.label ?? o.text ?? o.name ?? id);
    let shape = String(o.shape ?? o.type ?? "").toLowerCase();
    if (/diamond|decision|question|if|choice/.test(shape) || /\?$/.test(label)) shape = "diamond"; else if (/oval|start|end|terminal|round|ellipse|pill/.test(shape)) shape = "oval"; else shape = "box";
    const nd = { id, label, shape, out: [], in: [] }; nodes.push(nd); byId.set(id.toLowerCase(), nd); byId.set(label.toLowerCase(), nd); return nd;
  };
  rawN.slice(0, 14).forEach(add);
  const edges = [];
  for (const e of (Array.isArray(it.edges) ? it.edges : Array.isArray(it.links) ? it.links : []).slice(0, 24)) {
    let a, b, l = "";
    if (Array.isArray(e)) [a, b, l] = e; else if (e && typeof e === "object") { a = e.from ?? e.source; b = e.to ?? e.target; l = e.label ?? e.text ?? ""; } else continue;
    if (a == null || b == null) continue;
    const A = byId.get(String(a).toLowerCase()) || (nodes.length < 14 ? add(a) : null), B = byId.get(String(b).toLowerCase()) || (nodes.length < 14 ? add(b) : null);
    if (!A || !B || A === B) continue;
    const ed = { a: A, b: B, label: String(l || "") }; edges.push(ed); A.out.push(ed); B.in.push(ed);
  }
  if (!edges.length) for (let i = 0; i + 1 < nodes.length; i++) { const ed = { a: nodes[i], b: nodes[i + 1], label: "" }; edges.push(ed); nodes[i].out.push(ed); nodes[i + 1].in.push(ed); }
  return { nodes, edges };
}
function layerFlow(nodes, edges) {
  // back edges via DFS so cycles don't break ranking
  const state = new Map(), back = new Set();
  const dfs = (n) => { state.set(n, 1); for (const e of n.out) { const s = state.get(e.b); if (s === 1) back.add(e); else if (!s) dfs(e.b); } state.set(n, 2); };
  nodes.filter((n) => !n.in.length).concat(nodes).forEach((n) => { if (!state.get(n)) dfs(n); });
  for (const n of nodes) n.rank = 0;
  for (let it = 0; it < nodes.length; it++) for (const e of edges) if (!back.has(e) && e.b.rank < e.a.rank + 1) e.b.rank = e.a.rank + 1;
  const R = Math.max(...nodes.map((n) => n.rank)) + 1, layers = Array.from({ length: R }, () => []);
  nodes.forEach((n) => layers[n.rank].push(n));
  layers.forEach((L) => L.forEach((n, i) => (n.order = i)));
  for (let pass = 0; pass < 3; pass++) for (let r = 1; r < R; r++) {
    for (const n of layers[r]) { const ps = n.in.filter((e) => !back.has(e)).map((e) => e.a.order); n.bc = ps.length ? ps.reduce((a, b) => a + b, 0) / ps.length : n.order; }
    layers[r].sort((a, b) => a.bc - b.bc).forEach((n, i) => (n.order = i));
  }
  return { layers, back };
}
async function drawFlowchart(it, ms) {
  const { nodes, edges } = normFlowchart(it); if (!nodes.length) return;
  const { layers, back } = layerFlow(nodes, edges);
  const maxPer = Math.max(...layers.map((l) => l.length)), avail = W - 80 - (back.size ? 40 : 0);
  const size = maxPer > 3 ? 16 : 19, slotW = avail / maxPer;
  for (const n of nodes) {
    const maxW = Math.min(n.shape === "diamond" ? 220 : 200, slotW - 16);
    n.L = wrap(n.label, n.shape === "diamond" ? maxW * 0.62 : maxW - 20, size, 3, 12);
    const tw = Math.max(...n.L.lines.map((l) => measure(l, n.L.size)));
    const th = n.L.lines.length * (n.L.size + 3);
    n.w = n.shape === "diamond" ? Math.min(maxW, tw / 0.6 + 20) : Math.min(maxW, tw + 28); n.h = n.shape === "diamond" ? Math.max(62, th / 0.55 + 6) : th + 22;
  }
  const rowH = layers.map((L) => Math.max(...L.map((n) => n.h)));
  const gapY = 46, h = rowH.reduce((a, b) => a + b, 0) + gapY * (layers.length - 1) + 20;
  if (h > BOTTOM - 40 && page.used) await newPage(true);
  const box = await placeDiagram(Math.min(h, BOTTOM - 40));
  let y = box.y + 6;
  layers.forEach((L, r) => {
    const tot = L.reduce((a, n) => a + n.w, 0), gap = Math.max(18, (avail - tot) / (L.length + 1));
    let x = box.x + Math.max(0, (avail - tot - gap * (L.length - 1)) / 2);
    for (const n of L) { n.x = x + n.w / 2; n.y = y + rowH[r] / 2; x += n.w + gap; }
    y += rowH[r] + gapY;
  });
  const anchors = [], drawn = new Set();
  const drawNode = async (n) => {
    const col = n.shape === "diamond" ? C.amber : n.shape === "oval" ? C.green : C.blue, o = { stroke: col, fill: TINT[col], fillStyle: "solid", strokeWidth: 1.8, roughness: 1 };
    addObs(n.x - n.w / 2, n.y - n.h / 2, n.w, n.h);
    if (n.shape === "diamond") await drawRough("polygon", [[[n.x, n.y - n.h / 2], [n.x + n.w / 2, n.y], [n.x, n.y + n.h / 2], [n.x - n.w / 2, n.y]]], o, 260);
    else if (n.shape === "oval") await drawRough("ellipse", [n.x, n.y, n.w + 8, n.h], o, 260);
    else await drawRough("rectangle", [n.x - n.w / 2, n.y - n.h / 2, n.w, n.h], o, 260);
    const th = n.L.lines.length * (n.L.size + 3);
    await Promise.all(n.L.lines.map((ln, k) => writeText(ln, n.x, n.y - th / 2 + (k + 0.8) * (n.L.size + 3), n.L.size, C.ink, 200, "middle").done));
    addTarget(n.label, n.x - n.w / 2, n.y - n.h / 2, n.w, n.h, { kind: "node", auto: true });
    anchors.push({ name: n.label, x: n.x, y: n.y - n.h / 2, r: 3 });
    drawn.add(n);
  };
  const drawEdge = async (e) => {
    const A = e.a, B = e.b;
    let d;
    if (back.has(e) || B.rank <= A.rank) { // loop back: around the right side
      const sx = A.x + A.w / 2, sy = A.y, ex = B.x + B.w / 2, ey = B.y, rx = Math.min(W - 18, Math.max(sx, ex) + 34);
      const g = el("g", {}); g.appendChild(rc.curve([[sx, sy], [rx, sy - 6], [rx, ey + 6], [ex + 4, ey]], { stroke: C.grey, strokeWidth: 1.7, roughness: 0.6 })); headAt(ex + 4, ey, Math.PI, C.grey, g, 9);
      await animateStrokes(g, 280); d = { mx: rx, my: (sy + ey) / 2 };
    } else {
      const sx = A.x, sy = A.y + A.h / 2, ex = B.x, ey = B.y - B.h / 2 - 3;
      await animateStrokes(arrowNode(sx, sy, ex, ey, { width: 1.8, head: 9, color: "#4a5263" }), 220); d = { mx: (sx + ex) / 2, my: (sy + ey) / 2 };
    }
    if (e.label) { const f = fit(e.label, 90, 16, 12); smallText(f.text, d.mx + (B.x < A.x ? -14 : 14), d.my + 4, f.size, C.orange); addTarget(f.text, d.mx - 20, d.my - 12, 40, 20, { kind: "item" }); }
  };
  for (const L of layers) { for (const n of L) await drawNode(n); for (const n of L) for (const e of n.in) if (drawn.has(e.a)) await drawEdge(e); }
  for (const e of edges) if (back.has(e)) await drawEdge(e);
  setDiagram("flowchart", box, anchors, { edges: edges.map((e) => [e.a.x, e.a.y, e.b.x, e.b.y]) });
  addTarget(it.title || "flowchart", box.x, box.y, box.w, box.h, { kind: "diagram", alias: ["flowchart", "flow chart", "chart"] });
}
/* ---------- excalidraw-style free diagram: shapes on a 12x8 grid connected by labelled arrows (collision-nudged) ---------- */
async function drawFreeDiagram(it, ms) {
  const els = (Array.isArray(it.elements) ? it.elements : Array.isArray(it.shapes) ? it.shapes : Array.isArray(it.nodes) ? it.nodes : []).slice(0, 14);
  if (!els.length) return;
  const rows = clamp(+it.rows || 8, 4, 10);
  const box = await placeDiagram(Math.round(rows * 40));
  const cw = box.w / 12, ch = box.h / rows;
  const items = els.map((e, k) => {
    if (typeof e === "string") e = { label: e };
    const at = Array.isArray(e.at) ? e.at : [2 + (k % 3) * 4, 1.5 + Math.floor(k / 3) * 2.5];
    const sz = Array.isArray(e.size) ? e.size : [3, 1.4];
    const shape = String(e.shape || e.type || "box").toLowerCase();
    const label = String(e.label ?? e.text ?? e.name ?? e.id ?? "");
    const w = clamp(+sz[0] || 3, 0.8, 12) * cw, h = clamp(+sz[1] || 1.4, 0.6, rows) * ch;
    return { id: String(e.id ?? e.name ?? label ?? k).toLowerCase(), label, shape: /ellip|circle|oval/.test(shape) ? "ellipse" : /diam|decision/.test(shape) ? "diamond" : /text|note|label/.test(shape) ? "text" : "box", x: box.x + clamp(+at[0] || 0, 0, 12) * cw, y: box.y + clamp(+at[1] || 0, 0, rows) * ch, w, h, color: NAMED[String(e.color || "").toLowerCase()] || PAL[k % PAL.length] };
  });
  // collision-aware: nudge overlapping shapes apart, keep them inside the region
  for (let pass = 0; pass < 30; pass++) {
    let moved = false;
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j], ox = (a.w + b.w) / 2 + 12 - Math.abs(a.x - b.x), oy = (a.h + b.h) / 2 + 10 - Math.abs(a.y - b.y);
      if (ox > 0 && oy > 0) { moved = true; if (ox < oy) { const s = (a.x <= b.x ? -1 : 1) * ox / 2; a.x += s; b.x -= s; } else { const s = (a.y <= b.y ? -1 : 1) * oy / 2; a.y += s; b.y -= s; } }
    }
    for (const a of items) { a.x = clamp(a.x, box.x + a.w / 2, box.x + box.w - a.w / 2); a.y = clamp(a.y, box.y + a.h / 2, box.y + box.h - a.h / 2); }
    if (!moved) break;
  }
  const byId = new Map(items.map((a) => [a.id, a])); items.forEach((a) => byId.set(a.label.toLowerCase(), a));
  const anchors = [], edges = [], per = clamp((ms * 0.6) / items.length, 180, 500);
  for (const a of items) {
    addObs(a.x - a.w / 2, a.y - a.h / 2, a.w, a.h);
    const o = { stroke: a.color, fill: TINT[a.color] || "#eee", fillStyle: "hachure", hachureGap: 7, fillWeight: 0.6, strokeWidth: 1.8, roughness: 1.4 };
    if (a.shape === "ellipse") await drawRough("ellipse", [a.x, a.y, a.w, a.h], o, per);
    else if (a.shape === "diamond") await drawRough("polygon", [[[a.x, a.y - a.h / 2], [a.x + a.w / 2, a.y], [a.x, a.y + a.h / 2], [a.x - a.w / 2, a.y]]], o, per);
    else if (a.shape === "box") await drawRough("rectangle", [a.x - a.w / 2, a.y - a.h / 2, a.w, a.h], o, per);
    if (a.label) {
      const L = wrap(a.label, a.shape === "text" ? a.w + 40 : a.w * (a.shape === "box" ? 0.9 : 0.72), 20, 3, 12), th = L.lines.length * (L.size + 2);
      for (let k = 0; k < L.lines.length; k++) { const t = writeText(L.lines[k], a.x, a.y - th / 2 + (k + 0.8) * (L.size + 2), L.size, C.ink, 160, "middle"); await t.done; }
    }
    addTarget(a.label || a.id, a.x - a.w / 2, a.y - a.h / 2, a.w, a.h, { kind: "shape", auto: !!a.label });
    anchors.push({ name: a.label, x: a.x, y: a.y, r: Math.min(a.w, a.h) / 2 });
  }
  const edgePt = (a, tx, ty) => { const dx = tx - a.x, dy = ty - a.y; if (!dx && !dy) return [a.x, a.y]; const s = a.shape === "ellipse" ? 1 / Math.hypot(dx / (a.w / 2), dy / (a.h / 2)) : Math.min(Math.abs((a.w / 2 + 4) / (dx || 1e-6)), Math.abs((a.h / 2 + 4) / (dy || 1e-6))); return [a.x + dx * s, a.y + dy * s]; };
  for (const ar of (Array.isArray(it.arrows) ? it.arrows : Array.isArray(it.edges) ? it.edges : []).slice(0, 16)) {
    const [f, t, l] = Array.isArray(ar) ? ar : [ar?.from, ar?.to, ar?.label];
    const A = byId.get(String(f ?? "").toLowerCase()), B = byId.get(String(t ?? "").toLowerCase()); if (!A || !B || A === B) continue;
    const [sx, sy] = edgePt(A, B.x, B.y), [ex, ey] = edgePt(B, A.x, A.y);
    const bend = routeBend(sx, sy, ex, ey);
    await animateStrokes(arrowNode(sx, sy, ex, ey, { width: 1.9, head: 10, bend: clamp(bend, -40, 40), color: "#3d4556" }), 260);
    edges.push([sx, sy, ex, ey]);
    if (l) { const L = Math.hypot(ex - sx, ey - sy) || 1; smallText(fit(String(l), 120, 16, 12).text, (sx + ex) / 2 + (-(ey - sy) / L) * 14, (sy + ey) / 2 + ((ex - sx) / L) * 14 + 5, 16, C.orange); }
  }
  setDiagram("diagram", box, anchors, { edges });
  addTarget(it.title || "diagram", box.x, box.y, box.w, box.h, { kind: "diagram" });
}
async function drawTimeline(it, ms) {
  const ev = (Array.isArray(it.events) ? it.events : Array.isArray(it.items) ? it.items : []).slice(0, 7).map((e) => (typeof e === "string" ? { when: "", label: e } : { when: String(e?.when ?? e?.date ?? e?.year ?? e?.time ?? ""), label: String(e?.label ?? e?.text ?? e?.event ?? e?.name ?? "") })).filter((e) => e.label || e.when);
  if (!ev.length) return;
  const box = await placeDiagram(210), n = ev.length, y = box.y + 105, x0 = box.x + 20, x1 = box.x + box.w - 20;
  await animateStrokes(arrowNode(x0 - 10, y, x1 + 12, y, { width: 2.2, head: 10 }), 450);
  const slot = (x1 - x0) / n, anchors = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + slot * (i + 0.5), up = i % 2 === 0, col = PAL[i % PAL.length];
    await drawRough("circle", [x, y, 14], { fill: col, fillStyle: "solid", stroke: col }, 160);
    if (ev[i].when) { const f = fit(ev[i].when, slot * 1.8, 19, 12); await writeText(f.text, x, up ? y + 26 : y - 14, f.size, col, 200, "middle").done; addTarget(f.text, x - measure(f.text, f.size) / 2, (up ? y + 26 : y - 14) - f.size * 0.8, measure(f.text, f.size), f.size, { kind: "item", auto: f.text.length > 2 }); }
    const L = wrap(ev[i].label, Math.min(200, slot * 1.9), 18, 3, 12), th = L.lines.length * (L.size + 2);
    const ty = up ? y - 22 - th : y + 40;
    for (let k = 0; k < L.lines.length; k++) await writeText(L.lines[k], x, ty + (k + 0.8) * (L.size + 2), L.size, C.ink, 160, "middle").done;
    const lw = Math.max(...L.lines.map((l) => measure(l, L.size)));
    addTarget(ev[i].label, x - lw / 2, ty, lw, th, { kind: "item", auto: true, text: true });
    anchors.push({ name: ev[i].label, x, y, r: 7 });
  }
  setDiagram("timeline", box, anchors);
}
// Sticky-note callouts: analogy, key idea, common mistake, real world, note
const CALLOUT = { analogy: ["Analogy", C.purple], tip: ["Key idea", C.green], idea: ["Key idea", C.green], insight: ["Key idea", C.green], misconception: ["Common mistake", C.orange], mistake: ["Common mistake", C.orange], warn: ["Watch out", C.orange], warning: ["Watch out", C.orange], example: ["Real world", C.blue], real: ["Real world", C.blue], realworld: ["Real world", C.blue], note: ["Note", C.amber], definition: ["Definition", C.blue], why: ["Why it matters", C.green] };
async function drawCallout(it, ms) {
  const tone = String(it.tone ?? it.kind ?? it.style ?? "note").toLowerCase().replace(/[^a-z]/g, "");
  const [defTitle, col] = CALLOUT[tone] || CALLOUT[Object.keys(CALLOUT).find((k) => tone.includes(k))] || CALLOUT.note;
  const title = String(it.title || defTitle);
  const cw = W - 100;
  const L = richLayout(it.text || it.body || "", cw - 36, 22, 6, 15);
  const h = 44 + richH(L) + 12;
  const b = await placeBlock(h + 14);
  const g = el("g", { class: "callout" });
  const tilt = (seeded(title + L.plain)() - 0.5) * 1.6;
  g.setAttribute("transform", `rotate(${tilt.toFixed(2)} ${b.x + cw / 2} ${b.y + h / 2})`);
  el("rect", { x: b.x + 10, y: b.y + 2, width: cw, height: h, rx: 6, fill: TINT[col] || "#f6eacc", opacity: 0.9, filter: "url(#cardShadow)" }, g);
  await drawRough("rectangle", [b.x + 10, b.y + 2, cw, h], { stroke: col, strokeWidth: 1.4, roughness: 1.6 }, 220, g);
  addObs(b.x + 10, b.y, cw, h);
  const tw = writeText(title, b.x + 28, b.y + 30, 20, col, 220, "start", g); await tw.done; tw.node.setAttribute("font-weight", 700);
  addTarget(title, b.x + 28, b.y + 14, textW(tw.node), 20, { kind: "text", alias: [tone] });
  const r = await writeRich(L, b.x + 28, b.y + 40, C.ink, ms * 0.8, g);
  addTarget(L.plain, b.x + 28, b.y + 40, r.w, r.h, { kind: "text", alias: [tone, "callout", "note"] });
}
async function drawClear() { await newPage(false); }
async function drawErase(it) { await drawMark({ target: it.target ?? it.text, style: "strike" }); }
Object.assign(RENDER, { title: drawTitle, subheading: drawSubheading, point: drawRichPoint, bullets: drawBullets, recap: drawRecap, chain: drawChain, table: drawTable,
  mcq: drawMcq, formula: drawFormulaV4, solution: drawSolution, numberline: drawNumberLine, flowchart: drawFlowchart, diagram: drawFreeDiagram,
  timeline: drawTimeline, callout: drawCallout, clear: drawClear, erase: drawErase });
["flowchart", "diagram", "timeline", "numberline", "table"].forEach((k) => DIAGRAMS.add(k));
