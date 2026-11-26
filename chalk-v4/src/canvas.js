/* ================= v4 infinite canvas: camera, columns, follow, pan/zoom, pen tool, overlays, export ================= */
const CAM = { x: -30, y: -20, z: 1, tx: -30, ty: -20, tz: 1, follow: true, raf: 0, cw: 1000, ch: 700, last: { x: 0, y: 0 }, anim: false };
const GAP = 70;
function camSize() { const r = svg.getBoundingClientRect(); CAM.cw = Math.max(200, r.width || 1000); CAM.ch = Math.max(200, r.height || 700); }
function camView() { return { x: CAM.x, y: CAM.y, w: CAM.cw / CAM.z, h: CAM.ch / CAM.z }; }
// screen space taken by the floating roadmap (left) and tools (top), in px
const camPad = () => (MOBILE ? { l: 0, t: 52 } : { l: Math.min(270, CAM.cw * 0.2), t: 62 });
function camFitZoom() { camSize(); return MOBILE ? clamp(CAM.cw / (W + 24), 0.4, 1.2) : clamp((CAM.ch - camPad().t) / (H + 30), 0.5, 1.15); }
function camApply() {
  svg.setAttribute("viewBox", `${CAM.x.toFixed(1)} ${CAM.y.toFixed(1)} ${(CAM.cw / CAM.z).toFixed(1)} ${(CAM.ch / CAM.z).toFixed(1)}`);
  const bc = $("boardCard");
  if (bc) { bc.style.backgroundSize = `${22 * CAM.z}px ${22 * CAM.z}px`; bc.style.backgroundPosition = `${(-CAM.x * CAM.z) % (22 * CAM.z)}px ${(-CAM.y * CAM.z) % (22 * CAM.z)}px`; }
  overlaysPlace();
  const z = $("zoomLabel"); if (z) z.textContent = Math.round(CAM.z * 100) + "%";
}
function camLoop() {
  CAM.raf = requestAnimationFrame(camLoop);
  if (!svg.isConnected) return;
  const r = svg.getBoundingClientRect(); if (Math.abs(r.width - CAM.cw) > 1 || Math.abs(r.height - CAM.ch) > 1) { camSize(); camApply(); }
  const k = REDUCED() ? 1 : 0.085;
  const dx = CAM.tx - CAM.x, dy = CAM.ty - CAM.y, dz = CAM.tz - CAM.z;
  if (Math.abs(dx) < 0.3 && Math.abs(dy) < 0.3 && Math.abs(dz) < 0.002) return;
  CAM.x += dx * k; CAM.y += dy * k; CAM.z += dz * k; camApply();
}
function camInit() {
  const defs = document.createElementNS(NS, "defs");
  defs.innerHTML = `<filter id="cardShadow" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#1d2433" flood-opacity=".10"/></filter>
<filter id="develop"><feGaussianBlur stdDeviation="0"/></filter>`;
  svg.insertBefore(defs, svg.firstChild);
  camSize();
  CAM.z = CAM.tz = camFitZoom();
  const v = camView();
  CAM.x = CAM.tx = MOBILE ? -(v.w - W) / 2 : -30 - camPad().l / CAM.z; CAM.y = CAM.ty = -camPad().t / CAM.z; CAM.follow = true;
  camApply(); updateFollowBtn();
  if (!CAM.raf) CAM.raf = requestAnimationFrame(camLoop);
  if (!camInit.bound) { camInit.bound = true; bindCanvasInput(); }
}
function pageAt(x, y) { for (let i = PAGES.length - 1; i >= 0; i--) { const p = PAGES[i]; if (x >= p.ox - 10 && x <= p.ox + W + 10 && y >= p.oy - 10 && y <= p.oy + H + 10) return p; } return page; }
// Keep a world point (the pen tip / the newest ink) comfortably in view; columns stay whole on wide screens
function camAim(wx, wy, ww = 0, wh = 0) {
  const z = CAM.tz, v = { w: CAM.cw / z, h: CAM.ch / z }, pad = camPad(), pl = pad.l / z, pt = pad.t / z;
  const p = pageAt(wx, wy) || page; if (!p) return;
  let tx = CAM.tx, ty = CAM.ty;
  if (MOBILE) tx = p.ox - (v.w - W) / 2;
  else if (v.w - pl >= W + 60) {
    // show the active column whole, plus as many earlier whole columns as fit (left edge on a column boundary)
    const lo = p.ox + W + 30 - v.w, hi = p.ox - 30 - pl;
    const cands = PAGES.map((q) => q.ox - 30 - pl).filter((c) => c >= lo - 1 && c <= hi + 1).sort((a, b) => a - b); tx = cands.length ? cands[0] : hi;
  } else tx = clamp(wx + ww / 2 - v.w / 2, p.ox - 20, p.ox + W + 20 - v.w);
  const top = ty + pt + v.h * 0.06, bot = ty + v.h * 0.8;
  if (wy < top || wy + wh > bot) ty = wy + wh / 2 - v.h * 0.45;
  ty = Math.max(p.oy - pt - 10, Math.min(ty, p.oy + H + 30 - v.h * 0.5));
  if (!MOBILE && v.h - pt >= H + 20) ty = p.oy - pt - 6;
  CAM.tx = tx; CAM.ty = ty;
}
function camNote(wx, wy) { CAM.last = { x: wx, y: wy }; if (CAM.follow) camAim(wx, wy); }
function camFocus(x, y, w, h) { if (CAM.follow) camAim(x, y, w, h); }
function camFollowNow() { if (!page) return; CAM.last = { x: page.ox + 40, y: page.oy + page.y }; if (CAM.follow) camAim(page.ox + 40, page.oy + Math.max(30, page.y)); }
function setFollow(on) { CAM.follow = on; updateFollowBtn(); if (on) { CAM.tz = CAM.tz || 1; camAim(CAM.last.x || page.ox, CAM.last.y || page.oy); } }
function updateFollowBtn() { const b = $("followBtn"); if (b) b.classList.toggle("show", !CAM.follow && document.body.dataset.view === "class"); }
function camZoomAt(f, sx, sy) {
  camSize(); if (sx == null) { sx = CAM.cw / 2; sy = CAM.ch / 2; }
  const z0 = CAM.z, z1 = clamp(z0 * f, 0.2, 3);
  const wx = CAM.x + sx / z0, wy = CAM.y + sy / z0;
  CAM.z = CAM.tz = z1; CAM.x = CAM.tx = wx - sx / z1; CAM.y = CAM.ty = wy - sy / z1; camApply();
}
function camFitAll() {
  camSize(); if (!PAGES.length) return;
  // never below a readable zoom: if the whole board doesn't fit, show the newest columns at that zoom
  const b = boardBounds(), pad = camPad(), minZ = MOBILE ? 0.3 : 0.42;
  const z = clamp(Math.min((CAM.cw - pad.l) / (b.w + 40), (CAM.ch - pad.t) / (b.h + 40)), minZ, 1.2);
  const vw = (CAM.cw - pad.l) / z, vh = (CAM.ch - pad.t) / z;
  CAM.z = CAM.tz = z;
  CAM.x = CAM.tx = (b.w + 40 <= vw ? b.x - 20 - (vw - b.w - 40) / 2 : b.x + b.w + 20 - vw) - pad.l / z;
  CAM.y = CAM.ty = (b.h + 40 <= vh ? b.y - 20 - (vh - b.h - 40) / 2 : (MOBILE ? b.y + b.h + 20 - vh : b.y - 20)) - pad.t / z;
  setFollow(false); camApply();
}
function boardBounds() {
  const used = PAGES.filter((p) => p.g.childNodes.length);
  const ps = used.length ? used : PAGES;
  const x0 = Math.min(...ps.map((p) => p.ox)), y0 = Math.min(...ps.map((p) => p.oy));
  const x1 = Math.max(...ps.map((p) => p.ox + W)), y1 = Math.max(...ps.map((p) => p.oy + Math.min(H, Math.max(120, p.y + 30))));
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
function nextOrigin(opts = {}) {
  if (!PAGES.length) return { x: 0, y: 0 };
  if (MOBILE) return { x: 0, y: Math.max(...PAGES.map((p) => p.oy + Math.min(H, Math.max(60, p.y)) + 50)) };
  return { x: Math.max(...PAGES.map((p) => p.ox)) + W + GAP, y: 0 };
}
// Spotlight: the active section is fully inked, earlier ones fade back a little
function spotlight() {
  for (const p of PAGES) p.g.classList.toggle("dim", p.section !== SECTION && p.kind !== "title" && SECTION >= 0);
}
function setSection(i) { SECTION = i; if (page && !page.used) { page.section = i; page.g.dataset.section = i; } spotlight(); }

/* ---------- input: drag / wheel / pinch to move, ctrl+wheel to zoom, pen tool to annotate ---------- */
const PTR = new Map(); let DRAG = null, PENTOOL = false, INK = null;
function bindCanvasInput() {
  const toWorld = (e) => { const r = svg.getBoundingClientRect(); return { x: CAM.x + (e.clientX - r.left) / CAM.z, y: CAM.y + (e.clientY - r.top) / CAM.z, sx: e.clientX - r.left, sy: e.clientY - r.top }; };
  svg.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (e.target.closest && e.target.closest(".clickable")) return; // MCQ options etc.
    PTR.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (PENTOOL && PTR.size === 1) {
      const p = toWorld(e);
      let layer = svg.querySelector("g.userink"); if (!layer) { layer = document.createElementNS(NS, "g"); layer.setAttribute("class", "userink"); svg.appendChild(layer); penFront(); }
      INK = { pts: [[p.x, p.y]], node: document.createElementNS(NS, "path") };
      INK.node.setAttribute("fill", "none"); INK.node.setAttribute("stroke", "#2b6cb0"); INK.node.setAttribute("stroke-width", 3 / Math.max(0.5, CAM.z)); INK.node.setAttribute("stroke-linecap", "round"); INK.node.setAttribute("stroke-linejoin", "round");
      layer.appendChild(INK.node); svg.setPointerCapture(e.pointerId); return;
    }
    DRAG = { x: e.clientX, y: e.clientY, cx: CAM.x, cy: CAM.y, moved: false, id: e.pointerId };
  });
  svg.addEventListener("pointermove", (e) => {
    if (!PTR.has(e.pointerId)) return;
    const prev = PTR.get(e.pointerId); PTR.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (INK) { const p = toWorld(e); INK.pts.push([p.x, p.y]); INK.node.setAttribute("d", "M" + INK.pts.map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join(" L")); return; }
    if (PTR.size === 2) { // pinch
      const [a, b] = [...PTR.values()]; const d1 = Math.hypot(a.x - b.x, a.y - b.y);
      const others = [...PTR.entries()].find(([k]) => k !== e.pointerId)[1];
      const d0 = Math.hypot(prev.x - others.x, prev.y - others.y) || d1;
      const r = svg.getBoundingClientRect();
      camZoomAt(d1 / d0, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top); setFollow(false); DRAG = null; return;
    }
    if (!DRAG) return;
    const dx = e.clientX - DRAG.x, dy = e.clientY - DRAG.y;
    if (!DRAG.moved && Math.hypot(dx, dy) < 5) return;
    if (!DRAG.moved) { DRAG.moved = true; try { svg.setPointerCapture(e.pointerId); } catch {} setFollow(false); svg.classList.add("grabbing"); }
    CAM.x = CAM.tx = DRAG.cx - dx / CAM.z; CAM.y = CAM.ty = DRAG.cy - dy / CAM.z; camApply();
  });
  const up = (e) => { PTR.delete(e.pointerId); if (INK) { INK = null; } if (DRAG && DRAG.id === e.pointerId) { DRAG = null; svg.classList.remove("grabbing"); } };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
  svg.addEventListener("wheel", (e) => {
    e.preventDefault();
    const r = svg.getBoundingClientRect();
    if (e.ctrlKey || e.metaKey) camZoomAt(Math.exp(-e.deltaY * 0.0022), e.clientX - r.left, e.clientY - r.top);
    else { CAM.x = CAM.tx = CAM.x + e.deltaX / CAM.z; CAM.y = CAM.ty = CAM.y + e.deltaY / CAM.z; camApply(); }
    setFollow(false);
  }, { passive: false });
}

/* ---------- HTML overlays pinned to world rectangles (3D viewers) ---------- */
const OVERLAYS = [];
function addOverlay(node, wx, wy, ww, wh) { const host = $("overlays"); if (!host) return null; host.appendChild(node); const o = { node, x: wx, y: wy, w: ww, h: wh }; OVERLAYS.push(o); overlaysPlace(); return o; }
function overlaysPlace() {
  for (const o of OVERLAYS) {
    if (!o.node.isConnected) continue;
    o.node.style.transform = `translate(${((o.x - CAM.x) * CAM.z).toFixed(1)}px, ${((o.y - CAM.y) * CAM.z).toFixed(1)}px)`;
    o.node.style.width = (o.w * CAM.z).toFixed(1) + "px"; o.node.style.height = (o.h * CAM.z).toFixed(1) + "px";
  }
}
function clearOverlays() { for (const o of OVERLAYS.splice(0)) { try { o.dispose && o.dispose(); } catch {} o.node.remove(); } }

/* ---------- export the whole board ---------- */
async function boardSVGString({ inlineImages = true } = {}) {
  const b = boardBounds(), pad = 30;
  const c = svg.cloneNode(true);
  c.setAttribute("viewBox", `${b.x - pad} ${b.y - pad} ${b.w + 2 * pad} ${b.h + 2 * pad}`);
  c.setAttribute("width", Math.round(b.w + 2 * pad)); c.setAttribute("height", Math.round(b.h + 2 * pad)); c.setAttribute("xmlns", NS);
  c.querySelectorAll(".pencil, text[visibility=hidden]").forEach((t) => t.remove());
  c.querySelectorAll("g.page").forEach((g) => g.classList.remove("dim"));
  const bg = document.createElementNS(NS, "rect"); bg.setAttribute("x", b.x - pad); bg.setAttribute("y", b.y - pad); bg.setAttribute("width", b.w + 2 * pad); bg.setAttribute("height", b.h + 2 * pad); bg.setAttribute("fill", C.paper);
  c.insertBefore(bg, c.firstChild);
  if (inlineImages) for (const im of c.querySelectorAll("image")) {
    const h = im.getAttribute("href") || ""; if (/^data:/.test(h)) continue;
    const d = await toDataURL(h, 1200).catch(() => null);
    if (d) im.setAttribute("href", d); else if (im.dataset.thumb) im.setAttribute("href", im.dataset.thumb); else im.remove();
  }
  return new XMLSerializer().serializeToString(c);
}
function download(name, blob) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }
async function exportBoard(kind = "png") {
  if (!PAGES.length) return toast("Nothing on the board yet.");
  try {
    const s = await boardSVGString();
    const name = "chalk-" + (state.lesson?.title || "board").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40);
    if (kind === "svg") { download(name + ".svg", new Blob([s], { type: "image/svg+xml" })); return toast("Board saved as SVG.", "success"); }
    const img = new Image(); const url = URL.createObjectURL(new Blob([s], { type: "image/svg+xml" }));
    await new Promise((ok, bad) => { img.onload = ok; img.onerror = bad; img.src = url; });
    const sc = Math.min(2, 8000 / Math.max(img.width, img.height));
    const cv = document.createElement("canvas"); cv.width = img.width * sc; cv.height = img.height * sc;
    cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url);
    const blob = await new Promise((r) => cv.toBlob(r, "image/png"));
    if (!blob) throw new Error("PNG encode failed");
    download(name + ".png", blob); toast("Board saved as PNG.", "success");
  } catch (e) { console.warn("export", e); toast("Couldn't export the board" + (e && e.message ? ": " + e.message : "") + ". Try SVG.", "error"); }
}
