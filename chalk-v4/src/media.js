/* ================= v4 images: Wikimedia Commons -> ComfyUI / Gemini / Pollinations -> figure composer ================= */
let LESSON_SIGNAL = null; // set by the app per lesson; aborting it cancels every fetch/poll below
const hashStr = (s) => { let h = 5381; for (const c of String(s)) h = (h * 33) ^ c.charCodeAt(0); return (h >>> 0).toString(36); };
class TimeoutError extends Error { constructor(m) { super(m || "timed out"); this.name = "TimeoutError"; this.kind = "timeout"; } }
// fetch with a timeout that also follows the lesson's AbortController
async function fetchT(url, opts = {}, ms = 15000) {
  const ctrl = new AbortController(); let timedOut = false;
  const t = setTimeout(() => { timedOut = true; ctrl.abort(); }, ms);
  const outer = opts.signal || LESSON_SIGNAL; const onAbort = () => ctrl.abort();
  if (outer) { if (outer.aborted) ctrl.abort(); else outer.addEventListener("abort", onAbort, { once: true }); }
  try { return await fetch(url, { ...opts, signal: ctrl.signal }); }
  catch (e) { if (timedOut) throw new TimeoutError("Request timed out: " + String(url).slice(0, 60)); throw e; }
  finally { clearTimeout(t); if (outer) outer.removeEventListener("abort", onAbort); }
}
function loadImg(src, ms = 20000) {
  return new Promise((ok, bad) => {
    const im = new Image(); im.crossOrigin = "anonymous"; im.decoding = "async";
    const t = setTimeout(() => { im.src = ""; bad(new TimeoutError("image load timed out")); }, ms);
    const ab = () => { clearTimeout(t); im.src = ""; bad(new Error("aborted")); };
    if (LESSON_SIGNAL) LESSON_SIGNAL.addEventListener("abort", ab, { once: true });
    im.onload = () => { clearTimeout(t); if (!im.naturalWidth) return bad(new Error("empty image")); ok(im); };
    im.onerror = () => { clearTimeout(t); bad(new Error("image failed to load")); };
    im.src = src;
  });
}
async function toDataURL(src, maxW = 900, type = "image/jpeg", q = 0.86) {
  const im = typeof src === "string" ? await loadImg(src, 15000) : src;
  const s = Math.min(1, maxW / im.naturalWidth), cv = document.createElement("canvas");
  cv.width = Math.max(1, Math.round(im.naturalWidth * s)); cv.height = Math.max(1, Math.round(im.naturalHeight * s));
  const g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(im, 0, 0, cv.width, cv.height);
  return cv.toDataURL(type, q); // throws on a tainted canvas (no CORS): callers catch
}
const imgCache = { get: (k) => store.get("img." + hashStr(k), null), set: (k, v) => store.set("img." + hashStr(k), v) };
const IMG_STYLE = "clean textbook illustration, hand-drawn watercolor, white background, labeled diagram";

// Wikimedia Commons: diagrams and SVGs first, people/photos out, size + aspect + relevance scored. Two queries at most.
const WM_PEOPLE = /\b(portrait|selfie|people|person|man|men|woman|women|girl|boy|child|children|face|faces|crowd|wedding|actor|actress|singer|politician|president|minister|player|model|nude|bikini|family|couple|student[s]? at|team photo|headshot|celebrity)\b/i;
const WM_PHOTO = /\b(img|dsc|dscn|p\d{6,}|photo|photograph|stamp|logo|flag|coat of arms|banner|poster|cover|screenshot|map of)\b|\b(19|20)\d{2}[-_ ]\d{2}/i;
async function wikimediaSearch(q, kind) {
  const u = "https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=16&prop=imageinfo&iiprop=url|mime|size|extmetadata&iiextmetadatafilter=Categories|ObjectName&iiurlwidth=1280&gsrsearch=" + encodeURIComponent(q + " " + kind);
  const r = await fetchT(u, {}, 8000); if (!r.ok) throw new Error("Wikimedia " + r.status);
  const j = await r.json(); return Object.values(j?.query?.pages || {});
}
function wikimediaScore(p, words) {
  const ii = p.imageinfo?.[0]; if (!ii || !(ii.thumburl || ii.url)) return null;
  const t = String(p.title || "").toLowerCase(), mime = ii.mime || "", cats = String(ii.extmetadata?.Categories?.value || "").toLowerCase().replace(/\|/g, " ");
  if (!/image\/(svg|png|jpeg|gif|webp)/.test(mime)) return null;
  if (ii.width && ii.width < 400 && !/svg/.test(mime)) return null;
  const ar = ii.width && ii.height ? ii.width / ii.height : 1.4; if (ar < 0.4 || ar > 3.2) return null;
  if (WM_PEOPLE.test(t) || WM_PEOPLE.test(cats)) return null; // no photos of people, ever
  let sc = -(p.index || 0) * 0.3;
  if (/svg/.test(mime)) sc += 4; else if (/png|gif/.test(mime)) sc += 2;
  if (/diagram|scheme|schema|schematic|illustrat|labeled|labelled|structure|cycle|process|cross.?section|anatomy|model|chart|en\.svg|_en\b/.test(t)) sc += 3;
  if (/diagram|illustration|svg|schematic/.test(cats)) sc += 1.5;
  if (WM_PHOTO.test(t)) sc -= 3;
  if (/jpe?g/.test(mime) && !/diagram|illustrat/.test(t)) sc -= 1;
  const hits = words.filter((w) => t.includes(w)).length, chits = words.filter((w) => cats.includes(w)).length;
  if (words.length && !hits && !chits) return null; // irrelevant
  sc += hits * 1.6 + chits * 0.6;
  if (ii.width >= 900) sc += 0.5;
  return { sc, url: ii.thumburl || ii.url, full: ii.url, w: ii.width, h: ii.height, src: "wikimedia", credit: "Wikimedia Commons · " + String(p.title).replace(/^File:/, "").replace(/\.\w+$/, ""), page: ii.descriptionurl };
}
async function wikimediaFind(query) {
  const q = String(query).replace(/[^\p{L}\p{N}\s'-]/gu, " ").replace(/\b(labeled|labelled|diagram|of|the|a|an|showing|with|and|illustration|picture|image)\b/gi, " ").replace(/\s+/g, " ").trim().split(" ").slice(0, 5).join(" ");
  if (!q) return null;
  const words = q.toLowerCase().split(" ").filter((w) => w.length > 3);
  let best = null;
  for (const [qq, kind] of [[q + " diagram", "filetype:drawing"], [q, "filetype:bitmap|drawing"]]) {
    const pages = await wikimediaSearch(qq, kind).catch((e) => { if (LESSON_SIGNAL && LESSON_SIGNAL.aborted) throw e; return []; });
    for (const p of pages) { const c = wikimediaScore(p, words); if (c && (!best || c.sc > best.sc)) best = c; }
    if (best && best.sc >= 6) break; // a good diagram already: skip the second query
  }
  return best;
}
/* ---------- image safety: every prompt is sanitised, blocklisted prompts never reach a generator, and every
   generated picture is checked on the client (header flags, blank placeholder, skin-tone ratio) before it is shown ---------- */
const IMG_PREFIX = "flat schematic textbook diagram, cross-section, labeled, white background, no people, no skin, no faces, fully clothed if any figure, SFW, educational";
const IMG_BLOCK = /\b(nude|nudity|naked|nsfw|sex|sexy|sexual|porn|erotic|lingerie|bikini|underwear|topless|nipple|genital|penis|vagina|gore|gory|corpse|blood\s*splatter|kill(?:ing)?|weapon|gun|suicide|self[- ]harm|drug use)\b/i;
const BODY_SWAP = [[/\b(torso|chest|bust|breasts?|bosom)\b/gi, "thoracic cavity with lungs and rib cage"], [/\b(human\s+)?body\b/gi, "organ system"], [/\b(skin)\b/gi, "epidermis layer"], [/\b(woman|man|girl|boy|person|people|patient|model|figure of a)\b/gi, ""], [/\b(belly|stomach area|abdomen)\b/gi, "abdominal cavity"], [/\b(buttocks?|hips?|thighs?)\b/gi, "pelvic bones"]];
const ANATOMY = /\b(lung|lungs|heart|chest|thorac|diaphragm|rib|ribs|torso|breast|abdom|body|skin|muscle|muscles|organ|anatom|skelet|pelvi|reproduct|uter|ovar|testi|birth|puberty|mammal gland|breathing|inhal|exhal|digest|kidney|liver)\w*/i;
function sanitizeImagePrompt(p) {
  let s = String(p || "").replace(/[\n\r]+/g, " ");
  for (const [re, rep] of BODY_SWAP) s = s.replace(re, rep);
  s = s.replace(/\s{2,}/g, " ").replace(/\s+,/g, ",").trim();
  return IMG_PREFIX + ": " + s;
}
const promptBlocked = (p) => IMG_BLOCK.test(String(p || ""));
// Pixel check on a generated image: reject blank/black placeholders and pictures dominated by skin tones
function imageLooksUnsafe(im) {
  try {
    const n = 64, cv = document.createElement("canvas"); cv.width = n; cv.height = Math.max(8, Math.round(n * im.naturalHeight / im.naturalWidth));
    const g = cv.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0, cv.width, cv.height);
    const d = g.getImageData(0, 0, cv.width, cv.height).data; let skin = 0, dark = 0, tot = 0, sum = 0, sum2 = 0;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], gg = d[i + 1], b = d[i + 2]; tot++; const l = (r + gg + b) / 3; sum += l; sum2 += l * l;
      if (l < 24) dark++;
      const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
      if (r > 95 && gg > 40 && b > 20 && mx - mn > 15 && Math.abs(r - gg) > 15 && r > gg && r > b && r < 252) skin++;
    }
    const varL = sum2 / tot - (sum / tot) ** 2;
    if (dark / tot > 0.85 || varL < 30) return "blank placeholder";
    if (skin / tot > 0.28) return "too much skin tone";
    return "";
  } catch { return "unverifiable (no CORS)"; } // can't read pixels: don't show an unchecked generated picture
}
function pollinationsURL(prompt, seed) { return `https://image.pollinations.ai/prompt/${encodeURIComponent(sanitizeImagePrompt(prompt) + ", " + IMG_STYLE)}?width=768&height=512&nologo=true&safe=true&model=flux&seed=${seed}`; }
async function pollinationsImage(prompt, seed) {
  const r = await fetchT(pollinationsURL(prompt, seed), {}, 45000);
  if (!r.ok) throw new Error("Pollinations " + r.status);
  for (const [k, v] of r.headers.entries()) if (/nsfw|unsafe|moderat/i.test(k) && !/^(false|0|no)$/i.test(v)) throw new Error("Pollinations flagged the picture");
  if (!/^image\//.test(r.headers.get("content-type") || "image/")) throw new Error("Pollinations sent no image");
  const blob = await r.blob(); if (blob.size < 2000) throw new Error("Pollinations placeholder");
  return { url: URL.createObjectURL(blob), src: "pollinations", credit: "Generated with Pollinations", generated: true };
}
async function geminiImage(prompt) {
  const key = cfg.geminiKey; if (!key) return null;
  const model = cfg.geminiModel || "gemini-2.5-flash-image";
  const r = await fetchT(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: sanitizeImagePrompt(prompt) + ". Style: " + IMG_STYLE + ". Use short, correctly spelled labels." }] }], generationConfig: { responseModalities: ["TEXT", "IMAGE"] } }),
  }, 60000);
  if (!r.ok) throw new Error("Gemini " + r.status);
  const j = await r.json();
  const part = (j.candidates?.[0]?.content?.parts || []).find((p) => p.inlineData || p.inline_data);
  const d = part && (part.inlineData || part.inline_data); if (!d) return null;
  return { url: `data:${d.mimeType || d.mime_type || "image/png"};base64,${d.data}`, src: "gemini", credit: "Generated with Gemini", generated: true };
}
/* ---------- ComfyUI (local): /prompt + /history polling + /view ---------- */
const COMFY_T2I = (prompt, ckpt, seed) => ({
  "3": { class_type: "KSampler", inputs: { seed, steps: 22, cfg: 6.5, sampler_name: "euler", scheduler: "normal", denoise: 1, model: ["4", 0], positive: ["6", 0], negative: ["7", 0], latent_image: ["5", 0] } },
  "4": { class_type: "CheckpointLoaderSimple", inputs: { ckpt_name: ckpt || "v1-5-pruned-emaonly.safetensors" } },
  "5": { class_type: "EmptyLatentImage", inputs: { width: 768, height: 512, batch_size: 1 } },
  "6": { class_type: "CLIPTextEncode", inputs: { text: sanitizeImagePrompt(prompt) + ", " + IMG_STYLE, clip: ["4", 1] } },
  "7": { class_type: "CLIPTextEncode", inputs: { text: "photo, photorealistic, nude, nsfw, person, face, skin, blurry, watermark, gibberish letters, dark background", clip: ["4", 1] } },
  "8": { class_type: "VAEDecode", inputs: { samples: ["3", 0], vae: ["4", 2] } },
  "9": { class_type: "SaveImage", inputs: { filename_prefix: "chalk", images: ["8", 0] } },
});
const comfyBase = () => String(cfg.comfyUrl || "http://127.0.0.1:8188").replace(/\/+$/, "");
function findOutputs(obj, test, out = []) { if (!obj || typeof obj !== "object") return out; if (obj.filename && test(String(obj.filename))) out.push(obj); for (const v of Object.values(obj)) if (v && typeof v === "object") findOutputs(v, test, out); return out; }
async function comfyRun(workflow, test, timeoutMs = 180000) {
  const base = comfyBase(), client_id = "chalk-" + Math.random().toString(36).slice(2);
  const r = await fetchT(base + "/prompt", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt: workflow, client_id }) }, 10000);
  if (!r.ok) throw new Error("ComfyUI /prompt " + r.status + " " + (await r.text().catch(() => "")).slice(0, 120));
  const { prompt_id } = await r.json(); if (!prompt_id) throw new Error("ComfyUI gave no prompt_id");
  const t0 = Date.now(); let wait = 1200;
  const cancel = () => { fetch(base + "/interrupt", { method: "POST" }).catch(() => {}); };
  try {
    while (Date.now() - t0 < timeoutMs) {
      if (LESSON_SIGNAL && LESSON_SIGNAL.aborted) { cancel(); throw new Error("aborted"); }
      await sleep(wait); wait = Math.min(3000, wait * 1.25);
      const h = await fetchT(base + "/history/" + prompt_id, {}, 8000).then((x) => (x.ok ? x.json() : {})).catch(() => ({}));
      const item = h[prompt_id]; if (!item) continue;
      if (item.status && item.status.status_str === "error") throw new Error("ComfyUI workflow failed");
      const files = findOutputs(item.outputs || {}, test);
      if (files.length) { const f = files[0]; return `${base}/view?filename=${encodeURIComponent(f.filename)}&subfolder=${encodeURIComponent(f.subfolder || "")}&type=${encodeURIComponent(f.type || "output")}`; }
      if (item.status && item.status.completed) throw new Error("ComfyUI finished without a matching output");
    }
  } catch (e) { throw e; }
  cancel(); throw new TimeoutError("ComfyUI took too long");
}
async function comfyImage(prompt) {
  if (!cfg.comfyOn) return null;
  const url = await comfyRun(COMFY_T2I(prompt, cfg.comfyCkpt, Math.floor(Math.random() * 1e9)), (f) => /\.(png|jpe?g|webp)$/i.test(f), 150000);
  return { url, src: "comfyui", credit: "Generated with ComfyUI", generated: true };
}
// Image -> 3D (user's own workflow JSON with %PROMPT% / %IMAGE% placeholders); returns a GLB url
async function comfyGLB(prompt) {
  if (!cfg.comfyOn || !String(cfg.comfy3d || "").trim()) return null;
  let wfText = String(cfg.comfy3d);
  if (wfText.includes("%IMAGE%")) {
    const im = await comfyImage(prompt); if (!im) return null;
    const blob = await fetchT(im.url, {}, 20000).then((r) => r.blob());
    const fd = new FormData(); fd.append("image", blob, "chalk-src.png"); fd.append("overwrite", "true");
    const up = await fetchT(comfyBase() + "/upload/image", { method: "POST", body: fd }, 20000); if (!up.ok) throw new Error("ComfyUI upload " + up.status);
    const name = (await up.json()).name; wfText = wfText.split("%IMAGE%").join(String(name).replace(/"/g, ""));
  }
  wfText = wfText.split("%PROMPT%").join(String(prompt).replace(/["\\]/g, " "));
  const wf = JSON.parse(wfText);
  return comfyRun(wf, (f) => /\.(glb|gltf)$/i.test(f), 300000);
}
let setImageBusy = () => {};
async function tryImage(fn, label) {
  try {
    const r = await fn(); if (!r) return null; const im = await loadImg(r.url, r.src === "pollinations" ? 30000 : 20000);
    if (r.generated) { const bad = imageLooksUnsafe(im); if (bad) { console.warn("generated picture discarded:", bad); return null; } }
    return { ...r, img: im, w: im.naturalWidth, h: im.naturalHeight };
  }
  catch (e) { if (LESSON_SIGNAL && LESSON_SIGNAL.aborted) throw e; console.warn("image source failed:", label, e && e.message); return null; }
}
async function resolveImage(it) {
  const prompt = String(it.prompt || it.query || it.caption || it.name || "").trim(); if (!prompt) return null;
  const mode = cfg.imageSource || "auto", hint = String(it.source || "").toLowerCase();
  const key = mode + "|" + prompt;
  const cached = imgCache.get(key);
  if (cached && !/^(data|blob):/.test(cached.url) && cached.src === "wikimedia") { const r = await tryImage(async () => cached, "cache"); if (r) return r; }
  const wiki = () => tryImage(() => wikimediaFind(it.query || prompt), "wikimedia");
  // generators only for safe, non-anatomy prompts; anatomy/medicine uses Wikimedia, then the hand-drawn figure composer
  const anatomy = domOf() === "biology-medicine" || ANATOMY.test(prompt);
  const canGen = !promptBlocked(prompt) && !anatomy;
  const gen = async () => !canGen ? null : (await tryImage(() => comfyImage(prompt), "comfyui")) || (await tryImage(() => geminiImage(prompt), "gemini")) || (await tryImage(() => pollinationsImage(prompt, (it.seed | 0) || parseInt(hashStr(prompt), 36) % 100000), "pollinations"));
  let order = mode === "wikimedia" ? [wiki] : mode === "ai" ? [gen, wiki] : /gen|ai|draw|illustr/.test(hint) ? [gen, wiki] : [wiki, gen];
  if (promptBlocked(prompt) && mode !== "wikimedia") order = [wiki];
  for (const f of order) { const r = await f(); if (r) { if (!/^(data|blob):/.test(r.url) && !r.generated) imgCache.set(key, { url: r.url, src: r.src, credit: r.credit }); return r; } }
  return null;
}
async function imageFallback(it, ms) {
  const name = it.figure || it.fallback || String(it.prompt || it.caption || "diagram").split(/[,.;:]/)[0].split(" ").slice(0, 5).join(" ");
  try { return await RENDER.figure({ type: "figure", name, caption: it.caption, parts: Array.isArray(it.labels) ? it.labels.map((l) => (typeof l === "string" ? l : l?.text)).filter(Boolean) : undefined }, ms); }
  catch (e) { if (e && e.name === "Abort") throw e; return RENDER.point({ text: it.caption || name }, ms); }
}
// zoom-on-click lightbox (HTML, above the board)
function openLightbox(src, caption, credit, labels) {
  let lb = document.getElementById("lightbox");
  if (!lb) { lb = document.createElement("div"); lb.id = "lightbox"; lb.className = "lightbox"; document.body.appendChild(lb); lb.onclick = (e) => { if (e.target === lb || e.target.closest(".lb-x")) lb.classList.remove("open"); }; document.addEventListener("keydown", (e) => { if (e.key === "Escape") lb.classList.remove("open"); }); }
  lb.innerHTML = `<figure><button class="lb-x" title="Close (Esc)">✕</button><img alt="${escapeHtml(caption || "picture")}" src="${escapeHtml(src)}"/><figcaption>${escapeHtml(caption || "")}${labels && labels.length ? `<span class="lb-l">${labels.map((l) => `<i>${escapeHtml(l)}</i>`).join("")}</span>` : ""}<small>${escapeHtml(credit || "")}</small></figcaption></figure>`;
  requestAnimationFrame(() => lb.classList.add("open"));
}
async function drawImage(it, ms) {
  if ((cfg.imageSource || "auto") === "off") return imageFallback(it, ms);
  setImageBusy(true);
  let r = null;
  try { r = await resolveImage(it); } catch (e) { if (LESSON_SIGNAL && LESSON_SIGNAL.aborted) throw e; } finally { setImageBusy(false); }
  if (!r) { if (typeof toast === "function") toast("Couldn't fetch a picture — drawing it instead.", "info"); return imageFallback(it, ms); }
  const labels = (Array.isArray(it.labels) ? it.labels : []).slice(0, 8).map((l) => (typeof l === "string" ? { text: l } : l && typeof l === "object" ? { text: String(l.text ?? l.label ?? l.name ?? ""), at: Array.isArray(l.at) ? l.at.map(Number) : null } : null)).filter((l) => l && l.text);
  const pointers = labels.filter((l) => l.at && l.at.length >= 2 && l.at.every(isFinite)), chips = labels.filter((l) => !pointers.includes(l));
  const margin = pointers.length ? 104 : 0; // room for callouts on both sides (they may use the column's outer gutter)
  const bw = W - 80, ar = r.w / r.h || 1.5, maxW = bw - 2 * Math.max(0, margin - 34);
  let ih = clamp(maxW / ar, 200, 380), iw = Math.min(maxW, ih * ar); ih = iw / ar;
  const cap = it.caption ? wrap(it.caption, bw, 18, 2, 13) : null;
  const chipF = chips.map((l) => ({ l, f: fit(l.text, 200, 16, 12) })); let rowsN = chipF.length ? 1 : 0, cx = 0;
  for (const c of chipF) { c.w = measure(c.f.text, c.f.size) + 22; if (cx + c.w > bw) { rowsN++; cx = 0; } c.row = rowsN - 1; c.x = cx; cx += c.w + 8; }
  const H0 = ih + 20 + (cap ? cap.lines.length * 22 + 6 : 0) + 16 + rowsN * 30;
  const box = await placeDiagram(H0);
  const x = box.x + (bw - iw) / 2, y = box.y + 6;
  const g = el("g", { class: "img-block" });
  el("rect", { x: x - 8, y: y - 8, width: iw + 16, height: ih + 16, rx: 12, fill: "#fff", filter: "url(#cardShadow)" }, g);
  const img = el("image", { href: r.url, x, y, width: iw, height: ih, preserveAspectRatio: "xMidYMid meet", class: "develop zoomable" }, g);
  img.setAttribute("crossorigin", "anonymous"); img.setAttribute("image-rendering", "optimizeQuality");
  { let down = null; img.addEventListener("pointerdown", (e) => (down = { x: e.clientX, y: e.clientY }));
    img.addEventListener("click", (e) => { if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return; e.stopPropagation(); openLightbox(r.full && !r.generated ? r.full : img.getAttribute("href"), it.caption || it.prompt, r.credit, labels.map((l) => l.text)); }); }
  const zt = el("text", { x: x + iw - 6, y: y + 16, "font-size": 11, fill: "#6c6d76", "text-anchor": "end", class: "ui zoomhint" }, g); zt.textContent = "⤢ click to zoom";
  requestAnimationFrame(() => requestAnimationFrame(() => img.classList.add("in")));
  penRun((u) => ({ x: x + iw * (0.15 + 0.7 * u), y: y + ih * (0.85 - 0.6 * Math.sin(u * Math.PI)) }), 1200);
  addObs(x - margin, y, iw + 2 * margin, ih);
  toDataURL(r.img, 420, "image/jpeg", 0.78).then((d) => img.setAttribute("data-thumb", d)).catch(() => {});
  if (/^data:/.test(r.url) === false) toDataURL(r.img, 1600, "image/jpeg", 0.92).then((d) => img.setAttribute("href", d)).catch(() => {});
  await sleep(REDUCED() ? 50 : 1300);
  await drawRough("rectangle", [x - 5, y - 5, iw + 10, ih + 10], { stroke: "#c9c3b4", strokeWidth: 1.2, roughness: 1.2 }, 300, g);
  addTarget(it.caption || it.prompt || "picture", x, y, iw, ih, { kind: "diagram", alias: ["image", "picture", "illustration", "photo", "diagram"] });
  // pointer callouts: left / right margins, spread so they never overlap, elbow leader lines to the exact spot
  const anchors = [];
  const side = pointers.map((l) => ({ l, px: x + clamp(l.at[0], 0, 1) * iw, py: y + clamp(l.at[1], 0, 1) * ih })).map((p) => ({ ...p, left: p.px < x + iw / 2 }));
  for (const left of [true, false]) {
    const grp = side.filter((p) => p.left === left).sort((a, b2) => a.py - b2.py);
    let prev = -1e9; const gap = 30;
    grp.forEach((p) => { p.ly = Math.max(p.py, prev + gap); prev = p.ly; });
    const over = grp.length ? grp[grp.length - 1].ly - (y + ih - 6) : 0; if (over > 0) grp.forEach((p) => (p.ly -= over));
    for (const p of grp) {
      const f = fit(p.l.text, margin - 16, 17, 11), tw = measure(f.text, f.size);
      const lx = left ? x - 16 - tw : x + iw + 16, ly = clamp(p.ly, y + f.size, y + ih + 4);
      const tg = el("g", { class: "img-callout" }, g);
      el("rect", { x: lx - 6, y: ly - f.size - 1, width: tw + 12, height: f.size + 9, rx: 7, fill: "#fffdf6", stroke: C.purple, "stroke-width": 1.1 }, tg);
      const t = el("text", { x: lx, y: ly, "font-size": f.size, fill: C.ink }, tg); t.textContent = f.text;
      const ex = left ? lx + tw + 6 : lx - 6, ey = ly - f.size * 0.35, elbow = left ? x - 4 : x + iw + 4;
      tg.appendChild(rc.linearPath([[ex, ey], [elbow, ey], [p.px, p.py]], { stroke: C.purple, strokeWidth: 1.3, roughness: 0.3 }));
      el("circle", { cx: p.px, cy: p.py, r: 3.4, fill: "#fff", stroke: C.purple, "stroke-width": 1.6 }, tg);
      await animateStrokes(tg, 220);
      addTarget(f.text, p.px - 14, p.py - 14, 28, 28, { kind: "figpart", auto: true, alias: [f.text.toLowerCase()] });
      anchors.push({ name: p.l.text, x: p.px, y: p.py, r: 4 });
    }
  }
  let yy = y + ih + 16;
  if (r.credit) { const t = el("text", { x: x + iw, y: y + ih + 14, "font-size": 10, fill: "#9a9fa8", "text-anchor": "end", class: "ui" }, g); t.textContent = r.credit.slice(0, 80); }
  if (cap) { for (let i = 0; i < cap.lines.length; i++) { const t = el("text", { x: box.x + bw / 2, y: yy + 16 + i * 22, "font-size": cap.size, fill: "#4a5263", "text-anchor": "middle", "font-style": "italic" }, g); t.textContent = cap.lines[i]; } yy += cap.lines.length * 22 + 6; }
  for (const c of chipF) {
    const cy = yy + 8 + c.row * 30, cxx = box.x + c.x;
    el("rect", { x: cxx, y: cy, width: c.w, height: 24, rx: 12, fill: TINT[C.purple], stroke: C.purple, "stroke-width": 0.8 }, g);
    const t = el("text", { x: cxx + 11, y: cy + 17, "font-size": c.f.size, fill: C.ink }, g); t.textContent = c.f.text;
    addTarget(c.f.text, cxx, cy, c.w, 24, { kind: "item", auto: true, text: true });
    await sleep(60);
  }
  setDiagram("image", box, anchors.length ? anchors : [{ name: it.caption || "picture", x: x + iw / 2, y: y + ih / 2, r: 6 }]);
}
RENDER.image = drawImage; DIAGRAMS.add("image");
