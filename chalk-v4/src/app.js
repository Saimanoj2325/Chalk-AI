/* ================= icons ================= */
const ICONS = {
  book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  settings: '<path d="M20 7h-9"/><path d="M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  hand: '<path d="M18 11V6a2 2 0 0 0-4 0v5"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
  pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3"/>',
  zoomout: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="M8 11h6"/>',
  zoomin: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="M8 11h6"/><path d="M11 8v6"/>',
  skip: '<polygon points="5 4 15 12 5 20 5 4"/><line x1="19" x2="19" y1="5" y2="19"/>',
  eraser: '<path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/>',
  mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  file: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  alert: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
  pencil: '<path d="M21.17 6.81a2.83 2.83 0 0 0-4-4L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z"/><path d="m15 5 4 4"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/>',
  minus: '<path d="M5 12h14"/>', plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  fit: '<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>',
  target: '<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/><circle cx="12" cy="12" r="2.5"/>',
  cc: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 10.5a2 2 0 1 0 0 3"/><path d="M16 10.5a2 2 0 1 0 0 3"/>',
  replay: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  volume: '<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/>',
  volumeoff: '<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/>',
  arrowup: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
};
const icon = (n, s = 18) => `<svg class="i" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ""}</svg>`;
document.querySelectorAll("[data-icon]").forEach((e) => e.insertAdjacentHTML("afterbegin", icon(e.dataset.icon, +e.dataset.size || 18)));

/* ================= theme ================= */
function applyTheme(t) { document.documentElement.dataset.theme = t; $("themeBtn").innerHTML = icon(t === "dark" ? "sun" : "moon"); }
applyTheme(store.get("theme", window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
$("themeBtn").onclick = () => { const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; store.set("theme", t); applyTheme(t); };

/* ================= toasts ================= */
function toast(msg, kind = "info", action0, sticky = false) {
  if (toast.last === msg && Date.now() - toast.at < 2500) return; toast.last = msg; toast.at = Date.now();
  const t = document.createElement("div");
  t.className = "toast " + kind;
  t.innerHTML = `<span class="ti">${icon(kind === "error" ? "alert" : kind === "success" ? "check" : "info", 17)}</span><span class="tm">${escapeHtml(msg)}</span>`;
  const dismiss = () => { t.classList.remove("in"); setTimeout(() => t.remove(), 250); };
  for (const action of (Array.isArray(action0) ? action0 : action0 ? [action0] : [])) {
    const b = document.createElement("button");
    b.textContent = action === "settings" ? "Open Settings" : action === "retry" ? "Try again" : action.label;
    b.onclick = () => { dismiss(); if (action === "settings") openSettings(); else if (action === "retry") startClass(); else action.run(); };
    t.appendChild(b);
  }
  const x = document.createElement("button"); x.className = "x"; x.innerHTML = icon("x", 14); x.title = "Dismiss"; x.onclick = dismiss; t.appendChild(x);
  $("toasts").appendChild(t);
  while ($("toasts").children.length > 3) $("toasts").firstChild.remove();
  requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add("in")));
  if (!sticky) setTimeout(dismiss, kind === "error" ? 9000 : 4200);
  return dismiss;
}

/* ================= settings ================= */
const PRESETS = {
  gemini: { baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai", model: "gemini-2.5-flash", name: "Gemini (free tier)", tag: "Generous free tier, needs a key", models: ["gemini-2.5-flash", "gemini-2.5-flash-lite"] },
  openrouter: { baseUrl: "https://openrouter.ai/api/v1", model: "openrouter/free", name: "OpenRouter", tag: "Free models, needs a key", models: ["openrouter/free"] },
  groq: { baseUrl: "https://api.groq.com/openai/v1", model: "openai/gpt-oss-120b", name: "Groq", tag: "Fast free tier, needs a key", models: ["openai/gpt-oss-120b", "qwen/qwen3-32b"] },
  nvidia: { baseUrl: "https://integrate.api.nvidia.com/v1", model: "meta/llama-3.3-70b-instruct", name: "NVIDIA NIM", tag: "Free dev credits, needs a key", models: ["meta/llama-3.3-70b-instruct"] },
  ollama: { baseUrl: "http://localhost:11434/v1", model: "qwen3:8b", name: "Ollama", tag: "On this computer, no key", models: ["qwen3:8b"] },
  custom: { baseUrl: "", model: "", name: "Custom", tag: "Any OpenAI-compatible API", models: [] },
};
const PRESET_HELP = {
  gemini: 'Free tier: get a key at <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a>. Uses Google\'s OpenAI-compatible endpoint with <code>gemini-2.5-flash</code>. The free tier is small (about 5 requests a minute and 20 a day on 2.5 Flash; one lesson uses roughly 25–35), so Chalk waits out per-minute limits; for longer study switch to <code>gemini-2.5-flash-lite</code> or another provider.',
  openrouter: 'Get a free key at <a href="https://openrouter.ai/keys" target="_blank" rel="noopener">openrouter.ai/keys</a>. The model <code>openrouter/free</code> routes to a free model for you.',
  groq: 'Get a free key at <a href="https://console.groq.com/keys" target="_blank" rel="noopener">console.groq.com/keys</a>. Default <code>openai/gpt-oss-120b</code>; <code>qwen/qwen3-32b</code> also works well.',
  nvidia: 'Get a key at <a href="https://build.nvidia.com" target="_blank" rel="noopener">build.nvidia.com</a> (free developer credits). Any chat model from the catalogue works, e.g. <code>meta/llama-3.3-70b-instruct</code>. If the browser blocks the request (CORS), run it through a local proxy and use Custom.',
  ollama: 'Runs privately on your computer. Run <code>ollama pull qwen3:8b</code>, then start it with <code>OLLAMA_ORIGINS=* ollama serve</code> so this page can reach it.',
  custom: "Any endpoint that speaks the OpenAI <code>/chat/completions</code> format (LM Studio, vLLM, Together…).",
};
const CFG_DEFAULTS = { lang: "en", bilingual: false, preset: "openrouter", baseUrl: PRESETS.openrouter.baseUrl, model: PRESETS.openrouter.model, figModel: "", apiKey: "", voice: "", rate: 1,
  imageSource: "auto", checkMode: "socratic", geminiKey: "", geminiModel: "", comfyOn: false, comfyUrl: "http://127.0.0.1:8188", comfyCkpt: "", comfy3d: "", use3d: true };
let cfg = Object.assign({}, CFG_DEFAULTS, store.get("cfg", {}));
const EXTRA_FIELDS = ["lang", "imageSource", "checkMode", "geminiKey", "geminiModel", "comfyUrl", "comfyCkpt", "comfy3d"], EXTRA_CHECKS = ["comfyOn", "use3d", "bilingual"];
const needsKey = () => !cfg.apiKey && cfg.preset !== "ollama" && cfg.preset !== "custom";
function renderPresets() {
  $("presetGrid").innerHTML = Object.entries(PRESETS).map(([k, p]) => `<button class="preset ${$("preset").value === k ? "on" : ""}" data-k="${k}"><b>${p.name}</b><span>${p.tag}</span></button>`).join("");
  $("presetGrid").querySelectorAll(".preset").forEach((b) => (b.onclick = () => { $("preset").value = b.dataset.k; const p = PRESETS[b.dataset.k]; $("baseUrl").value = p.baseUrl; $("model").value = p.model; renderPresets(); }));
  $("presetHelp").innerHTML = PRESET_HELP[$("preset").value] || "";
  if ($("modelList")) $("modelList").innerHTML = (PRESETS[$("preset").value]?.models || []).map((m) => `<option value="${m}"></option>`).join("");
  $("apiKey").placeholder = $("preset").value === "ollama" ? "Not needed for Ollama" : "Paste your key";
}
function loadSettingsUI() {
  $("preset").value = cfg.preset; $("baseUrl").value = cfg.baseUrl; $("model").value = cfg.model;
  $("apiKey").value = cfg.apiKey; $("figModel").value = cfg.figModel || ""; $("rate").value = cfg.rate; $("voice").value = cfg.voice || "";
  for (const k of EXTRA_FIELDS) if ($(k)) $(k).value = cfg[k] ?? CFG_DEFAULTS[k];
  for (const k of EXTRA_CHECKS) if ($(k)) $(k).checked = !!cfg[k];
  renderPresets();
}
function readSettings() {
  cfg = { ...cfg, preset: $("preset").value, baseUrl: $("baseUrl").value.trim().replace(/\/+$/, ""), model: $("model").value.trim(), figModel: $("figModel").value.trim(), apiKey: $("apiKey").value.trim(), voice: $("voice").value, rate: parseFloat($("rate").value) || 1 };
  for (const k of EXTRA_FIELDS) if ($(k)) cfg[k] = $(k).value.trim();
  for (const k of EXTRA_CHECKS) if ($(k)) cfg[k] = $(k).checked;
  if (cfg.comfy3d) { try { JSON.parse(cfg.comfy3d.replace(/%PROMPT%|%IMAGE%/g, "x")); } catch { toast("The 3D workflow isn't valid JSON — it will be ignored.", "error"); } }
  store.set("cfg", cfg); updateProviderLine();
}
function openSettings(firstRun = false) {
  loadSettingsUI();
  $("setTitle").textContent = firstRun ? "Connect a free model" : "Settings";
  $("setLead").textContent = firstRun ? "Chalk runs on free, open models. Pick a provider and paste a key — it stays in this browser only." : "Keys stay in this browser only.";
  $("testOut").textContent = "";
  openLayer("settingsModal");
  setTimeout(() => (needsKey() ? $("apiKey") : $("saveSettings")).focus(), 60);
}
$("saveSettings").onclick = () => { readSettings(); if ($("langSel")) $("langSel").value = narrLang(); pickVoice.warned = false; closeLayers(); renderDemoCards(); toast("Settings saved.", "success"); };
$("settingsBtn").onclick = () => openSettings();
$("settingsClose").onclick = () => closeLayers();
$("providerChange").onclick = () => openSettings();
$("testBtn").onclick = async () => {
  readSettings(); $("testOut").textContent = "Testing…";
  try { const r = await llm([{ role: "user", content: "Reply with the single word: ready" }], { maxTokens: 30 }); $("testOut").textContent = "✓ Model says: " + r.slice(0, 60); }
  catch (e) { $("testOut").textContent = "✕ " + friendlyError(e).msg; }
};
function updateProviderLine() { $("providerLine").textContent = `Model: ${PRESETS[cfg.preset]?.name || "Custom"} · ${cfg.model || "not set"}`; }

/* ================= layers (modal / drawer / menu) ================= */
function openLayer(id) { closeLayers(); $(id).classList.add("open"); $("scrim").classList.add("open"); if (id === "drawer") renderNotes(); }
function closeLayers() { ["settingsModal", "drawer"].forEach((id) => $(id).classList.remove("open")); $("scrim").classList.remove("open"); $("levelMenu").classList.remove("open"); }
const anyLayerOpen = () => $("settingsModal").classList.contains("open") || $("drawer").classList.contains("open") || $("levelMenu").classList.contains("open");
$("scrim").onclick = closeLayers;

/* ================= LLM (retries with backoff, timeouts, per-lesson abort, JSON repair + continuation) ================= */
class Abort extends Error { constructor() { super("aborted"); this.name = "Abort"; } }
let inflight = null, LESSON = null; // LESSON: AbortController for the running lesson
const LLM_TIMEOUT = 120000;
async function llmCall(messages, { maxTokens = 1200, json = false, temperature = 0.4, model, timeout = LLM_TIMEOUT, noReason = false } = {}) {
  if (!cfg.baseUrl || !cfg.model) throw Object.assign(new Error("No provider set"), { kind: "nosetup" });
  const headers = { "Content-Type": "application/json" };
  if (cfg.apiKey) headers.Authorization = "Bearer " + cfg.apiKey;
  if (cfg.baseUrl.includes("openrouter")) { headers["HTTP-Referer"] = location.origin && location.origin !== "null" ? location.origin : "http://localhost"; headers["X-Title"] = "Chalk tutor"; }
  // Qwen3: "/no_think" switches reasoning off, which keeps small models fast and the JSON clean
  const msgs = messages.map((m, i) => (i === 0 && m.role === "system" && /qwen3/i.test(model || cfg.model) ? { ...m, content: m.content + "\n/no_think" } : m));
  const body = { model: model || cfg.model, messages: msgs, max_tokens: maxTokens, temperature };
  if (json && cfg.preset !== "openrouter") body.response_format = { type: "json_object" };
  // reasoning models spend max_tokens on hidden thinking: keep it off/low so lesson JSON isn't cut short
  const mdl = String(body.model);
  if (noReason) {} else if (/generativelanguage\.googleapis/.test(cfg.baseUrl) && /flash/i.test(mdl)) body.reasoning_effort = "none";
  else if (/gpt-oss/i.test(mdl)) body.reasoning_effort = "low";
  const ctrl = new AbortController(); inflight = ctrl; let timedOut = false;
  const tm = setTimeout(() => { timedOut = true; ctrl.abort(); }, timeout);
  const outer = LESSON && LESSON.signal, onAb = () => ctrl.abort();
  if (outer) outer.addEventListener("abort", onAb, { once: true });
  let res;
  try { res = await fetch(cfg.baseUrl + "/chat/completions", { method: "POST", headers, body: JSON.stringify(body), signal: ctrl.signal }); }
  catch (e) {
    if (state.ended || (outer && outer.aborted)) throw new Abort();
    if (timedOut) throw Object.assign(new Error("The model took too long to answer"), { kind: "timeout" });
    throw Object.assign(new Error("Network error: " + e.message), { kind: "network" });
  } finally { clearTimeout(tm); if (outer) outer.removeEventListener("abort", onAb); if (inflight === ctrl) inflight = null; }
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    if (res.status === 400 && body.reasoning_effort && /reasoning/i.test(t)) return llmCall(messages, { maxTokens, json, temperature, model, timeout, noReason: true });
    if (res.status === 400 && body.response_format && /response_format|json/i.test(t)) return llmCall(messages, { maxTokens, json: false, temperature, model, timeout, noReason });
    // Retry-After header, or Gemini's "Please retry in 11.2s" / RetryInfo "retryDelay": "11s" in the body
    const ra = +res.headers.get("retry-after") || +((t.match(/retry in ([\d.]+)\s*s/i) || t.match(/"retryDelay"\s*:\s*"([\d.]+)s"/) || [])[1]) || 0;
    // a per-day quota (Gemini free tier: ~20 requests/day on 2.5 Flash) won't clear by waiting a minute: don't retry, say so
    if ([400, 404, 415, 422].includes(res.status) && messages.some((m) => Array.isArray(m.content)) && /image|vision|multimodal|modalit|content.{0,40}(string|text)|unsupported/i.test(t)) throw Object.assign(new Error("This model can't read images"), { status: res.status, kind: "novision" });
    const daily = res.status === 429 && /per ?day|perday|retry in \d+h/i.test(t);
    throw Object.assign(new Error(res.status + " " + t.slice(0, 200)), { status: res.status, retryAfter: ra, daily });
  }
  let data; try { data = await res.json(); } catch { throw Object.assign(new SyntaxError("The provider sent an unreadable reply"), { kind: "garbled" }); }
  const ch = data.choices?.[0] || {};
  let text = ch.message?.content ?? ch.text ?? "";
  if (Array.isArray(text)) text = text.map((p) => p.text || "").join("");
  return { text: stripThink(text), finish: ch.finish_reason || "" };
}
const retryable = (e) => e && !(e instanceof Abort) && !e.daily && (e.kind === "network" || e.kind === "timeout" || e.kind === "garbled" || e.status === 429 || e.status === 408 || (e.status >= 500 && e.status < 600));
async function withRetry(fn, { tries = 3, label = "" } = {}) {
  let last;
  for (let i = 0; i < tries + 2; i++) {
    try { return await fn(i); } catch (e) {
      // free tiers rate-limit per minute (Gemini: 5 req/min): 429s get two extra, longer waits before we ask the learner
      last = e; if (!retryable(e) || i >= (e.status === 429 ? tries + 1 : tries - 1)) throw e;
      const wait = Math.min(e.status === 429 ? 65000 : 15000, e.retryAfter ? e.retryAfter * 1000 + 300 : (e.status === 429 ? 4000 : 1200) * Math.pow(2.4, i)) + Math.random() * 400;
      if (e.status === 429 && typeof setStatus === "function") setStatus("Model busy — retrying…", "busy");
      console.warn(`retry ${label} in ${Math.round(wait)}ms:`, e.message);
      for (let t = 0; t < wait; t += 200) { if (state.ended) throw new Abort(); await sleep(200); }
    }
  }
  throw last;
}
async function llm(messages, opts = {}) { return (await withRetry(() => llmCall(messages, opts), { label: "llm" })).text; }
function stripThink(t) { return String(t || "").replace(/<think>[\s\S]*?<\/think>/gi, "").replace(/^[\s\S]*?<\/think>/i, "").replace(/<think>[\s\S]*$/i, "").trim(); }
function closeJSON(t) {
  const st = []; let inS = false, esc = false;
  for (const c of t) {
    if (inS) { if (esc) esc = false; else if (c === "\\") esc = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === "{" || c === "[") st.push(c === "{" ? "}" : "]"); else if (c === "}" || c === "]") st.pop();
  }
  let out = t; if (inS) out += '"';
  out = out.replace(/,\s*$/, "").replace(/,?\s*"[^"]*"\s*:\s*$/, "").replace(/:\s*$/, ": null");
  return out + st.reverse().join("");
}
// Repairs the usual small-model JSON damage: fences, comments, smart quotes, trailing commas, single quotes, truncation
function repairJSON(t) {
  return t.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\/\/[^\n"]*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/,\s*([}\]])/g, "$1").replace(/([{,]\s*)'([^'"\n]+)'\s*:/g, '$1"$2":').replace(/:\s*'([^'\n]*)'/g, ': "$1"')
    .replace(/([{,]\s*)([A-Za-z_][A-Za-z0-9_]*)\s*:/g, '$1"$2":').replace(/}\s*{/g, "},{").replace(/]\s*\[/g, "],[").replace(/"\s*\n\s*"/g, '",\n"');
}
function parseJSON(text) {
  let t = String(text).replace(/```(?:json)?/gi, "").trim();
  const s = t.search(/[[{]/); if (s < 0) throw new SyntaxError("no JSON in reply");
  t = t.slice(s);
  const tryParse = (x) => { try { return JSON.parse(x.replace(/,\s*([}\]])/g, "$1")); } catch { try { return JSON.parse(repairJSON(x)); } catch { return undefined; } } };
  const end = Math.max(t.lastIndexOf("}"), t.lastIndexOf("]"));
  let v = end >= 0 ? tryParse(t.slice(0, end + 1)) : undefined; if (v !== undefined) return v;
  v = tryParse(closeJSON(t)); if (v !== undefined) return v; // truncated by max_tokens
  let cut = t.lastIndexOf("}"), guard = 0;
  while (cut > 0 && guard++ < 80) { v = tryParse(closeJSON(t.slice(0, cut + 1))); if (v !== undefined) return v; cut = t.lastIndexOf("}", cut - 1); }
  throw new SyntaxError("Bad JSON from model");
}
// JSON from the model: repair, then (if it was cut off by max_tokens) ask it to continue, then re-ask once
async function llmJSON(messages, opts = {}, tries = 2) {
  let last;
  for (let i = 0; i <= tries; i++) {
    const r = await withRetry(() => llmCall(messages, { ...opts, json: true }), { label: "json" });
    if (state.ended) throw new Abort();
    let raw = r.text;
    if (r.finish === "length" && opts.continuation !== false) {
      try { // continuation: small free models often stop mid-scene
        const more = await llmCall([...messages, { role: "assistant", content: raw }, { role: "user", content: "Continue the JSON exactly where you stopped. Output only the remaining characters." }], { ...opts, json: false, maxTokens: Math.min(2500, opts.maxTokens || 1500) });
        const joined = raw + more.text.replace(/^```(?:json)?/i, "");
        try { const v = parseJSON(joined); if (v && (!v.steps || v.steps.length)) return v; } catch {}
      } catch (e) { if (e instanceof Abort) throw e; }
    }
    try { const v = parseJSON(raw); if (v && typeof v === "object") return v; throw new SyntaxError("empty"); } catch (e) {
      last = e;
      messages = [...messages, { role: "assistant", content: raw.slice(0, 1500) }, { role: "user", content: "That was not valid JSON. Reply again with ONLY the JSON object, nothing else, and keep it shorter." }];
    }
  }
  throw last;
}
function friendlyError(e) {
  if (e && e.kind === "novision") return { msg: `"${cfg.model}" can't read photos. For Snap notes pick a vision model in Settings: gemini-2.5-flash (Gemini), or on OpenRouter a free vision model such as qwen/qwen2.5-vl-72b-instruct:free or meta-llama/llama-4-maverick:free.`, action: "settings" };
  if (e && e.kind === "nosetup") return { msg: "Pick a model provider in Settings to start.", action: "settings" };
  const st = e && e.status;
  if ((st === 401 || st === 403) && !cfg.apiKey) return { msg: "Add your API key in Settings.", action: "settings" };
  if (st === 401 || st === 403) return { msg: "Your API key was rejected. Check it in Settings.", action: "settings" };
  if (st === 402) return { msg: "That model needs credits. Switch to a free one like openrouter/free in Settings.", action: "settings" };
  if (st === 404) return { msg: `Model "${cfg.model}" wasn't found. Check the model name in Settings.`, action: "settings" };
  if (st === 429 && e.daily) return { msg: "Today's free quota for this model is used up. Pick another model or provider in Settings (e.g. gemini-2.5-flash-lite, Groq or OpenRouter), or come back tomorrow.", action: "settings" };
  if (st === 429) return { msg: "The free model is busy (rate-limited). Wait a minute, or switch provider in Settings.", action: "retry" };
  if (st >= 500) return { msg: "The model provider is having trouble right now. Try again in a moment.", action: "retry" };
  if (e && e.kind === "timeout") return { msg: "The model is taking too long. Try again, or pick a faster model in Settings.", action: "retry" };
  if (e && e.kind === "network") return cfg.preset === "ollama" ? { msg: "Can't reach Ollama. Start it with OLLAMA_ORIGINS=* ollama serve.", action: "settings" } : { msg: "Couldn't reach the model. Check your connection or the Base URL in Settings.", action: "settings" };
  if (e instanceof SyntaxError || (e && e.kind === "garbled")) return { msg: "The model's reply came back garbled. Try again, or pick a bigger model in Settings.", action: "retry" };
  return { msg: String((e && e.message) || e).slice(0, 160), action: "retry" };
}
/* ================= levels & domains ================= */
const LEVELS = ["intuition", "student", "deep"];
// Levels say how DEEP to go; the domain says what "deeper" means. Depth is never "more math" by default.
const LEVEL_INFO = {
  intuition: { name: "Intuition", short: "Plain words, everyday analogies, the main parts.", guide: "INTUITION level: plain words, no jargon, one everyday analogy per idea, only the main parts. No formulas." },
  student: { name: "Student", short: "Key terms, named parts and how they work, one worked example.", guide: "STUDENT level: define the key terms, name the real parts and what each one does, walk through one concrete example or process step by step." },
  deep: { name: "Deep dive", short: "Expert detail in the subject's own terms: mechanisms and specifics.", guide: "DEEP DIVE level: expert detail in this subject's own terms - finer structure, mechanisms, evidence, edge cases and real-world use." },
};
const NO_MATH = "Use formulas ONLY when the subject genuinely uses math; never add math to non-quantitative topics.";
const DOMAINS = {
  math: { name: "Math", quant: true, depth: { intuition: "pictures and everyday meaning of the idea, no symbols", student: "definitions, notation and one worked example with real numbers", deep: "proofs, derivations, general cases and connections to other results" } },
  physics: { name: "Physics", quant: true, depth: { intuition: "everyday phenomena and what is pushing or flowing, no equations", student: "named quantities with units, the key law, one worked example", deep: "derivations, the governing equations, limits of the model, real measurements" } },
  "cs-ml": { name: "CS & ML", quant: true, depth: { intuition: "what it does and why, with an everyday analogy", student: "the parts, how data moves through them, one small traced example", deep: "the algorithm precisely, equations and complexity, trade-offs, failure modes and practical tuning" } },
  chemistry: { name: "Chemistry", quant: true, depth: { intuition: "what the particles are doing, with analogies", student: "named substances, structures and reaction steps, balanced equations where they apply", deep: "mechanisms, bonding and energetics, rates and equilibria, lab and industrial practice" } },
  "biology-medicine": { name: "Biology", quant: false, depth: { intuition: "an everyday analogy and the main parts", student: "named structures and their functions, the process steps in order, one labelled anatomical or process diagram", deep: "tissue- and cell-level detail (histology), physiological mechanisms (e.g. gas exchange driven by partial-pressure gradients, surfactant, control by the medullary respiratory centres), regulation and clinical relevance; formulas only if the concept genuinely uses them" } },
  "history-social": { name: "History", quant: false, depth: { intuition: "the story: who, what, and why it mattered, in plain words", student: "causes, key actors, a timeline of events, and consequences", deep: "primary sources and evidence, competing interpretations (historiography), long-term causes and context" } },
  "language-arts": { name: "Language & arts", quant: false, depth: { intuition: "the big idea with familiar examples", student: "named techniques, structure and terms, with one close reading of an example", deep: "context, form and style in detail, critical interpretations and comparisons" } },
  economics: { name: "Economics", quant: true, depth: { intuition: "everyday choices, incentives and trade-offs, no equations", student: "key terms, a supply-demand or flow diagram, one worked example with numbers", deep: "formal models and their equations, assumptions, evidence and policy debates" } },
  other: { name: "General", quant: false, depth: { intuition: "plain words and an everyday analogy", student: "named parts, how they work, one concrete example", deep: "specialist detail, mechanisms, evidence and edge cases in the subject's own terms" } },
};
const DOMAIN_IDS = Object.keys(DOMAINS);
function normDomain(raw, topic = "") {
  const d = String(raw || "").toLowerCase();
  if (DOMAINS[d]) return d;
  const pick = (t) => {
    if (/bio|med|anatom|physio|health|cell|organ|ecolog|gene|zoo|botan|neuro(?!al net)/.test(t)) return "biology-medicine";
    if (/machine learning|\bml\b|\bai\b|comput|program|algorithm|software|neural net|data|transformer|cs\b/.test(t)) return "cs-ml";
    if (/chem/.test(t)) return "chemistry";
    if (/phys|mechanic|electric|optic|quantum|thermo|circuit/.test(t)) return "physics";
    if (/math|algebra|calcul|geometr|statist|probab|theorem|fourier|bayes/.test(t)) return "math";
    if (/econ|market|financ|money|trade/.test(t)) return "economics";
    if (/hist|war|revolution|empire|politic|social|civil|sociol|geograph|law/.test(t)) return "history-social";
    if (/language|literat|poem|poetry|grammar|writing|art|music|novel/.test(t)) return "language-arts";
    return "";
  };
  return pick(d) || pick(String(topic).toLowerCase()) || "other";
}
const domOf = () => state.lesson?.domain || "other";
// Depth guidance for this level IN this domain, plus the no-math rule (repeated in every prompt)
function levelGuide(level, domain) {
  const D = domain && DOMAINS[domain];
  return `${LEVEL_INFO[level].guide}${D ? `\nSubject domain: ${D.name}. Going deeper here means: ${D.depth[level]}.` : ""}\n${NO_MATH}${D && !D.quant ? " This subject is not quantitative: no formula or plot items unless a real formula is central to the concept." : ""}`;
}

/* ================= prompts (v4: long, textbook-grade sections, every visual choice made by the model) ================= */
const TUTOR = (level, domain) => `You are Chalk, a warm, personal 1-on-1 teacher at an infinite whiteboard. You sound like a real, kind teacher sitting next to the learner, never like a textbook.
Teach the way great teachers do: open with a hook (a question or everyday puzzle), connect to what they already know, say the goal in one line, explain with an analogy first and then the precise idea, build it step by step on the board, THINK ALOUD when solving ("first I notice...", "why do I divide here? because..."), name and fix a common misconception, show a worked example and then give them a "your turn" and wait for their answer, ask why-questions, connect it to the real world, and close with a recap plus what's next.
Talk to the learner as "you". Paint a clear mental picture: arrow chains for sequences, before/after comparisons for changes, and always point at the board ("see this part here?"). Short spoken sentences.
NARRATION ("say") IS READ ALOUD BY A VOICE: write it as plain spoken English with no symbols at all. No arrows (say "leads to" / "gives" / "becomes"), no markdown, asterisks, bullets, brackets or emojis, no abbreviations (say "for example", "that is", "versus"). Write maths the way a teacher says it: "x squared", "v equals u plus a t", "a over b", "the square root of x", "is less than or equal to", "metres per second squared", "kilometres per hour", "delta v over delta t". Symbols belong on the BOARD only.
${levelGuide(level, domain)}
${langGuide()}You DRAW THE REAL THING (the actual organ, cell, network, curve, molecule, machine...), write every key term, and point at each part while you explain it.`;

const FIGURE_LIST = () => Object.entries(FIGS).map(([k, f]) => `${k}: ${f.parts.filter((p) => !p.hidden).map((p) => p.name).join(", ")}${f.insets ? ` (insets: ${Object.keys(f.insets).join(", ")})` : ""}`).join("\n");

const ITEMS_DOC = (quant) => `ITEMS (never give pixel positions; the board lays everything out in columns):
{"type":"heading","text":"section name"}  {"type":"subheading","text":"Upper airway"}
{"type":"point","text":"one line with *key term* in asterisks"}  {"type":"bullets","items":["Warms and *filters incoming air*","..."]}
{"type":"chain","items":["Nasal cavity","Pharynx","Larynx"]}  (arrow chain: a path or sequence)
{"type":"table","columns":["Phase","Diaphragm","Chest volume"],"rows":[["Inhalation","Contracts","Increases"]]}
{"type":"callout","tone":"analogy|tip|misconception|example|definition|why","text":"..."}  (sticky note)
{"type":"compare","left":{"title":"Before","items":[".."]},"right":{"title":"After","items":[".."]}}  (before/after, A vs B)
{"type":"flowchart","nodes":[{"id":"a","label":"Start","shape":"oval"},{"id":"b","label":"Is it hot?","shape":"diamond"},{"id":"c","label":"Sweat","shape":"box"}],"edges":[["a","b"],["b","c","yes"]]}  (processes, decisions, algorithms)
{"type":"diagram","elements":[{"id":"sun","shape":"ellipse","at":[2,2],"size":[2,2],"label":"Sun"},{"id":"leaf","shape":"box","at":[8,5],"size":[3,1.4],"label":"Leaf"}],"arrows":[["sun","leaf","light"]]}  (free excalidraw-style sketch on a 12x8 grid: at=[col,row] centre, size=[cols,rows])
{"type":"figure","name":"human eye","parts":["lens","retina"]}  (hand-drawn labelled structure; any name works)
{"type":"figure","name":"respiratory_system","inset":"alveoli"}  (close-up of the figure already drawn)
{"type":"image","prompt":"labeled diagram of an alveolus wrapped in capillaries, O2 and CO2 arrows","query":"alveolus capillary","caption":"Alveolus and capillary","labels":["Alveolus","Capillary",{"text":"Red blood cell","at":[0.62,0.7]}],"source":"wikimedia|generate"}  (query = 2-4 word Wikimedia search; a label with "at":[x,y] (0-1 fractions of the picture) gets a callout with a leader line)  (a real picture when a drawing can't show it well: organisms, apparatus, places, art, processes. Describe a DIAGRAM, never people. source wikimedia = standard textbook diagram (always use wikimedia for anatomy/medicine), generate = custom schematic illustration)
{"type":"3d","title":"Water molecule","objects":[{"name":"oxygen","shape":"sphere","at":[0,0,0],"size":1,"color":"red"},{"name":"hydrogen","shape":"sphere","at":[1.2,0.9,0],"size":0.6,"color":"white"},{"name":"bond","shape":"cylinder","from":[0,0,0],"to":[1.2,0.9,0],"size":0.15}],"animate":[{"target":"hydrogen","kind":"pulse"}]}  (3D when depth matters: molecules, atoms, orbits, DNA, crystal lattices, vectors, solids; shapes sphere|box|cylinder|cone|torus|arrow|line; animate kind rotate|orbit|pulse|bob; or {"type":"3d","preset":"dna_helix|atom|solar_system|vector_field|crystal"})
{"type":"timeline","events":[{"when":"1789","label":"Revolution begins"}]}
{"type":"cycle","items":["A","B","C"]}  {"type":"tree","root":{"label":"8","children":[{"label":"3"}]}}  {"type":"stack","items":["Top","Bottom"]}
{"type":"graph","nodes":["A","B"],"edges":[["A","B","label"]],"directed":true}  {"type":"venn","left":"Cats","right":"Dogs","both":["Pets"]}
{"type":"network","layers":[3,4,2],"names":["Input","Hidden","Output"]}  {"type":"signal"}  (data flowing through the last network)
{"type":"sketch","shapes":[{"shape":"circle","at":[6,4],"r":1,"label":"nucleus"},{"shape":"arrow","at":[2,6],"to":[5,5],"label":"force"}]}
{"type":"label","text":"Rings keep it open","target":"trachea"}  (note with an arrow to a part of the last diagram)
{"type":"mcq","q":"Why are alveoli tiny and numerous?","options":["Huge surface area","Thick walls pump air","They filter dust"],"answer":0,"why":"one sentence","hint":"a nudge that does not give it away"}  (inline check question card; the learner clicks)
{"type":"recap","items":["Airflow path: nose → alveoli","..."]}  (end of every section)
{"type":"clear"}  (start a fresh column)   {"type":"erase","target":"wrong idea"}  (cross out something on the board)
${quant ? `{"type":"formula","text":"Diffusion rate ∝ Surface area × ΔP / Thickness","label":"Fick's law"}  (" / " makes a real fraction; written term by term as you speak)
{"type":"solution","title":"Worked example","lines":[{"math":"2x + 3 = 11","note":"start"},{"math":"2x = 8","note":"subtract 3 from both sides"},{"math":"x = 4","note":"divide by 2"}]}  (aligned at "=", notes say what we did, last line boxed; "strike":"3" crosses out a cancelled term)
{"type":"plot","fn":"1/(1+exp(-x))","xmin":-6,"xmax":6,"label":"sigmoid"}  {"type":"matrix","rows":[[1,2],[3,4]],"label":"W"}  {"type":"bars","labels":["A","B"],"values":[3,5]}  {"type":"numberline","min":-5,"max":5,"points":[{"at":2,"label":"x"}],"interval":[-1,3]}` : `{"type":"formula","text":"..."}  (ONLY if this subject genuinely uses one)`}`;

const SCENE_SCHEMA = ({ steps = "10-18", heading = true, domain } = {}) => {
  const quant = !!(domain && DOMAINS[domain]?.quant);
  return `Return ONLY JSON: {"steps":[{"say":"2-4 spoken sentences","draw":ITEM or [ITEM, ITEM] or null,"mark":MARK (optional),"place":"below|new_column" (optional),"ask":ASK (optional)}]}
ASK = a "your turn" pause: the tutor waits for the learner's own typed or spoken answer, then judges it: {"q":"Solve x² − 5x + 6 = 0","expect":["2","3"],"all":true,"answer":"x = 2 or x = 3, because (x − 2)(x − 3) = 0","key_points":["x = 2","x = 3"]}  (expect = numbers or key words a right answer contains)

${ITEMS_DOC(quant)}

MARK = the pencil marks something already written while you say it: {"target":"alveoli","style":"highlight","at":"alveoli"}
- target: text or a part ALREADY on the board, spelled exactly as drawn (a *key term*, a chain link, a table cell or "row,col", a figure part, a node, a formula symbol, an image label).
- at: one word of this step's "say"; the mark lands when you speak it.
- style: highlight (marker swipe over written words), underline, circle (round off a part), box, tick, arrow, strike. Omit to let the board pick.

HOW TO TEACH A SECTION (like a great 1-on-1 teacher, adapted to the topic):
1. heading, spoken as a hook (a question or everyday puzzle) and a link to what they already know; say the goal. 2. the core idea / definition as a point or bullets with *key terms*. 3. an analogy callout (everyday picture). 4. THE REAL PICTURE: figure, image, 3d, diagram, flowchart, network, plot... whatever shows it best. 5-9. mechanism step by step: label parts, chains for paths, a table or compare for before/after, marks on every part as you name it. 10. a worked example, thinking aloud${quant ? " (solution with real numbers, notes say what we did and why)" : " (a story, case or traced example; no formulas)"}, then a "your turn" step with ask. 11. a common misconception callout. 12. a real-world link (callout tone example). 13. at most ONE check for the whole section: a your-turn ask OR one mcq (a why / predict / spot-the-error question beats recall), with a "hint". Last: a recap block, and say what's next.
BOARD-FIRST: anything you say that is a key term, number, formula, list or sequence must ALSO be on the board in the same step. "say" is fuller (2-4 sentences) but board text stays short (max ~10 words per line). Use "place":"new_column" only for a big new picture when the current column is busy.
RULES: ${steps} steps. ${heading ? "Step 1 is the heading." : "No heading."} Mark only things already drawn. Use at most one image and at most one 3d per section, only when they add something a drawing can't. Vary the visuals: do not repeat the same item type more than three times in a row.
${NO_MATH}${domain && DOMAINS[domain] && !quant ? ` This lesson is ${DOMAINS[domain].name}: no formula, plot, solution or numberline items.` : ""}`;
};

const EXAMPLE_QUANT = `EXAMPLE (Student level, Physics) for section 2 "Ohm's law in a circuit":
{"steps":[
{"say":"Now let's see what actually decides how much current flows. This is Ohm's law, and it's the rule behind almost every circuit you'll meet.","draw":{"type":"heading","text":"Ohm's law in a circuit"}},
{"say":"Current is how much charge flows past a point each second. Voltage is the push, and resistance is how hard the path fights back.","draw":{"type":"bullets","items":["*Current* I: charge per second (amps)","*Voltage* V: the push (volts)","*Resistance* R: opposition (ohms)"]},"mark":{"target":"Voltage","style":"highlight","at":"push"}},
{"say":"Picture water in a pipe. The pump pressure is the voltage, the flow of water is the current, and a narrow section of pipe is the resistance.","draw":{"type":"callout","tone":"analogy","text":"Pump pressure = *voltage*, water flow = *current*, narrow pipe = *resistance*"}},
{"say":"Here's a simple loop: a battery pushes current through a resistor and back again.","draw":{"type":"diagram","elements":[{"id":"bat","shape":"box","at":[2,4],"size":[2.4,1.6],"label":"Battery 12 V"},{"id":"res","shape":"box","at":[9,4],"size":[2.6,1.4],"label":"Resistor 4 Ω"},{"id":"amm","shape":"ellipse","at":[6,1.4],"size":[2,1.2],"label":"Ammeter"}],"arrows":[["bat","amm","current I"],["amm","res",""],["res","bat",""]]}},
{"say":"The law itself says the current equals the voltage divided by the resistance. Double the push and you double the flow.","draw":{"type":"formula","text":"I = V / R","label":"Ohm's law"},"mark":{"target":"V","style":"circle","at":"voltage"}},
{"say":"So a bigger resistance on the bottom means a smaller current. See how R sits underneath?","draw":null,"mark":{"target":"R","style":"circle","at":"resistance"}},
{"say":"Let's work one out together with the numbers from our circuit: twelve volts across four ohms.","draw":{"type":"solution","title":"Worked example","lines":[{"math":"I = V / R","note":"Ohm's law"},{"math":"I = 12 / 4","note":"put in V = 12 V, R = 4 Ω"},{"math":"I = 3 A","note":"divide"}]},"mark":{"target":"I = 3 A","style":"box","at":"three"}},
{"say":"Your turn now, and take your time. A 9 volt battery drives current through a 3 ohm resistor. What's the current? Type your answer.","draw":{"type":"callout","tone":"tip","title":"Your turn","text":"9 V across 3 Ω: what is *I*?"},"ask":{"q":"9 V across 3 Ω: what is I?","expect":["3"],"answer":"I = V / R = 9 / 3 = 3 A","key_points":["I = V / R","3 A"]}},
{"say":"What happens if we swap in an eight ohm resistor? The push is the same, the path is twice as hard, so the current halves.","draw":{"type":"compare","left":{"title":"R = 4 Ω","items":["I = 3 A","brighter bulb"]},"right":{"title":"R = 8 Ω","items":["I = 1.5 A","dimmer bulb"]}}},
{"say":"Plot current against voltage for one resistor and you get a straight line through zero. The steeper the line, the smaller the resistance.","draw":{"type":"plot","fn":"x/4","xmin":0,"xmax":12,"label":"I vs V for R = 4 Ω"}},
{"say":"A very common mistake is thinking the current gets used up as it goes round. It doesn't: the same current flows everywhere in a single loop.","draw":{"type":"callout","tone":"misconception","text":"Current is NOT used up: the same *current* flows all the way round a single loop"}},
{"say":"This is why your phone charger is rated in volts and amps, and why thin long wires get warm: more resistance.","draw":{"type":"callout","tone":"example","text":"Chargers list V and A; long thin wires have more R and heat up"}},
{"say":"Quick check before we move on.","draw":{"type":"mcq","q":"A 6 V battery drives current through a 3 Ω resistor. What is I?","options":["2 A","18 A","0.5 A","3 A"],"answer":0,"why":"I = V / R = 6 / 3 = 2 A."}},
{"say":"Let's recap what is on the board.","draw":{"type":"recap","items":["I = V / R: push over opposition","Bigger R, smaller I for the same V","Same current all round one loop"]}}
]}`;

const EXAMPLE_BIO = `EXAMPLE (Student level, Biology, no formulas) for section 1 "Airway Structures & Airflow Path":
{"steps":[
{"say":"Let's follow one breath of air from your nose all the way down. Think of the airways as an upside-down tree, with the trunk at your throat.","draw":{"type":"heading","text":"Airway Structures & Airflow Path"}},
{"say":"Here's the whole system. Air comes in through the nose, down the windpipe, and splits into the two lungs.","draw":{"type":"figure","name":"respiratory_system","parts":["nasal cavity","pharynx","larynx","trachea","bronchi","left lung","diaphragm"]}},
{"say":"The upper airway is the nose, throat and voice box. Air passes through them in that order.","draw":[{"type":"subheading","text":"Upper airway"},{"type":"chain","items":["Nasal cavity","Pharynx","Larynx"]}],"mark":{"target":"Pharynx","style":"highlight","at":"throat"}},
{"say":"On the way it gets warmed, humidified, and filtered by sticky mucus and tiny hairs called cilia.","draw":{"type":"bullets","items":["Warms, humidifies and *filters incoming air*","Mucus traps dust; *cilia* sweep it out"]},"mark":{"target":"filters incoming air","style":"underline","at":"filtered"}},
{"say":"Then the lower airway: the trachea splits into bronchi, which split again and again into tiny bronchioles.","draw":[{"type":"subheading","text":"Lower conducting airway"},{"type":"chain","items":["Trachea","Bronchi","Bronchioles"]}],"mark":{"target":"trachea","style":"circle","at":"trachea"}},
{"say":"The trachea and bronchi stay open because they're held by rings of cartilage, a bit like the ribs of a vacuum-cleaner hose.","draw":{"type":"callout","tone":"analogy","text":"Cartilage rings work like the ribs of a vacuum hose: they stop the tube collapsing"},"mark":{"target":"bronchi","style":"circle","at":"bronchi"}},
{"say":"At the very end are the alveoli, millions of tiny air sacs. Here's what one looks like up close, wrapped in capillaries.","draw":{"type":"image","prompt":"alveolus wrapped in pulmonary capillaries, oxygen and carbon dioxide diffusion arrows, labeled","caption":"An alveolus and its capillary net","labels":["Alveolus","Capillary","Red blood cells"],"source":"wikimedia"}},
{"say":"Together all those sacs give about seventy square metres of surface, roughly half a tennis court, packed into your chest.","draw":{"type":"bullets","items":["Millions of thin-walled sacs in *pulmonary capillaries*","Huge surface (≈ 70 m²) for fast gas exchange"]},"mark":{"target":"pulmonary capillaries","style":"highlight","at":"sacs"}},
{"say":"So we have two zones: one that only moves air, and one that actually swaps gases.","draw":{"type":"table","columns":["Zone","Parts","Job"],"rows":[["Conducting","Nose to bronchioles","Warm, filter, move air"],["Respiratory","Alveoli","Gas exchange"]]}},
{"say":"A common mix-up is thinking the lungs pull air in by themselves. They don't have muscles for that; the diaphragm does the work.","draw":{"type":"callout","tone":"misconception","text":"Lungs don't suck air in: the *diaphragm* and rib muscles change the chest volume"}},
{"say":"This is why smoking hurts so much: it paralyses the cilia, so dust and mucus stay in the airways.","draw":{"type":"callout","tone":"example","text":"Smoking paralyses cilia, so mucus and dust build up: the smoker's cough"}},
{"say":"Let me check that picture is clear.","draw":{"type":"mcq","q":"Why are the alveoli millions of tiny sacs rather than one big chamber per lung?","options":["They create a massive total surface area","Their thick walls pump oxygen into the blood","They warm and filter the air"],"answer":0,"why":"Many small sacs give far more surface for diffusion than one hollow space."}},
{"say":"Let's recap this first section.","draw":{"type":"recap","items":["Conducting zone (nose → bronchioles): warms, filters, conducts","Cartilage rings keep large airways open","Respiratory zone (alveoli): huge thin surface for gas exchange"]}}
]}`;

const OUTLINE_PROMPT = (topic, material, level, focus = "") => `Plan a complete whiteboard lesson on: "${topic}" for a learner at ${LEVEL_INFO[level].name} level (${LEVEL_INFO[level].short}).
${focus ? "Lesson focus: " + focus + "\n" : ""}${examContext()}${styleOutline()}${material ? "Teach from this material:\n" + material.slice(0, 6000) + "\n" : ""}
First classify the topic's domain as exactly one of: ${DOMAIN_IDS.join(", ")}.
Return ONLY JSON: {"title":"...","scope":"one line: what this lesson covers","domain":"biology-medicine","sections":[{"name":"3-7 words","goal":"one sentence","concepts":["2-4 concept names"],"visual":"the main picture, e.g. figure respiratory_system, image of an alveolus, 3d DNA helix, flowchart of the steps","visual_kind":"3d","visual_reason":"why this engine fits","analogy":"one everyday analogy","misconception":"one common mistake"}],"diagnostic":[{"q":"short placement question","options":["..","..",".."],"answer":0,"level":"intuition|student|deep"}]}
Use ${lessonStyle() === "revision" ? "3 to 4 compressed sections covering the WHOLE chapter" : lessonStyle() === "exam" ? "2 to 4 sections that follow the exam answer structure" : "4 to 7 sections"} that build from basics to the key mechanism to applications. ${level === "intuition" ? "Keep every section concrete, with everyday analogies." : level === "deep" ? "Later sections go deeper IN THIS SUBJECT'S OWN TERMS (mechanisms, finer structure, evidence, edge cases)." : "Include one section with a concrete worked example or walk-through."}
${VISUAL_MENU()}
diagnostic: exactly 3 quick multiple-choice questions of rising difficulty (easy=intuition, medium=student, hard=deep) that place the learner.
${NO_MATH}`;

const SCENE_PROMPT = (lesson, part, idx, level) => `Lesson: "${lesson.title}" (domain: ${lesson.domain}). ${lesson.scope ? "Scope: " + lesson.scope + "." : ""}
Teach section ${idx + 1} of ${lesson.parts.length}: "${part.name}" (goal: ${part.goal || part.name}).
Concepts to cover: ${(part.concepts || []).join(", ") || part.name}. Main picture: ${part.visual_kind ? "[" + part.visual_kind + "] " : ""}${part.visual || "the best real visual for this idea"} (use that visual engine for the main picture${part.visual_kind === "3d" ? '; a {"type":"3d"} item with a preset or objects, labelled parts and an animation' : ""}). Analogy idea: ${part.analogy || "your choice"}. Misconception to fix: ${part.misconception || "your choice"}.
Already covered: ${lesson.parts.slice(0, idx).map((p) => p.name).join(", ") || "nothing yet"}. Next: ${lesson.parts[idx + 1]?.name || "end of lesson"}.
Level: ${levelGuide(level, lesson.domain)}
${examContext()}${styleScene()}${LEDGER()}${LEARNER()}${QUESTION_CRAFT}
${SCENE_SCHEMA({ domain: lesson.domain })}

${DOMAINS[lesson.domain]?.quant ? EXAMPLE_QUANT : EXAMPLE_BIO}

Now write the full scene for "${part.name}" at ${LEVEL_INFO[level].name} level: ${lessonStyle() === "revision" ? "5-8 brisk steps (revision: formulas, key diagram, mnemonic, one trap)" : lessonStyle() === "exam" ? "8-14 steps that WRITE the exam answer on the board" : "10-18 steps, real depth, fuller narration"}.`;

const ANSWER_PROMPT = (q, ctx, part, level, domain) => `The student interrupted during "${part}" and asked: "${q}".
On the board right now: ${ctx || "nothing"}.
Answer it clearly at ${LEVEL_INFO[level].name} level, with a picture if it helps, then connect it back to the lesson.
Level: ${levelGuide(level, domain)}
${SCENE_SCHEMA({ steps: "3-6", heading: false, domain })}`;

const QUIZ_PROMPT = (part, level, domain) => `Write one multiple-choice check question for the section "${part.name}" (goal: ${part.goal || part.name}).
Level: ${levelGuide(level, domain)}
${level === "intuition" ? "Conceptual, plain words." : level === "deep" ? (DOMAINS[domain]?.quant ? "Challenging; may need a small calculation or precise reasoning." : "Challenging; tests a mechanism, structure or cause in this subject's own terms. No calculation.") : "Checks a key term, part or step that was taught."}
${LEDGER()}${LEARNER()}${QUESTION_CRAFT}
Return ONLY JSON: {"q":"...","options":["..","..","..",".."],"answer":0,"why":"one sentence","hint":"a nudge"}  (answer is the index of the right option)`;

const REEXPLAIN_PROMPT = (quiz, picked, level, domain) => `The student answered "${quiz.options[picked] ?? "(no answer)"}" to "${quiz.q}", but the right answer is "${quiz.options[quiz.answer]}".${quiz.missing ? " What they still miss: " + quiz.missing + "." : ""}
${LEARNER()}Explain it another way at ${LEVEL_INFO[level].name} level, aimed at exactly that mistake, with a different example or analogy, and draw it (before/after, arrow chain or a new picture).
Level: ${levelGuide(level, domain)}
${SCENE_SCHEMA({ steps: "3-6", heading: false, domain })}`;

// Composing a figure the library doesn't have: primitives + relative placement, the board's solver lays it out
const FIGURE_PROMPT = (name, domain, retry) => `Compose a clear, recognisable textbook-style drawing of: "${name}"${domain ? ` (subject: ${DOMAINS[domain]?.name || domain})` : ""}.
You do NOT give pixel coordinates. Build it from 5-14 named parts on a 12 x 8 grid (col 0-12 left to right, row 0-8 top to bottom), placed with relations.
Return ONLY JSON: {"name":"${name}","parts":[PART,...]}
PART fields: "name" (unique, the real anatomical/technical name - it becomes a pointer target), "shape", placement, optional "size":[cols,rows], "scale", "color", "label" (true/false or short text).
shape: blob, ellipse, circle, lobe (organ-like, needs "side":"left"|"right" = which side it sits on), tube ("from","to","width" in rows), branch ("from","count" 2-4,"depth" 1-4,"direction":"down"|"up"|"left"|"right"), rect, rounded, triangle, spiral, wave ("count" = waves), arrow / line ("from","to"), dots ("count"), cluster ("count", grape-like).
placement (one of): "at":[col,row] | "inside":"part" | "above"/"below"/"left_of"/"right_of":"part" | "attached_to":["part","top|bottom|left|right"] | "mirror_of":"part" (mirrored left-right).
"from"/"to" can be [col,row] or a part name. color: pink, red, blue, green, purple, yellow, orange, brown, grey, cyan.
Draw big structures first, then parts inside or attached to them. Keep the whole figure inside the grid. ${retry ? "The previous attempt looked bad: make it simpler, bigger and clearly recognisable." : ""}
EXAMPLE "lungs": {"name":"lungs","parts":[
{"name":"trachea","shape":"tube","from":[6,0.3],"to":[6,2.6],"width":0.45,"color":"yellow"},
{"name":"right lung","shape":"lobe","side":"left","at":[4.2,5],"size":[3,4.6],"color":"pink"},
{"name":"left lung","shape":"lobe","mirror_of":"right lung","color":"pink"},
{"name":"bronchi","shape":"branch","from":[6,2.6],"count":2,"depth":3,"direction":"down","size":[3.4,2.6],"color":"brown"},
{"name":"alveoli","shape":"cluster","count":7,"at":[7.9,6.3],"size":[0.9,0.7],"color":"red"},
{"name":"diaphragm","shape":"wave","count":1,"at":[6,7.7],"size":[8,0.4],"color":"brown"}]}
EXAMPLE "volcano": {"name":"volcano","parts":[
{"name":"cone","shape":"triangle","at":[6,4.2],"size":[8,4.6],"color":"brown"},
{"name":"magma chamber","shape":"blob","at":[6,7.2],"size":[4,1.3],"color":"orange"},
{"name":"vent","shape":"tube","from":"magma chamber","to":[6,2],"width":0.35,"color":"red"},
{"name":"crater","shape":"ellipse","at":[6,1.9],"size":[1.2,0.35],"color":"red"},
{"name":"lava flow","shape":"wave","count":2,"at":[8,3.6],"size":[2,0.5],"color":"orange"},
{"name":"ash cloud","shape":"cluster","count":9,"above":"crater","size":[3,1.4],"color":"grey"}]}`;

const NOTE_PROMPT = (part, said) => `Summarise what was taught in "${part.name}" as study notes.
Taught: ${said.slice(0, 4000)}
Return ONLY JSON: {"bullets":["4 to 6 short bullets"]}`;

// Sitor-style mastery checkpoint: right answer + explains why + applies to a new case + tells it apart from a look-alike
// Mastery checkpoint: 2-3 varied questions built on the learner model; mastery = all right (a hint first, then the answer)
const CHECKPOINT_PROMPT = (part, level, domain, said, skipRecall = false) => `Write a mastery checkpoint for the section "${part.name}" (goal: ${part.goal || part.name}; concepts: ${(part.concepts || []).join(", ")}).
What was taught: ${String(said).slice(0, 2500)}
Level: ${levelGuide(level, domain)}
${LEDGER()}${LEARNER()}${QUESTION_CRAFT}
Write 2-3 questions of DIFFERENT kinds from: predict, explain (to a friend, in their own words), spot_error, apply (a new case they have not seen), compare (tell it apart from a look-alike), estimate. Exactly one is open ("explain" or "spot_error" with key_points, no options); the others are mcq.${skipRecall ? " They already answered the section's check correctly: no recall questions." : ""}
Return ONLY JSON: {"questions":[{"kind":"predict","q":"..","options":["..","..",".."],"answer":0,"why":"..","hint":".."},{"kind":"explain","q":"..","key_points":["2-3 points a good answer contains"],"hint":".."}]}`;
const EVAL_PROMPT = (q, keyPoints, answer) => `Question: "${q}"
A good answer contains: ${keyPoints.join("; ")}.
The learner answered: "${answer}"
Judge kindly but honestly, like a good human tutor. Judge MEANING and understanding, never format: ignore brackets, order of items, letter case, spacing, units left out when obvious, equivalent forms (0.5 = 1/2, "c and d" = "[c,d]", x = 3 or -1 = {-1, 3}) and small spelling slips.
- correct: the idea is right, even if worded differently or incomplete in wording only.
- partially_correct: some of it is right; give credit for that part and a targeted hint for the rest. Never call a partly right answer wrong.
- incorrect: the core idea is wrong or missing.
Feedback is spoken aloud: one warm, specific sentence that quotes what they got right, plain words, no symbols.
Return ONLY JSON: {"verdict":"correct|partially_correct|incorrect","understanding":"what the student seems to understand","misconception":"the specific wrong idea, or null","missing":"what is missing, or null","feedback":"one warm specific sentence","next_hint":"a nudge toward the missing piece, without giving the answer"}`;
/* ================= normalising model output ================= */
const ALIAS = { title: "heading", header: "heading", neural_network: "network", neuralnet: "network", neural_net: "network", nn: "network", net: "network", perceptron: "network",
  layers: "stack", architecture: "stack", layer_stack: "stack", hierarchy: "tree", binary_tree: "tree", function: "plot", function_plot: "plot", curve: "plot", line_chart: "plot",
  chart: "bars", bar: "bars", bar_chart: "bars", barchart: "bars", histogram: "bars", loop: "cycle", circle_flow: "cycle", sets: "venn", set: "venn",
  drawing: "sketch", shapes: "sketch", picture: "image", annotation: "label", note: "label", arrow: "label", annotate: "label",
  equation: "formula", math: "formula", text: "point", bullet: "point", takeaway: "highlight", key: "highlight", summary: "recap", steps: "flow", process: "flow", sequence: "flow",
   vector: "matrix", grid: "matrix", animate: "signal", pulse: "signal", animation: "signal", forward_pass: "signal", comparison: "compare", vs: "compare",
  state_machine: "graph", network_graph: "graph",
  // v4
  subtitle: "subheading", sub_heading: "subheading", subhead: "subheading", section_title: "heading", lesson_title: "title",
  list: "bullets", bullet_list: "bullets", bullet_points: "bullets", points: "bullets", key_points: "bullets", arrows: "chain", arrow_chain: "chain", path: "chain", pathway: "chain",
  tabular: "table", data_table: "table", sticky: "callout", sticky_note: "callout", tip: "callout", analogy: "callout", misconception: "callout", warning: "callout", definition: "callout", example: "callout", aside: "callout", card: "callout",
  question: "mcq", quiz: "mcq", multiple_choice: "mcq", check: "mcq", check_question: "mcq", recap_block: "recap", review: "recap", conclusion: "recap",
  flow_chart: "flowchart", decision_tree: "flowchart", algorithm: "flowchart", excalidraw: "diagram", free_diagram: "diagram", whiteboard: "diagram", concept_map: "diagram", mind_map: "diagram",
  photo: "image", picture_of: "image", img: "image", illustration_image: "image", textbook_image: "image", worked_example: "solution", derivation: "solution", working: "solution", steps_math: "solution",
  number_line: "numberline", events: "timeline", history: "timeline", chronology: "timeline", "3d_scene": "3d", three_d: "3d", "3d_model": "3d", model_3d: "3d", molecule: "3d", scene3d: "3d", glb: "3d",
  before_after: "compare", beforeafter: "compare", contrast: "compare", fraction: "formula", law: "formula", cross_out: "erase", strike: "erase", new_column: "clear", clear_board: "clear" };
// unknown item types: nearest supported one by edit distance, else a point
function editDist(a, b) { const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]); for (let j = 1; j <= n; j++) d[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }
function nearestType(t) { let best = null, bs = 3; for (const k of [...KNOWN, ...Object.keys(ALIAS)]) { const dd = editDist(t, k); if (dd < bs || (dd === bs && best === null)) { bs = dd; best = ALIAS[k] || k; } } return bs <= 2 && t.length > 3 ? best : null; }
const KNOWN = new Set(Object.keys(RENDER));
ALIAS.pointer = ALIAS.point_at = ALIAS.circle_part = ALIAS.highlight_part = ALIAS.mark_part = "mark";
function normMark(m) {
  if (m == null) return null;
  if (typeof m === "string") m = { target: m };
  if (typeof m !== "object" || Array.isArray(m)) return null;
  const target = m.target ?? m.name ?? m.part ?? m.label ?? m.text ?? m.what;
  if (target == null || !String(target).trim()) return null;
  return { target: String(target).trim(), style: markStyle(m.style ?? m.kind ?? m.shape), at: String(m.at ?? m.when ?? m.word ?? "").trim() };
}
function normItem(it) {
  if (it == null) return null;
  if (typeof it === "string") return it.trim() ? { type: "point", text: it } : null;
  if (typeof it !== "object" || Array.isArray(it)) return null;
  let t = String(it.type || it.kind || "").toLowerCase().trim().replace(/[\s-]+/g, "_");
  t = ALIAS[t] || t;
  if (!KNOWN.has(t) && t && !["zoom", "inset", "close_up", "closeup", "zoom_in", "anatomy", "organ", "structure", "drawing_of"].includes(t)) t = nearestType(t) || t;
  if (t === "callout" && !it.tone) { const raw = String(it.type || "").toLowerCase(); if (/analog|tip|mistake|misconcep|warn|example|defin/.test(raw)) it = { ...it, tone: raw }; }
  if (t === "graph" && (it.fn || it.function || it.f || it.expr)) t = "plot";
  if (t === "sketch" && !it.shapes && Array.isArray(it.layers)) t = "network";
  if (["zoom", "inset", "close_up", "closeup", "zoom_in"].includes(t)) return { type: "figure", name: String(it.figure ?? it.of ?? ""), inset: String(it.inset ?? it.part ?? it.target ?? it.name ?? "") };
  if (["anatomy", "organ", "structure", "drawing_of", "figure"].includes(t)) { const nm = it.name ?? it.figure ?? it.of ?? it.subject ?? it.label ?? it.title ?? it.text; return nm ? { ...it, type: "figure", name: String(nm) } : (it.shapes ? { ...it, type: "sketch" } : null); }
  if (t === "stack" && !it.items && Array.isArray(it.layers) && it.layers.every((x) => typeof x === "number")) t = "network";
  const item = { ...it, type: t };
  if (t === "plot") item.fn = it.fn ?? it.function ?? it.f ?? it.expr ?? it.equation ?? it.formula;
  const TEXTY = ["heading", "subheading", "title", "point", "label", "formula", "highlight", "callout"];
  if (TEXTY.includes(t) && !item.text) item.text = it.label ?? it.content ?? it.title ?? it.value ?? it.formula ?? it.body ?? "";
  if (TEXTY.includes(t)) item.text = String(item.text ?? "");
  if (TEXTY.includes(t) && !item.text.trim()) return null;
  if (t === "highlight") return { type: "callout", tone: "tip", title: "Key idea", text: item.text }; // v3 highlight = key takeaway card
  if (t === "bullets" || t === "recap" || t === "chain") { const items = it.items ?? it.points ?? it.bullets ?? it.steps ?? it.list ?? (it.text ? String(it.text).split(/\s*(?:→|->|;|\n)\s*/) : null); if (!Array.isArray(items) || !items.length) return it.text ? { type: "point", text: String(it.text) } : null; item.items = items; }
  if (t === "mcq") { item.q = String(it.q ?? it.question ?? it.text ?? it.prompt ?? ""); item.options = it.options ?? it.choices ?? it.answers; if (typeof item.answer === "string" && Array.isArray(item.options)) { const k = item.options.findIndex((o) => String(o).trim().toLowerCase() === item.answer.trim().toLowerCase()); item.answer = k >= 0 ? k : /^[a-d]$/i.test(item.answer) ? item.answer.toLowerCase().charCodeAt(0) - 97 : 0; } if (!item.q || !Array.isArray(item.options) || item.options.length < 2) return item.q ? { type: "point", text: item.q } : null; }
  if (t === "table" && !Array.isArray(it.rows) && !Array.isArray(it.data)) return null;
  if (t === "image") { item.prompt = String(it.prompt ?? it.query ?? it.description ?? it.caption ?? it.name ?? it.subject ?? it.text ?? ""); if (!item.prompt.trim()) return null; }
  if (t === "mark") { const m = normMark(it); return m ? { type: "mark", ...m } : null; }
  if (KNOWN.has(t)) return item;
  const txt = it.text ?? it.label ?? it.content;
  return txt ? { type: "point", text: String(txt) } : null;
}
function normalizeSteps(obj) {
  let steps = Array.isArray(obj) ? obj : obj?.steps ?? obj?.scene?.steps ?? obj?.lesson?.steps ?? obj?.answer?.steps ?? [];
  if (!Array.isArray(steps)) steps = [];
  return steps.map((s) => {
    if (typeof s === "string") return { say: s, draw: [], marks: [] };
    if (!s || typeof s !== "object") return null;
    let d = s.draw ?? s.board ?? s.item ?? s.diagram ?? s.visual ?? null;
    if (!d && s.type) d = s;
    const all = (Array.isArray(d) ? d : [d]).map(normItem).filter(Boolean);
    const draw = all.filter((x) => x.type !== "mark");
    const mk = [s.mark, s.marks, s.point_at, s.pointer].flatMap((x) => (Array.isArray(x) ? x : x == null ? [] : [x]));
    const marks = mk.map(normMark).concat(all.filter((x) => x.type === "mark")).filter(Boolean).slice(0, 3);
    const say = String(s.say ?? s.speak ?? s.speech ?? s.narration ?? s.script ?? "");
    const place = String(s.place ?? s.placement ?? s.position ?? "").toLowerCase();
    const ask = s.ask && typeof s.ask === "object" && (s.ask.q || s.ask.question) ? { ...s.ask, q: String(s.ask.q ?? s.ask.question) } : null;
    return say || draw.length || marks.length || ask ? { say, draw, marks, ask, place: /new|column|right|beside/.test(place) ? (place.includes("beside") ? "beside" : "new_column") : "" } : null;
  }).filter(Boolean).slice(0, 24);
}
function normalizeLesson(raw, topic) {
  const L = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : { parts: Array.isArray(raw) ? raw : [] };
  const parts = (L.sections || L.parts || L.outline || L.steps || L.chapters || []).map((p) => (typeof p === "string" ? { name: p, goal: p } : p && typeof p === "object" ? { name: String(p.name || p.title || p.part || p.section || "Section"), goal: String(p.goal || p.description || p.summary || ""), visual: String(p.visual || p.diagram || p.draw || ""), concepts: (Array.isArray(p.concepts) ? p.concepts : Array.isArray(p.key_concepts) ? p.key_concepts : []).map(String).slice(0, 5), analogy: String(p.analogy || ""), misconception: String(p.misconception || ""), visual_kind: String(p.visual_kind || p.visualKind || p.visual_type || ""), visual_reason: String(p.visual_reason || p.visualReason || "") } : null)).filter((p) => p && p.name.trim()).slice(0, 7);
  const diagnostic = (Array.isArray(L.diagnostic) ? L.diagnostic : Array.isArray(L.placement) ? L.placement : []).map((q) => (q && typeof q === "object" ? normItem({ ...q, type: "mcq" }) : null)).filter((q) => q && q.type === "mcq").slice(0, 3);
  const domain0 = normDomain(L.domain ?? L.subject ?? L.field ?? L.category, topic + " " + (L.title || ""));
  parts.forEach((p) => validateVisual(p, topic, domain0));
  return { title: String(L.title || topic).slice(0, 90), scope: String(L.scope || L.summary || L.description || "").slice(0, 200), domain: normDomain(L.domain ?? L.subject ?? L.field ?? L.category, topic + " " + (L.title || "")), parts, diagnostic };
}

/* ================= voice (free, in-browser): sanitised narration, best natural voice, sentence chunks ================= */
let voices = [], speakDone = null;
const LANGS = { en: { name: "English", tts: "en" }, te: { name: "Telugu", tts: "te" }, hi: { name: "Hindi", tts: "hi" }, ta: { name: "Tamil", tts: "ta" }, kn: { name: "Kannada", tts: "kn" }, "te-en": { name: "Telugu + English mix", tts: "te", mix: true }, "hi-en": { name: "Hindi + English mix", tts: "hi", mix: true } };
const narrLang = () => (LANGS[cfg.lang] ? cfg.lang : "en");
function voicesFor(code) { const re = new RegExp("^" + code + "(-|_|$)", "i"); return SPEECH.rankVoices(voices.filter((v) => re.test(v.lang))); }
function loadVoices() {
  try { voices = speechSynthesis.getVoices() || []; } catch { voices = []; }
  const ranked = SPEECH.rankVoices(voices), best = ranked.find((v) => SPEECH.voiceScore(v) > 0);
  const lab = (v) => `${v.name} (${v.lang})${SPEECH.voiceScore(v) >= 25 ? " ★ natural" : ""}`;
  const indic = voices.filter((v) => /^(te|hi|ta|kn)(-|_|$)/i.test(v.lang));
  $("voice").innerHTML = `<option value="">Auto${best ? " — " + escapeHtml(best.name) : " (best English voice)"}</option>` + ranked.filter((v) => SPEECH.voiceScore(v) > 0).map((v) => `<option value="${escapeHtml(v.name)}">${escapeHtml(lab(v))}</option>`).join("") + indic.map((v) => `<option value="${escapeHtml(v.name)}">${escapeHtml(v.name)} (${escapeHtml(v.lang)})</option>`).join("") + `<option value="__off">Off — subtitles only</option>`;
  $("voice").value = cfg.voice || "";
}
if ("speechSynthesis" in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; } else loadVoices();
function pickVoice() {
  const L = LANGS[narrLang()];
  if (L.tts !== "en") { const v = voicesFor(L.tts)[0]; if (v) return v; if (!pickVoice.warned) { pickVoice.warned = true; toast(`No ${L.name.replace(/ \+.*/, "")} voice is installed in this browser, so Chalk shows ${L.name} captions instead of speaking. Add one in your system speech settings (Android: Google Text-to-speech; Windows: Settings › Time & language › Speech).`, "info"); } return null; }
  if (cfg.voice && cfg.voice !== "__off") { const v = voices.find((v) => v.name === cfg.voice); if (v) return v; }
  return SPEECH.rankVoices(voices).find((v) => SPEECH.voiceScore(v) > 0);
}
function speak(text, onWord) {
  text = String(text || "").trim();
  return new Promise((resolve) => {
    if (!text || state.ended) return resolve();
    const P = SPEECH.plan(text), words = P.words;
    $("subs").innerHTML = words.map((w) => `<span class="w">${escapeHtml(SPEECH.display(w))}</span>`).join(" ");
    const spans = $("subs").querySelectorAll(".w");
    let lastWord = -1;
    const mark = (i) => { spans.forEach((n, k) => { n.classList.toggle("on", k === i); n.classList.toggle("said", k < i); }); if (onWord && i > lastWord && i < words.length) { lastWord = i; try { onWord(i); } catch {} } };
    let finished = false;
    const done = () => { if (finished) return; finished = true; $("avatar")?.classList.remove("talking"); if (speakDone === done) speakDone = null; mark(words.length); resolve(); };
    speakDone = done;
    const perWord = 60000 / (165 * (cfg.rate || 1));
    const tts = "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined" && cfg.voice !== "__off" && !state.muted && P.spoken.length && (narrHasVoice() || (pickVoice(), false));
    $("avatar")?.classList.add("talking");
    if (!tts) { // timed subtitles only
      (async () => { let i = 0; while (i < words.length && !finished) { if (!state.paused) { mark(i); i++; } await sleep(perWord); } done(); })();
      return;
    }
    state.lastSpoken = P.text; // what the voice actually said (tests read it)
    const v = pickVoice(), chunks = SPEECH.chunks(P.spoken);
    let boundary = false, started = false, est = 0, ci = 0;
    const sayChunk = () => {
      if (finished) return;
      if (ci >= chunks.length) return done();
      const ch = chunks[ci++], u = new SpeechSynthesisUtterance(ch.text);
      if (v) { u.voice = v; u.lang = v.lang; } else if (LANGS[narrLang()].tts !== "en") u.lang = LANGS[narrLang()].tts + "-IN";
      u.rate = cfg.rate || 1;
      const starts = []; let pos = 0; for (let k = 0; k < ch.n; k++) { const w = P.spoken[ch.start + k].w, at = ch.text.indexOf(w, pos); starts.push(at); pos = at + w.length; }
      u.onstart = () => { started = true; mark(P.spoken[ch.start].i); };
      u.onboundary = (e) => { if (e.name && e.name !== "word") return; boundary = true; let k = 0; while (k + 1 < starts.length && starts[k + 1] <= e.charIndex) k++; mark(P.spoken[ch.start + k].i); };
      u.onend = sayChunk; u.onerror = (e) => (e && e.error && e.error !== "interrupted" && e.error !== "canceled" ? sayChunk() : done());
      try { speechSynthesis.speak(u); } catch (e) { console.warn("TTS failed", e); done(); }
    };
    // safety net for flaky TTS engines; voices without word boundaries get subtitles (and pencil marks) by estimated word rate
    (async () => { const limit = P.spoken.length * perWord * 1.8 + 4000 * chunks.length; let t = 0; while (!finished) { await sleep(100); if (state.paused) continue; t += 100; if (!boundary && (started || t > 600)) { est += 100; if (est > 350) mark(Math.min(words.length - 1, P.spoken[Math.min(P.spoken.length - 1, Math.floor((est - 350) / perWord))].i)); } if (t > limit) done(); } })();
    try { speechSynthesis.resume(); } catch {}
    sayChunk();
  });
}
function stopSpeech() { try { speechSynthesis.cancel(); } catch {} if (speakDone) speakDone(); }
const setSubs = (html) => ($("subs").innerHTML = html);

/* ================= state & status ================= */
const state = { lesson: null, part: 0, stepIdx: 0, stepCount: 1, said: "", paused: false, interrupt: null, running: false, skip: false, ended: false, reteach: false, reteachLine: "", level: LEVELS.includes(store.get("level")) ? store.get("level") : "student", streak: 0, phase: "idle", quizResolve: null, muted: !!store.get("muted", false), captions: store.get("captions", true), mastery: {}, activeCard: null, respond: null, lastStep: null };
function setStatus(text, mode = "live") { $("statusText").textContent = text || ""; $("status").dataset.mode = text ? mode : "idle"; }
function checkAbort() { if (state.ended) throw new Abort(); }
async function waitWhilePaused() { while (state.paused) { checkAbort(); await sleep(150); } }

/* ================= levels UI ================= */
function renderLevelUI() {
  const lv = state.level, i = LEVELS.indexOf(lv);
  $("levelSeg").innerHTML = LEVELS.map((l) => `<button role="radio" aria-checked="${l === lv}" class="${l === lv ? "on" : ""}" data-l="${l}">${LEVEL_INFO[l].name}</button>`).join("");
  $("levelSeg").querySelectorAll("button").forEach((b) => (b.onclick = () => { setLevel(b.dataset.l); }));
  $("levelDesc").textContent = LEVEL_INFO[lv].short;
  $("levelChipText").textContent = (state.lesson?.domain ? DOMAINS[state.lesson.domain].name + " · " : "") + LEVEL_INFO[lv].name;
  $("lvBars").dataset.n = i + 1;
  $("levelMenu").innerHTML = LEVELS.map((l) => `<button class="${l === lv ? "on" : ""}" data-l="${l}"><b>${LEVEL_INFO[l].name}</b><span>${LEVEL_INFO[l].short}</span></button>`).join("");
  $("levelMenu").querySelectorAll("button").forEach((b) => (b.onclick = () => { $("levelMenu").classList.remove("open"); changeLevelTo(b.dataset.l); }));
  updateDock();
}
function setLevel(lv) { state.level = lv; store.set("level", lv); renderLevelUI(); }
$("levelChip").onclick = (e) => { e.stopPropagation(); $("levelMenu").classList.toggle("open"); };
document.addEventListener("click", (e) => { if (!$("levelMenu").contains(e.target)) $("levelMenu").classList.remove("open"); });
function changeLevelTo(lv, auto = false) {
  if (lv === state.level) return;
  const dir = LEVELS.indexOf(lv) - LEVELS.indexOf(state.level);
  setLevel(lv);
  if (state.phase === "teaching" && !auto) {
    state.reteach = true;
    state.reteachLine = dir < 0 ? "Sure, let me make that simpler." : "Okay, let's go deeper on this.";
    stopSpeech(); setStatus("Re-planning at " + LEVEL_INFO[lv].name + "…", "busy");
    toast(`${LEVEL_INFO[lv].name} level — re-teaching this part.`, "info");
  } else if (!auto) toast(`${LEVEL_INFO[lv].name} level from here on.`, "info");
}
function stepLevel(d) {
  const i = LEVELS.indexOf(state.level) + d;
  if (i < 0) return toast("Already at the simplest level.");
  if (i >= LEVELS.length) return toast("Already at the deepest level.");
  changeLevelTo(LEVELS[i]);
}

/* ================= knowledge roadmap & progress ================= */
const MASTERY_LABEL = { mastered: "Mastered", learning: "Still learning", skipped: "Skipped", now: "Now", todo: "Up next" };
function sectionState(i) { const m = state.mastery[i]; if (m) return m; return i === state.part && state.phase !== "done" ? "now" : i < state.part ? "learning" : "todo"; }
function renderRoadmap() {
  const L = state.lesson, box = $("roadmap");
  if (!L) { box.innerHTML = `<div class="rm-title">Roadmap</div>` + [1, 2, 3].map(() => `<div class="rm skeleton"><span class="n"></span><span class="t">·</span></div>`).join(""); return; }
  const nM = L.parts.filter((_, i) => state.mastery[i] === "mastered").length;
  box.innerHTML = `<div class="rm-title">Roadmap <span>${nM}/${L.parts.length} mastered</span></div>` + L.parts.map((p, i) => {
    const st = sectionState(i);
    const ic = st === "mastered" ? icon("check", 11) : st === "skipped" ? "–" : i + 1;
    return `<button class="rm ${st}" data-i="${i}" title="${escapeHtml(MASTERY_LABEL[st] + " · " + p.name)}"><span class="n">${ic}</span><span class="t">${escapeHtml(p.name)}${p.concepts?.length && st === "now" ? `<small>${escapeHtml(p.concepts.slice(0, 3).join(" · "))}</small>` : ""}</span></button>`;
  }).join("");
  box.querySelectorAll(".rm[data-i]").forEach((b) => (b.onclick = () => jumpToSection(+b.dataset.i)));
  const now = box.querySelector(".now"); if (now && MOBILE) now.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  updateProgress();
}
function jumpToSection(i) {
  const p = PAGES.find((q) => q.section === i && q.kind !== "qa");
  if (!p) return toast("That section hasn't been drawn yet.");
  setFollow(false); camSize();
  const v = { w: CAM.cw / CAM.z, h: CAM.ch / CAM.z };
  CAM.tx = MOBILE ? p.ox - (v.w - W) / 2 : p.ox - 40; CAM.ty = p.oy - 20;
}
function updateProgress() {
  const n = state.lesson?.parts.length || 1;
  const v = state.phase === "done" ? 1 : (state.part + Math.min(1, (state.stepIdx + 1) / Math.max(1, state.stepCount))) / n;
  $("progress").style.width = clamp(v * 100, 2, 100) + "%";
}
/* ================= lesson engine ================= */
let partBoards = [];
figureComposer = async (name, { retry } = {}) => {
  if (!canUseLLM()) throw Object.assign(new Error("No model for figures"), { kind: "nosetup" });
  const raw = await llmJSON([{ role: "system", content: "You compose labelled textbook diagrams as JSON for a whiteboard." }, { role: "user", content: FIGURE_PROMPT(name, domOf(), retry) }], { maxTokens: 1400, model: cfg.figModel || cfg.model, temperature: retry ? 0.7 : 0.3, continuation: false });
  return raw;
};
setFigureBusy = (on) => setStatus(on ? "Composing a figure…" : "Drawing…", on ? "busy" : "live");
setImageBusy = (on) => setStatus(on ? "Finding a picture…" : "Drawing…", on ? "busy" : "live");
async function redrawFigure() {
  const F = [...PAGES].reverse().map((p) => p.figure).find(Boolean);
  if (!F) return toast("No figure on the board to redraw.");
  if (F.src === "seed") return toast("This one is a hand-drawn figure — it can't be regenerated.");
  if (state.redrawing) return; state.redrawing = true;
  toast("Redrawing the figure…");
  try { figCache.del(F.name); await newPage(false); await draw({ type: "figure", name: F.name, fresh: true }, 3000); toast("New figure saved for next time.", "success"); }
  catch (e) { if (!(e instanceof Abort)) toast(friendlyError(e).msg, "error"); }
  finally { state.redrawing = false; }
}
penHiddenWhen(() => state.paused || state.ended || document.body.dataset.view !== "class");
onPageFlip = (snap) => { if (state.phase === "teaching" || state.phase === "reexplain") partBoards.push(snap); };

/* ---------- streaming scenes: section i+1 is generated while section i is taught ---------- */
const SCENES = new Map();
function fetchScene(i, level) {
  const k = i + "|" + level; if (SCENES.has(k)) return SCENES.get(k);
  const L = state.lesson, part = L.parts[i];
  if (L.replay) { const st = L.replay.scenes[i] || L.replay.scenes[String(i)] || []; const p0 = Promise.resolve(normalizeSteps({ steps: st }).map((x, k) => ({ ...x, ask: st[k]?.ask ? { ...st[k].ask, q: String(st[k].ask.q ?? st[k].ask.question ?? "") } : x.ask }))); SCENES.set(k, p0); return p0; }
  if (L.demo) { const p0 = Promise.resolve(normalizeSteps({ steps: DEMOS[L.demo].sections[i].steps }).map((st, k) => ({ ...st, ask: DEMOS[L.demo].sections[i].steps[k]?.ask, reexplain: DEMOS[L.demo].sections[i].steps[k]?.reexplain }))); SCENES.set(k, p0); return p0; }
  const p = llmJSON([{ role: "system", content: TUTOR(level, L.domain) }, { role: "user", content: SCENE_PROMPT(L, part, i, level) }], { maxTokens: 4096, timeout: 150000 })
    .then((raw) => { const steps = normalizeSteps(raw); if (steps.length < 2) throw new SyntaxError("The model returned an empty scene"); recordScene(i, level, raw); return steps; });
  p.catch(() => SCENES.delete(k));
  SCENES.set(k, p); return p;
}

async function playSteps(steps, { stoppable = true } = {}) {
  state.stepCount = steps.length;
  for (let i = 0; i < steps.length; i++) {
    const s = steps[i];
    checkAbort();
    if (stoppable && (state.skip || state.reteach)) break;
    await waitWhilePaused();
    if (state.interrupt) await handleInterrupt();
    if (stoppable && (state.skip || state.reteach)) break;
    state.stepIdx = i; if (stoppable) updateProgress();
    state.lastStep = s;
    { const rc_ = s.draw.find((d) => d.type === "recap"); if (rc_) state.lastRecap = (rc_.items || []).map(String); }
    const redo = !!s._drawn;
    if (!redo && state.lesson && state.lesson.parts[state.part]) { // no repeated questions: regenerate once, else drop
      const part_ = state.lesson.parts[state.part];
      for (let k = 0; k < s.draw.length; k++) if (s.draw[k].type === "mcq") { const fresh = await dedupeQuestion("mcq", s.draw[k], part_); if (fresh) s.draw[k] = fresh; else { s.draw.splice(k, 1); k--; } }
      if (s.ask) s.ask = await dedupeQuestion("open", s.ask, part_);
    }
    s._drawn = true;
    if (!redo && s.place === "new_column" && page.used && page.y > 120) await newPage(false);
    if (!redo && s.place === "beside" && page.used && page.y > H * 0.5) await newPage(false);
    const say = s.say || "";
    const drawMs = clamp(say.split(/\s+/).length * 230, 1400, 5200);
    setStatus(redo ? "Replaying…" : s.draw.some((d) => DIAGRAMS.has(d.type)) ? "Drawing…" : s.draw.length ? "Writing…" : "Explaining…", "live");
    if (!redo) state.said += " " + say;
    const plan = planMarks(s, say);
    let heard = -1, spoken = false; const waits = [];
    const flush = () => { for (let k = waits.length - 1; k >= 0; k--) if (spoken || heard >= waits[k].i) { waits[k].r(); waits.splice(k, 1); } };
    const until = (i) => new Promise((r) => { waits.push({ i, r }); flush(); });
    const nW = say.trim().split(/\s+/).filter(Boolean).length;
    if (!redo && !s.draw.length && !(s.marks || []).length && !s.ask) { const ex = boardWorthy(say); if (ex) s.draw = [ex]; } // spoken but not written: put it on the board
    for (const d of s.draw) if (d.type === "formula" || d.type === "solution") d._gate = (k, T) => until(Math.floor((k / Math.max(1, T)) * Math.max(0, nW - 1) * 0.8));
    const cards = [];
    const drawP = redo ? Promise.resolve() : (async () => { for (const d of s.draw) { try { await draw(d, drawMs); if (d._card) cards.push(d); } catch (e) { if (e instanceof Abort || e?.name === "Abort") throw e; console.warn("draw failed", d, e); try { await draw({ type: "point", text: String(d.text || d.caption || d.title || d.name || d.type) }, 900); } catch {} } } })();
    const speakP = speak(say, (i) => { heard = Math.max(heard, i); flush(); }).then(() => { spoken = true; flush(); });
    const markP = (async () => {
      for (const m of plan) {
        await until(m.i); await drawP; // the pencil finishes what it is drawing, then points
        if (state.ended || (stoppable && (state.skip || state.reteach))) return;
        if (m.auto && spoken) continue; // the moment has passed
        await waitWhilePaused();
        try { await drawMark(m, { light: m.auto && m.style !== "auto" }); } catch (e) { console.warn("mark failed", m, e); }
      }
    })();
    await Promise.all([speakP, drawP, markP]);
    for (const d of cards) { if (state.ended) break; await mcqFlow(d, { stoppable, steps: s.reexplain }); }
    if (s.ask && !redo && !state.ended && !(stoppable && (state.skip || state.reteach))) await askFlow(s.ask);
    await sleep(200);
    if (state.replayReq) { state.replayReq = false; i--; continue; }
  }
}
// Board-first safety net: math or a quoted / named key term in the narration becomes a formula or point
const SPOKEN_MATH = [[/\b(?:is equal to|equals)\b/g, "="], [/\bsquared\b/g, "²"], [/\bcubed\b/g, "³"], [/\bplus\b/g, "+"], [/\bminus\b/g, "−"], [/\btimes\b/g, "×"], [/\b(?:divided by|over)\b/g, "/"], [/\bsquare root of\b/g, "√"], [/\bto the power of\b/g, "^"]];
function boardWorthy(say) {
  const t = String(say || "");
  const clauses = t.split(/(?<=[.;!?])\s+|,\s+(?=(?:and|so|which|where)\b)/);
  let best = null, bs = 0;
  for (let c of clauses) {
    c = c.replace(/[.;!?]+$/, "");
    let m = c;
    for (const [re, sym] of SPOKEN_MATH) m = m.replace(re, sym);
    m = m.replace(/\s+([²³])/g, "$1");
    const ops = (m.match(/[=^√Σ∑∫²³+−×÷/]|(?<=\w)\s*[-*]\s*(?=\w)/g) || []).length;
    if (!ops || !/[=²³√Σ∑∫]|[a-zA-Z0-9]\s*[+\-×*/^]\s*[a-zA-Z0-9]/.test(m)) continue;
    const run = m.match(/(?:[A-Za-zα-ωΣσ√(]{1,3}[\w²³]*|\d[\d.]*)(?:\s*(?:[=+\-−×*/^]|²|³)\s*(?:[A-Za-zα-ωΣσ√(]{1,3}[\w²³)]*|\d[\d.]*)|²|³)+/);
    const f = (run ? run[0] : m).replace(/\s+/g, " ").trim();
    if (f.length > 1 && f.length <= 40 && ops > bs) { bs = ops; best = f; }
  }
  if (best && DOMAINS[domOf()]?.quant !== false) return { type: "formula", text: best, auto: true };
  const q = t.match(/["“‘]([^"”’]{3,40})["”’]/) || t.match(/(?:^|\s)'([^']{3,40})'(?=[\s.,!?]|$)/) || t.match(/\b(?:called|known as|termed)\s+(?:the\s+|an?\s+)?([A-Za-z][\w-]*(?:\s+[a-z][\w-]*){0,2})/);
  if (!q) return null;
  const term = q[1].trim().replace(/\s+\b(and|or|that|which|they|it|is|are|was|were|because|so|but)\b.*$/i, "");
  return term.length >= 3 ? { type: "point", text: "*" + term + "*", auto: true } : null;
}
// When to mark: at the "at" word, else where the target is named, else ~40% through the sentence
const wnorm = (w) => String(w || "").toLowerCase().replace(/[^a-z0-9σα-ω]/g, "");
function wordIndexOf(words, phrase) {
  const ps = String(phrase || "").trim().split(/\s+/).map(wnorm).filter(Boolean); if (!ps.length) return -1;
  const W = words.map(wnorm);
  for (let i = 0; i < W.length; i++) if (W[i] === ps[0] || (ps[0].length >= 3 && W[i].startsWith(ps[0])) || (W[i].length >= 4 && ps[0].startsWith(W[i]))) return i;
  return -1;
}
function planMarks(s, say) {
  const words = String(say || "").trim().split(/\s+/).filter(Boolean), n = words.length;
  const fallback = Math.max(0, Math.round((n - 1) * 0.4));
  const out = (s.marks || []).map((m) => {
    let i = m.at ? wordIndexOf(words, m.at) : -1;
    if (i < 0) for (const w of toks(m.target)) { i = wordIndexOf(words, w); if (i >= 0) break; }
    return { ...m, style: m.style || "auto", i: i < 0 ? fallback : i };
  });
  if (n) { // auto: as each board term is spoken it gets a highlighter swipe (text) or a light circle (parts)
    const maxSeq = TSEQ, text = String(say).trim(), have = new Set(out.map((m) => normName(m.target)));
    const charToWord = (c) => text.slice(0, Math.max(0, c)).split(/\s+/).filter(Boolean).length - (/\s$/.test(text.slice(0, c)) || c === 0 ? 0 : 1);
    for (const { t, pos } of mentionedTargets(text, maxSeq).slice(0, out.length ? 1 : 3)) { if (have.has(normName(t.name))) continue; out.push({ target: t.name, ref: t, style: "auto", auto: true, i: clamp(charToWord(pos), 0, n - 1) }); }
  }
  return out.sort((a, b) => a.i - b.i);
}
/* ---------- inline MCQ cards: the lesson waits for a click (or 1-4), wrong answers get a fresh explanation ---------- */
const PRAISE = ["Exactly right", "Yes, spot on", "That's it", "Nicely reasoned", "Correct"];
async function mcqFlow(d, { stoppable = true, reexplain = true, count = true, steps = null, hint = true } = {}) {
  const card = d._card; if (!card) return null;
  card.tag = d.tag || ""; card.q = d.q; recordQ(d.q, /placement/i.test(d.tag || "") ? "placement" : "mcq");
  const ask = async () => { state.activeCard = card; setStatus("Your turn — pick an answer", "listen");
    const k = await Promise.race([card.wait(), new Promise((r) => { const iv = setInterval(() => { if (state.ended || (stoppable && (state.skip || state.reteach))) { clearInterval(iv); r(-1); } }, 200); card.wait().then(() => clearInterval(iv)); })]);
    state.activeCard = null; stopSpeech(); return k; };
  speak(d.q);
  let k = await ask(); checkAbort();
  let hinted = false;
  // a hint before the answer: first wrong pick on a 3+ option card gets a nudge and one more try
  if (k >= 0 && k !== card.answer && hint && reexplain && card.options.length >= 3 && card.retry) {
    hinted = true; state.streak = 0;
    learnerNote("misconception", `picked "${card.options[k]}" for "${d.q}"`);
    card.retry(k);
    await speak("Not quite. Here's a hint: " + (d.hint || "rule out the option that contradicts what's on the board, then think about why.") + " Try once more.");
    k = await ask(); checkAbort();
  }
  card.reveal(k);
  if (k < 0) return null;
  const right = k === card.answer;
  if (count) state.checks.push({ section: state.part, right, hinted });
  if (right) {
    state.streak = hinted ? 0 : state.streak + 1;
    learnerNote("strength", d.q);
    const opt = String(card.options[card.answer] || "").replace(/[.]+$/, "");
    await speak(hinted ? `Yes, you got there: ${opt}. ${d.why || ""}` : `${PRAISE[(state.asked || []).length % PRAISE.length]}: ${opt}. ${d.why || ""}`);
    if (state.streak >= 3 && state.level !== "deep" && state.phase === "teaching" && !state.lesson?.demo) {
      const up = LEVELS[LEVELS.indexOf(state.level) + 1]; state.streak = 0;
      changeLevelTo(up, true); toast(`Three right in a row — going deeper (${LEVEL_INFO[up].name}) from the next section.`, "success");
    }
    return true;
  }
  state.streak = 0;
  if (!hinted) learnerNote("misconception", `picked "${card.options[k]}" for "${d.q}"`);
  await speak("Not quite. The answer is " + String(card.options[card.answer] || "") + ". " + (d.why || "") + (reexplain ? " Let me show it another way." : ""));
  if (!reexplain) return false;
  const prev = state.phase; state.phase = "reexplain"; setStatus("Finding another way to explain…", "busy");
  if (steps || d.reexplain || !canUseLLM()) { try { if (steps || d.reexplain) await playSteps(normalizeSteps({ steps: steps || d.reexplain }), { stoppable: false }); else await speak("The key point is: " + card.options[card.answer] + ". " + (d.why || "")); } finally { state.phase = prev; } return false; }
  try {
    const again = await llmJSON([{ role: "system", content: TUTOR(state.level, domOf()) }, { role: "user", content: REEXPLAIN_PROMPT({ q: d.q, options: card.options, answer: card.answer }, k, state.level, domOf()) }], { maxTokens: 1800 });
    await playSteps(normalizeSteps(again), { stoppable: false });
  } catch (e) { if (e instanceof Abort) throw e; await speak("The key point is: " + card.options[card.answer] + ". " + (d.why || "")); }
  state.phase = prev;
  return false;
}
// A section that failed to load: never a dead board. Calm card + Retry / Skip.
// Retry happens IN PLACE: the "didn't load" note is wiped and the section redraws where it was (no extra columns)
function boardMark() { return { p: page, n: page.g.childNodes.length, y: page.y, rightY: page.rightY, fixedY: page.fixedY, used: page.used, t: page.targets.length, pages: PAGES.length, diagram: page.diagram }; }
function boardUndo(m) {
  while (PAGES.length > m.pages) { const pg = PAGES.pop(); if (pg === m.p) { PAGES.push(pg); break; } try { pg.g.remove(); } catch {} }
  page = m.p; page.sealed = false;
  while (page.g.childNodes.length > m.n) page.g.lastChild.remove();
  Object.assign(page, { y: m.y, rightY: m.rightY, fixedY: m.fixedY, used: m.used, diagram: m.diagram }); page.targets.length = m.t;
  if (typeof camFollowNow === "function") camFollowNow();
}
async function recoverChoice(e, part) {
  const f = friendlyError(e), m = boardMark();
  let drawn = Promise.resolve();
  const c = await new Promise((resolve) => {
    state.recover = resolve;
    const acts = [{ label: "Retry", run: () => resolve("retry") }, { label: part.name === "Lesson plan" ? "Cancel" : "Skip section", run: () => resolve("skip") }];
    if (f.action === "settings") acts.push("settings");
    toast(`“${part.name}” didn't load. ${f.msg}`, "error", acts, true);
    setStatus("Waiting for you…", "idle");
    drawn = draw({ type: "callout", tone: "warn", title: "This section didn't load", text: f.msg + " Use Retry or Skip (N) below." }, 900).catch(() => {});
  }).finally(() => { state.recover = null; document.querySelectorAll(".toast").forEach((t) => t.classList.remove("in")); });
  if (c === "retry") { await drawn; boardUndo(m); }
  return c;
}
async function teachPart(i) {
  const L = state.lesson, part = L.parts[i];
  state.part = i; state.stepIdx = 0; state.said = ""; state.checks = state.checks || []; renderRoadmap();
  setSection(i);
  if (i > 0 && page.used) await newPage(false); else if (page.used && page.y > H * 0.62) await newPage(false);
  let intro = "", retried = false;
  for (let attempt = 0; attempt < 12; attempt++) {
    state.phase = "teaching"; state.reteach = false;
    if (attempt > 0 && page.used && !retried) await newPage(false);
    retried = false;
    partBoards = []; state.partLevel = state.level;
    setStatus(intro ? "Re-planning at " + LEVEL_INFO[state.level].name + "…" : `Preparing section ${i + 1}…`, "busy");
    if (!intro) setSubs(`<span class="muted">Preparing “${escapeHtml(part.name)}”…</span>`);
    const level = state.level;
    let steps;
    try { [steps] = await Promise.all([fetchScene(i, level), intro ? speak(intro) : null]); }
    catch (e) {
      if (e instanceof Abort || state.ended) throw new Abort();
      console.warn("scene failed", e);
      const c = await recoverChoice(e, part); checkAbort();
      if (c === "retry") { SCENES.delete(i + "|" + level); retried = true; continue; }
      state.mastery[i] = "skipped"; renderRoadmap(); state.skip = false; return;
    }
    checkAbort();
    if (state.reteach) { intro = state.reteachLine; continue; } // level changed while loading
    if (L.parts[i + 1]) fetchScene(i + 1, state.level).catch(() => {}); // stream: next section in the background
    steps = steps.map((s) => ({ ...s, draw: s.draw.map((d) => ({ ...d })), _drawn: false }));
    if (!L.demo && !L.replay) steps = limitChecks(steps);
    const h = steps.find((s) => s.draw.some((d) => d.type === "heading"));
    if (!h) steps.unshift({ say: "", draw: [{ type: "heading", text: part.name }], marks: [] });
    const hd = steps.flatMap((s) => s.draw).find((d) => d.type === "heading");
    hd.text = `${i + 1}. ${String(hd.text || part.name).replace(/^\s*\d+[.)]\s*/, "")}`;
    await playSteps(steps);
    if (state.reteach) { intro = state.reteachLine; continue; }
    break;
  }
  state.skip = false;
  await checkpoint(part, i);
  await saveNote(part, i);
  renderRoadmap();
}
// Quick checkpoint: one check question drawn on the board (Socratic mastery checks are in the Sitor block below)
async function checkpoint(part, i) {
  checkAbort();
  const mode = cfg.checkMode || "socratic";
  const inScene = (state.checks || []).filter((c) => c.section === i);
  if (mode === "off") { state.mastery[i] = state.mastery[i] || "learning"; return; }
  if (mode === "socratic" && typeof socraticCheck === "function") return socraticCheck(part, i);
  if (inScene.length) { state.mastery[i] = inScene.at(-1).right ? "mastered" : "learning"; return; }
  state.phase = "quiz"; setStatus("Writing a check question…", "busy");
  let quiz;
  try { quiz = await llmJSON([{ role: "system", content: TUTOR(state.level, domOf()) }, { role: "user", content: QUIZ_PROMPT(part, state.level, domOf()) }], { maxTokens: 600 }); }
  catch (e) { if (e instanceof Abort) throw e; state.mastery[i] = "learning"; setStatus(""); return; }
  const it = normItem({ ...quiz, type: "mcq", tag: "Quick check" });
  if (!it || it.type !== "mcq") { state.mastery[i] = "learning"; return; }
  await draw(it, 1500);
  const ok = await mcqFlow(it, { stoppable: false });
  state.mastery[i] = ok ? "mastered" : "learning";
}
async function saveNote(part, i) {
  checkAbort();
  state.phase = "notes"; setStatus("Saving notes…", "busy");
  let bullets = [];
  const recap = (state.lastRecap || []).slice(0, 6);
  if (isOffline() || !canUseLLM()) bullets = recap.length ? recap : [part.name];
  else try { bullets = (await llmJSON([{ role: "user", content: NOTE_PROMPT(part, state.said) }], { maxTokens: 500, continuation: false })).bullets || []; } catch (e) { if (e instanceof Abort) throw e; bullets = recap; }
  const notes = store.get("notes", []); const now = Date.now(), day = 864e5;
  let boards = [];
  try { boards = PAGES.filter((p) => p.section === i && p.kind !== "qa" && p.g.childNodes.length).slice(0, 3).map((p) => snapshot(p)); } catch (e) { console.warn("snapshot", e); }
  try { memorySection(state.lesson, part, state.mastery[i] || "learning", bullets); } catch (e) { console.warn("memory", e); }
  notes.push({ id: now + "-" + Math.random().toString(36).slice(2, 6), topic: state.lesson.title, domain: state.lesson.domain, part: part.name, level: state.partLevel || state.level, mastery: state.mastery[i] || "learning", bullets: bullets.map(String).slice(0, 6), boards, created: now, reviews: [1, 3, 7, 14].map((d) => now + d * day) });
  while (notes.length > 40) notes.shift();
  for (let k = 0; !store.set("notes", notes) && k < notes.length - 1; k++) { notes[k].boards = (notes[k].boards || []).slice(-1); if (k > 8) notes[k].boards = []; delete notes[k].board; }
  if (!store.set("notes", notes)) { notes.at(-1).boards = notes.at(-1).boards.slice(0, 1); store.set("notes", notes); }
  renderNotes();
}

const canUseLLM = () => !!(cfg.baseUrl && cfg.model && !needsKey());
// Example cards: a LIVE lesson from the configured model; the hand-written JSON only plays as a labelled sample when no model is set
function startDemo(key) {
  const D = DEMOS[key]; if (!D || state.running) return;
  $("topic").value = D.title;
  if (canUseLLM()) state.liveFocus = (D.scope ? "Cover " + D.scope + " " : "") + (D.live || "");
  else state.demoKey = key;
  startClass();
}
function renderDemoCards() {
  const live = canUseLLM();
  $("demoLabel").innerHTML = live ? "Try an example lesson <span>· starts a live AI lesson</span>" : "Try an example lesson <span>· sample previews until you add a model</span>";
  $("demoCards").innerHTML = Object.entries(DEMOS).map(([k, d]) => `<button class="demo-card" data-k="${k}"><span class="subj">${escapeHtml(d.subject)}</span><b>${escapeHtml(d.title)}</b><span class="bl">${escapeHtml(d.blurb)}</span><span class="meta">${live ? "Live AI lesson · " + escapeHtml(PRESETS[cfg.preset]?.name || "Custom") : `Sample preview (no key) · ${d.sections.length} sections`}</span></button>`).join("");
  $("demoCards").querySelectorAll(".demo-card").forEach((b) => (b.onclick = () => startDemo(b.dataset.k)));
}
async function startClass() {
  const demoKey = state.demoKey; state.demoKey = null;
  const replay = state.replayFile || null; state.replayFile = null;
  const liveFocus = state.liveFocus || ""; state.liveFocus = "";
  if (!$("topic").value.trim() && state.snap) $("topic").value = "Explain my snapped notes";
  if (!$("topic").value.trim()) { $("composer").classList.remove("shake"); void $("composer").offsetWidth; $("composer").classList.add("shake"); $("topic").focus(); return; }
  const topic = $("topic").value.trim();
  if (state.running) return;
  if (!demoKey && !replay && needsKey()) { openSettings(true); toast("Add your free API key in Settings to start — or try one of the examples.", "error"); return; }
  if (LESSON) try { LESSON.abort(); } catch {}
  LESSON = new AbortController(); LESSON_SIGNAL = LESSON.signal;
  Object.assign(state, { lesson: null, part: 0, stepIdx: 0, stepCount: 1, said: "", paused: false, interrupt: null, running: true, skip: false, ended: false, reteach: false, streak: 0, phase: "planning", mastery: {}, checks: [], activeCard: null, respond: null, replayReq: false, asked: [], learner: { strengths: [], misconceptions: [], last: "" }, visualLog: [] });
  SCENES.clear(); SECTION = 0;
  closeLayers(); $("quiz").hidden = true; $("doneCard").hidden = true;
  $("lessonTitle").textContent = topic; setSampleBadge(!!demoKey); state.recorded = {}; state.style = examState().style || "learn";
  document.body.dataset.view = "class";
  await nextFrame();
  clearOverlays(); initBoard(); renderRoadmap(); renderLevelUI(); updatePause(); updateFollowBtn();
  $("progress").style.width = "2%";
  try {
    setStatus("Planning lesson…", "busy");
    setSubs(`<span class="muted">Planning a ${escapeHtml(LEVEL_INFO[state.level].name.toLowerCase())}-level lesson on “${escapeHtml(topic)}”…</span>`);
    let raw = demoKey ? demoLesson(demoKey) : replay ? replay.lesson : null;
    const snap = !raw && state.snap ? state.snap : null;
    const rf = raw ? "" : reviseFocus();
    if (!raw) for (;;) {
      const umsg = OUTLINE_PROMPT(topic, $("material").value.trim(), state.level, liveFocus + rf);
      try { raw = await llmJSON([{ role: "system", content: TUTOR(state.level) }, { role: "user", content: snap ? snapContent(umsg, snap) : umsg }], { maxTokens: 2200 }); break; }
      catch (e) { if (e instanceof Abort || state.ended) throw new Abort(); const c = await recoverChoice(e, { name: "Lesson plan" }); checkAbort(); if (c !== "retry") throw new Abort(); }
    }
    state.lesson = demoKey ? raw : replay ? { ...normalizeLesson(raw, topic), replay } : normalizeLesson(raw, topic); renderLevelUI();
    if (snap) { state.lesson.snapText = String(raw.snap_text || raw.transcript || "").slice(0, 3000); clearSnap(); }
    if (!state.lesson.parts.length) throw new SyntaxError("The model returned no lesson plan.");
    $("lessonTitle").textContent = state.lesson.title;
    renderRoadmap();
    await draw({ type: "title", text: state.lesson.title, scope: state.lesson.scope }, 1800);
    if (typeof placementCheck === "function") await placementCheck();
    fetchScene(0, state.level).catch(() => {});
    for (let i = 0; i < state.lesson.parts.length; i++) await teachPart(i);
    state.part = state.lesson.parts.length; state.phase = "done"; renderRoadmap(); updateProgress();
    setStatus("Lesson complete", "done");
    if (typeof drawKnowledgeMap === "function") { try { await drawKnowledgeMap(); } catch (e) { if (e instanceof Abort) throw e; console.warn("map", e); } }
    await speak("That's the whole lesson. Your illustrated notes are saved, and I'll bring them back for review.");
    showDone();
  } catch (e) {
    if (e instanceof Abort || state.ended) return;
    console.error(e);
    const f = friendlyError(e); toast(f.msg, "error", f.action);
    setStatus("Stopped", "idle");
    setSubs(`<span class="muted">${escapeHtml(f.msg)}</span>`);
    try { await draw({ type: "callout", tone: "warn", title: "Class stopped", text: f.msg }, 900); } catch {}
  } finally {
    state.running = false; if (state.phase !== "done") state.phase = "idle"; updateDock();
  }
}
function setSampleBadge(on) {
  let b = $("sampleBadge");
  if (!b) { b = document.createElement("span"); b.id = "sampleBadge"; b.className = "sample-badge"; b.title = "Hand-written sample lesson. Add a model in Settings to get a live AI lesson on this topic."; b.textContent = "Sample preview (no key)"; $("lessonTitle").after(b); b.onclick = () => openSettings(); }
  b.hidden = !on;
}
function showDone() {
  const n = state.lesson.parts.length, m = state.lesson.parts.filter((_, i) => state.mastery[i] === "mastered").length;
  $("doneCard").innerHTML = `<div class="t"><b>Lesson complete</b><span>${m}/${n} sections mastered · illustrated notes saved · first review tomorrow</span></div><button class="btn" id="doneNotes">${icon("book", 15)} Open notes</button><button class="btn" id="donePng">${icon("download", 15)} Board PNG</button><button class="btn" id="doneSave">${icon("file", 15)} Save lesson</button><button class="btn" id="donePrint">${icon("file", 15)} ${state.style === "revision" ? "Cheat sheet" : "Print notes"}</button><button class="btn" id="doneTeach">${icon("mic", 15)} Teach it back</button><button class="btn-primary" id="doneNew" style="height:36px">New lesson ${icon("arrow", 15)}</button>`;
  $("doneCard").hidden = false;
  $("doneNotes").onclick = () => openLayer("drawer");
  $("donePng").onclick = () => exportBoard("png");
  $("doneSave").onclick = () => saveLessonFile();
  $("donePrint").onclick = () => (state.style === "revision" ? printCheatSheet() : printNotes());
  $("doneTeach").onclick = () => teachBack();
  $("doneNew").onclick = endClass;
}
function endClass() {
  state.ended = true; state.paused = false;
  if (LESSON) try { LESSON.abort(); } catch {}
  if (inflight) try { inflight.abort(); } catch {}
  stopSpeech();
  if (state.quizResolve) state.quizResolve(-1);
  if (state.activeCard) state.activeCard.pick(-1);
  if (state.respond) state.respond(null);
  if (state.recover) state.recover("skip");
  clearOverlays();
  $("quiz").hidden = true; $("doneCard").hidden = true;
  setStatus(""); state.phase = "idle";
  document.body.dataset.view = "home"; updateFollowBtn();
  updateDock(); renderNotes();
  setTimeout(() => $("topic").focus(), 50);
}
/* ================= interrupts, answers & controls ================= */
async function handleInterrupt() {
  const q = state.interrupt; state.interrupt = null;
  const prevPhase = state.phase; state.phase = "answer";
  setStatus("Thinking about your question…", "busy");
  const ctx = boardText.slice(-8).join("; ");
  const stash = stashPage();
  const f = fit("Q: " + q, W - 80, 28, 16);
  await writeText(f.text, 40, 44, f.size, C.purple, 500).done;
  addTarget(f.text, 40, 20, measure(f.text, f.size), 30, { kind: "text" });
  page.y = page.rightY = 66; page.used = true; lastHeading = "";
  try {
    const ans = await llmJSON([{ role: "system", content: TUTOR(state.level, domOf()) }, { role: "user", content: ANSWER_PROMPT(q, ctx, state.lesson?.parts[state.part]?.name || "the lesson", state.level, domOf()) }], { maxTokens: 1800 });
    setStatus("Answering…", "live");
    await playSteps(normalizeSteps(ans), { stoppable: false });
    await speak("Good question. Let's pick up where we were.");
  } catch (e) {
    if (e instanceof Abort) throw e;
    const fe = friendlyError(e); toast(fe.msg, "error");
    try { await draw({ type: "callout", tone: "warn", title: "Couldn't answer", text: fe.msg }, 800); } catch {}
    await speak("Sorry, I couldn't answer that one right now. Let's keep going.");
  }
  await restorePage(stash);
  state.phase = prevPhase;
}
function raiseHand() {
  if (!state.running || state.phase === "done") return;
  if (!state.respond) { state.paused = true; stopSpeech(); updatePause(); setStatus("Paused — ask away", "idle"); $("status").dataset.mode = "listen"; }
  $("askInput").focus();
}
function sendQuestion() {
  const q = $("askInput").value.trim(); if (!q) return;
  $("askInput").value = "";
  if (state.respond) { const r = state.respond; state.respond = null; setAskMode(false); r(q); return; }
  if (!state.running || state.phase === "done") { toast("Start a lesson to ask questions."); return; }
  if (!canUseLLM()) { toast("Add a free API key in Settings to ask your own questions.", "info", "settings"); return; }
  state.interrupt = q;
  if (state.phase === "teaching" && state.lastStep) state.replayReq = false;
  state.paused = false; updatePause(); stopSpeech(); // instant interrupt: the current sentence stops now
  setStatus("Thinking about your question…", "busy");
  if (state.activeCard) toast("I'll answer right after this check question.", "info");
}
// The input bar doubles as the answer box when the tutor asks you something open-ended
function setAskMode(on, placeholder) {
  $("ask").classList.toggle("respond", !!on);
  $("askInput").placeholder = on ? placeholder || "Answer in your own words…" : "Type your question or response";
  if (on) setTimeout(() => $("askInput").focus({ preventScroll: true }), 30);
}
function waitForAnswer(placeholder) { return new Promise((r) => { state.respond = r; setAskMode(true, placeholder); }); }
function cancelAsk() { $("askInput").value = ""; $("askInput").blur(); if (state.paused && !state.respond) { state.paused = false; updatePause(); setStatus("Resuming…", "live"); } }
function togglePause() {
  if (!state.running) return;
  state.paused = !state.paused;
  try { state.paused ? speechSynthesis.pause() : speechSynthesis.resume(); } catch {}
  updatePause();
  setStatus(state.paused ? "Paused" : "Resuming…", state.paused ? "idle" : "live");
  if (state.paused) $("status").dataset.mode = "done";
}
function updatePause() {
  const b = $("pauseBtn"), sv = b.querySelector("svg"); if (sv) sv.outerHTML = icon(state.paused ? "play" : "pause"); else b.insertAdjacentHTML("afterbegin", icon(state.paused ? "play" : "pause"));
  $("pauseLabel").textContent = state.paused ? "Resume" : "Pause"; b.title = (state.paused ? "Resume" : "Pause") + " (Space)";
  b.classList.toggle("active", state.paused);
}
function replayStep() { if (!state.running || !state.lastStep) return; state.replayReq = true; state.paused = false; updatePause(); stopSpeech(); }
function toggleMute() { state.muted = !state.muted; store.set("muted", state.muted); if (state.muted) { try { speechSynthesis.cancel(); } catch {} } updateMediaBtns(); toast(state.muted ? "Voice off — captions only." : "Voice on."); }
function toggleCaptions() { state.captions = !state.captions; store.set("captions", state.captions); updateMediaBtns(); }
function togglePen() { PENTOOL = !PENTOOL; $("penBtn").classList.toggle("active", PENTOOL); svg.classList.toggle("inking", PENTOOL); toast(PENTOOL ? "Pen on: draw on the board. Press E to stop." : "Pen off: drag to move around."); }
function updateMediaBtns() {
  const m = $("muteBtn"), sv = m.querySelector("svg"); const html = icon(state.muted ? "volumeoff" : "volume"); if (sv) sv.outerHTML = html; else m.insertAdjacentHTML("afterbegin", html);
  m.classList.toggle("active", state.muted); $("ccBtn").classList.toggle("active", !state.captions);
  document.body.classList.toggle("no-captions", !state.captions);
}
function skipPart() {
  if (state.recover) { state.recover("skip"); return; }
  if (!state.running) return;
  if (state.activeCard) { state.activeCard.pick(-1); return; }
  if (state.respond) { const r = state.respond; state.respond = null; setAskMode(false); r(null); return; }
  state.skip = true; state.paused = false; updatePause(); stopSpeech(); toast("Skipping ahead…");
}
function updateDock() {
  const live = state.running && state.phase !== "done";
  ["handBtn", "pauseBtn", "nextBtn", "replayBtn"].forEach((id) => ($(id).disabled = !live));
  $("simplerBtn").disabled = state.level === "intuition";
  $("deeperBtn").disabled = state.level === "deep";
}
$("handBtn").onclick = raiseHand;
$("askSend").onclick = sendQuestion;
$("askCancel").onclick = cancelAsk;
$("askInput").onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); sendQuestion(); } if (e.key === "Escape") { e.stopPropagation(); cancelAsk(); } };
$("askInput").addEventListener("input", () => { if ($("askInput").value && state.running && !state.paused && !state.respond && state.phase === "teaching") { state.paused = true; try { speechSynthesis.pause(); } catch {} updatePause(); setStatus("Paused while you type", "idle"); } });
$("pauseBtn").onclick = togglePause;
$("replayBtn").onclick = replayStep;
$("muteBtn").onclick = toggleMute;
$("ccBtn").onclick = toggleCaptions;
$("penBtn").onclick = togglePen;
$("nextBtn").onclick = skipPart;
$("simplerBtn").onclick = () => stepLevel(-1);
$("deeperBtn").onclick = () => stepLevel(1);
$("clearBtn").onclick = () => { if (rc) clearBoard(); };
$("redrawBtn").onclick = () => { if (rc) redrawFigure(); };
$("zoomIn").onclick = () => { camZoomAt(1.2); setFollow(false); };
$("zoomOut").onclick = () => { camZoomAt(1 / 1.2); setFollow(false); };
$("fitBtn").onclick = () => camFitAll();
$("followBtn").onclick = () => { CAM.tz = camFitZoom(); setFollow(true); };
$("pngBtn").onclick = () => exportBoard("png");
$("svgBtn").onclick = () => exportBoard("svg");
$("endBtn").onclick = endClass;
$("brandBtn").onclick = () => { if (document.body.dataset.view === "class") { if (!state.running || confirm("End this class?")) endClass(); } };
$("startBtn").onclick = startClass;
$("topic").onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); startClass(); } };
$("topic").oninput = () => { $("topic").style.height = "auto"; $("topic").style.height = Math.min(180, $("topic").scrollHeight) + "px"; };
updateMediaBtns();

// Voice questions / answers with the browser's free speech recognition (Chrome / Edge / Android)
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
$("micBtn").onclick = () => {
  if (!SR) { toast("Voice input needs Chrome or Edge. You can type instead.", "error"); return; }
  let r; try { r = new SR(); } catch { toast("Voice input isn't available here. You can type instead.", "error"); return; }
  r.lang = navigator.language || "en-US"; r.interimResults = true;
  if (!state.respond && state.running) { state.paused = true; stopSpeech(); updatePause(); }
  $("micBtn").classList.add("rec"); setStatus("Listening…", "listen");
  r.onresult = (e) => { const res = [...e.results].map((x) => x[0].transcript).join(" "); $("askInput").value = res; if (e.results[e.results.length - 1].isFinal) { r.stop(); sendQuestion(); } };
  r.onerror = (e) => { toast(e.error === "not-allowed" ? "Microphone blocked. Allow it in the browser's site settings." : "Didn't catch that — try again or type.", "error"); };
  r.onend = () => { $("micBtn").classList.remove("rec"); if ($("status").dataset.mode === "listen") setStatus(state.paused ? "Paused — ask away" : "", "idle"); };
  try { r.start(); } catch { $("micBtn").classList.remove("rec"); }
};

/* ---------- global safety net: nothing kills the board ---------- */
let lastSoft = 0;
function softError(err) {
  if (Date.now() - lastSoft < 10000) return; lastSoft = Date.now();
  if (document.body.dataset.view === "class") toast("Something hiccuped, but the lesson carries on.", "info");
}
window.addEventListener("error", (e) => { if (/ResizeObserver|Script error/.test(e.message || "")) return; console.error("[chalk] error:", e.error || e.message); softError(e.error); });
window.addEventListener("unhandledrejection", (e) => {
  const r = e.reason; e.preventDefault();
  if (r instanceof Abort || (r && (r.name === "Abort" || r.name === "AbortError" || r.message === "aborted"))) return;
  console.error("[chalk] unhandled:", r); softError(r);
});
/* ================= keyboard ================= */
document.addEventListener("keydown", (e) => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
  if (e.key === "Escape") {
    if (anyLayerOpen()) { closeLayers(); return; }
    if (PENTOOL) { togglePen(); return; }
    return;
  }
  if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
  if (document.body.dataset.view !== "class") return;
  const k = e.key.toLowerCase();
  if (state.activeCard && /^[1-4]$/.test(k)) { if (+k <= state.activeCard.options.length) state.activeCard.pick(+k - 1); return; }
  if (e.code === "Space") { e.preventDefault(); togglePause(); }
  else if (k === "h") { e.preventDefault(); raiseHand(); }
  else if (k === "s") stepLevel(-1);
  else if (k === "d") stepLevel(1);
  else if (k === "n" || e.key === "ArrowRight") skipPart();
  else if (k === "b") $("clearBtn").click();
  else if (k === "r") $("redrawBtn").click();
  else if (k === "p") replayStep();
  else if (k === "m") toggleMute();
  else if (k === "c") toggleCaptions();
  else if (k === "e") togglePen();
  else if (k === "f") $("followBtn").click();
  else if (k === "0") camFitAll();
  else if (k === "+" || k === "=") $("zoomIn").click();
  else if (k === "-") $("zoomOut").click();
  else if (k === "v") $("micBtn").click();
});
/* ================= notes (spaced review) ================= */
const isDue = (n) => (n.reviews || []).some((r) => r <= Date.now());
function renderNotes() {
  const notes = store.get("notes", []); const due = notes.filter(isDue).length;
  $("dueBadge").hidden = !due; $("dueBadge").textContent = due;
  $("dueLink").classList.toggle("show", !!due); $("dueLink").innerHTML = due ? `${icon("book", 14)} ${due} note${due > 1 ? "s" : ""} due for review` : "";
  $("notesSub").textContent = notes.length ? ` · ${notes.length} saved${due ? ` · ${due} due` : ""}` : "";
  if (!notes.length) { $("notes").innerHTML = `<div class="empty"><div class="big">No notes yet</div>After each part, Chalk saves bullet notes and a snapshot of the board here, then brings them back on day 1, 3, 7 and 14.</div>`; return; }
  const sorted = notes.slice().sort((a, b) => (isDue(b) - isDue(a)) || b.created - a.created);
  $("notes").innerHTML = sorted.map((n) => {
    const next = (n.reviews || []).filter((r) => r > Date.now())[0];
    const status = isDue(n) ? `<span class="tag due">Review due</span>` : next ? `<span class="tag">Next review in ${Math.max(1, Math.round((next - Date.now()) / 864e5))}d</span>` : `<span class="tag ok">Mastered</span>`;
    return `<article class="note" data-id="${n.id || n.created}">
      ${(n.boards || (n.board ? [n.board] : [])).length ? `<div class="nimgs">${(n.boards || [n.board]).map((src) => `<img class="nimg" src="${src}" alt="Board snapshot" loading="lazy"/>`).join("")}</div>` : ""}
      <div class="nb"><div class="meta">${escapeHtml(n.topic)} · ${new Date(n.created).toLocaleDateString()}${n.level ? ` · ${escapeHtml(LEVEL_INFO[n.level]?.name || "")}` : ""}${n.mastery ? ` · ${escapeHtml(MASTERY_LABEL[n.mastery] || n.mastery)}` : ""}</div>
      <h4>${escapeHtml(n.part)}</h4>
      ${n.bullets?.length ? `<ul>${n.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>` : ""}
      <div class="foot">${status}<span style="flex:1"></span>${isDue(n) ? `<button class="btn" data-act="rev">${icon("check", 14)} Mark reviewed</button>` : ""}<button class="icon-btn" title="Delete note" data-act="del">${icon("trash", 15)}</button></div></div></article>`;
  }).join("");
  $("notes").querySelectorAll(".note").forEach((card) => card.querySelectorAll("[data-act]").forEach((b) => (b.onclick = () => {
    const all = store.get("notes", []); const i = all.findIndex((n) => String(n.id || n.created) === card.dataset.id); if (i < 0) return;
    if (b.dataset.act === "del") all.splice(i, 1); else { all[i].reviews = all[i].reviews.filter((r) => r > Date.now()); toast("Nice. Next review scheduled.", "success"); }
    store.set("notes", all); renderNotes();
  })));
}
$("notesBtn").onclick = () => openLayer("drawer");
$("dueLink").onclick = () => openLayer("drawer");
$("drawerClose").onclick = closeLayers;
function notesMarkdown(notes) { return "# Chalk notes\n\n" + notes.map((n) => `## ${n.topic} — ${n.part}\n_${new Date(n.created).toLocaleDateString()}${n.level ? " · " + (LEVEL_INFO[n.level]?.name || "") : ""}${n.mastery ? " · " + (MASTERY_LABEL[n.mastery] || n.mastery) : ""}_\n\n` + (n.bullets || []).map((b) => "- " + b).join("\n")).join("\n\n"); }
// Illustrated study notes: one self-contained HTML file with the board snapshots
function notesHTML(notes) {
  const by = {}; for (const n of notes) (by[n.topic] = by[n.topic] || []).push(n);
  return `<!doctype html><html><head><meta charset="utf-8"><title>Chalk study notes</title><link href="https://fonts.googleapis.com/css2?family=Caveat:wght@600&family=Inter:wght@400;600&display=swap" rel="stylesheet"><style>body{font-family:Inter,system-ui,sans-serif;max-width:900px;margin:40px auto;padding:0 20px;color:#1d2433;background:#fbfaf6}h1{font-family:Caveat,cursive;font-size:48px;color:#6b46c1;margin:0 0 8px}h2{font-family:Caveat,cursive;font-size:34px;color:#2b6cb0;margin:36px 0 6px}h3{margin:22px 0 6px}.meta{color:#6c6d76;font-size:13px}.boards{display:flex;gap:10px;overflow-x:auto;margin:10px 0}.boards img{height:340px;border:1px solid #e7e5df;border-radius:10px;background:#fbfaf6}li{line-height:1.6}.tag{display:inline-block;padding:1px 8px;border-radius:6px;background:#eef6f0;color:#2f855a;font-size:12px;font-weight:600}.tag.learning{background:#fdf3e1;color:#b7791f}</style></head><body><h1>Study notes</h1><div class="meta">Exported from Chalk · ${new Date().toLocaleString()}</div>` +
    Object.entries(by).map(([t, ns]) => `<h2>${escapeHtml(t)}</h2>` + ns.map((n) => `<h3>${escapeHtml(n.part)} ${n.mastery ? `<span class="tag ${n.mastery === "mastered" ? "" : "learning"}">${escapeHtml(MASTERY_LABEL[n.mastery] || n.mastery)}</span>` : ""}</h3><div class="meta">${new Date(n.created).toLocaleDateString()}${n.level ? " · " + escapeHtml(LEVEL_INFO[n.level]?.name || "") : ""}</div>${(n.boards || []).length ? `<div class="boards">${n.boards.map((b) => `<img src="${b}" alt="board">`).join("")}</div>` : ""}<ul>${(n.bullets || []).map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>`).join("")).join("") + `</body></html>`;
}
$("exportBtn").onclick = () => {
  const notes = store.get("notes", []); if (!notes.length) return toast("No notes to export yet.");
  download("chalk-notes.html", new Blob([notesHTML(notes)], { type: "text/html" }));
  toast("Illustrated notes exported.", "success");
};
$("exportMdBtn").onclick = () => {
  const notes = store.get("notes", []); if (!notes.length) return toast("No notes to export yet.");
  download("chalk-notes.md", new Blob([notesMarkdown(notes)], { type: "text/markdown" }));
  toast("Notes exported as Markdown.", "success");
};
/* ================= home ================= */
const EXAMPLES = ["The respiratory system", "Neural networks", "Photosynthesis", "DNA structure", "Ohm's law", "Bayes' theorem", "The French Revolution"];
$("examples").innerHTML = EXAMPLES.map((t) => `<button class="chip">${escapeHtml(t)}</button>`).join("");
renderDemoCards();
$("examples").querySelectorAll(".chip").forEach((b) => (b.onclick = () => { $("topic").value = b.textContent; $("topic").focus(); $("topic").oninput(); }));

loadSettingsUI(); renderLevelUI(); renderNotes(); updateProviderLine(); updateDock(); updatePause();
if (!cfg.apiKey && cfg.preset !== "ollama" && !store.get("seenSetup", false)) { store.set("seenSetup", true); setTimeout(() => openSettings(true), 350); }


/* ================= Sitor-style flow: placement, "your turn" answers, mastery checkpoints, knowledge map ================= */
const normVerdict = (v) => { const t = String(v || "").toLowerCase(); return !t ? "" : /^correct|^right|^yes/.test(t) ? "correct" : /partial/.test(t) ? "partial" : /incorrect|wrong|^no/.test(t) ? "wrong" : ""; };
const nullish = (x) => (x == null || /^(null|none|n\/a|-|)$/i.test(String(x).trim()) ? "" : String(x));
// "Your turn": the tutor waits for a typed / spoken answer, judges it (locally first, then with the model) and responds
async function askFlow(a, { tag = "Your turn", hintRetry = true } = {}) {
  checkAbort();
  const prev = state.phase; state.phase = "respond";
  recordQ(a.q, "open");
  setStatus("Your turn — answer below", "listen");
  try { await draw({ type: "callout", tone: "tip", title: tag, text: a.q }, 900); } catch {}
  let verdict = "skipped", feedback = "", missing = "", hint = "", ans = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    ans = await waitForAnswer(attempt ? "Try again with the hint… (Enter to send · N to skip)" : "Your answer… (Enter to send · N to skip)");
    checkAbort();
    verdict = "skipped"; feedback = ""; missing = "";
    if (!ans || /^\s*(skip|pass|i don'?t know|idk)\s*$/i.test(ans)) break;
    state.learner = state.learner || { strengths: [], misconceptions: [] }; state.learner.last = ans.slice(0, 160);
    try { await draw({ type: "point", text: "You: " + ans.slice(0, 120), color: "purple" }, 700); } catch {}
    const loc = JUDGE.judge(a, ans); verdict = normVerdict(loc.verdict); state.lastJudge = { local: loc, answer: ans };
    if (loc.verdict === "partially_correct" && loc.hint) hint = loc.hint;
    if (!verdict && canUseLLM()) { // only when the local check is unsure: the model judges the meaning
      setStatus("Reading your answer…", "busy");
      try { const r = await llmJSON([{ role: "system", content: TUTOR(state.level, domOf()) }, { role: "user", content: EVAL_PROMPT(a.q, a.key_points || [a.answer || ""], ans) }], { maxTokens: 450, continuation: false });
        verdict = normVerdict(r.verdict) || "partial"; feedback = String(r.feedback || ""); missing = nullish(r.missing); hint = nullish(r.next_hint) || nullish(r.hint);
        const mis = nullish(r.misconception); if (mis) learnerNote("misconception", mis); if (nullish(r.understanding) && verdict !== "wrong") learnerNote("strength", nullish(r.understanding));
        state.lastJudge.model = r; }
      catch (e) { if (e instanceof Abort) throw e; }
    }
    if (!verdict) verdict = "wrong";
    if (verdict === "correct" || attempt > 0 || !hintRetry) break;
    // not yet: credit what's there, give a hint, one more try before the answer is revealed
    if (verdict === "wrong") learnerNote("misconception", missing || `answered "${ans.slice(0, 60)}" to "${a.q}"`);
    try { const t = [...page.targets].reverse().find((x) => /^You:/.test(x.name)); if (t) await drawMark({ ref: t, style: "underline" }); } catch {}
    const h = hint || a.hint || (missing ? "think about " + missing.replace(/^(it|they)\s+/i, "") : "look back at the board and think about the cause, not just the result");
    try { await draw({ type: "callout", tone: "tip", title: "Hint", text: h }, 700); } catch {}
    await speak((feedback || (verdict === "partial" ? "You're partly there, and that part is right." : "Good try, but not quite there yet.")) + " Here's a hint: " + h + ". Have another go.");
  }
  const right = verdict === "correct";
  try { const t = [...page.targets].reverse().find((x) => /^You:/.test(x.name)); if (t) await drawMark({ ref: t, style: right ? "tick" : "underline" }); } catch {}
  if (right) { learnerNote("strength", a.q); await speak(feedback || "Yes, exactly right, and you said it in your own words."); }
  else {
    await speak(verdict === "skipped" ? "No problem, let's do it together." : (feedback || (verdict === "partial" ? "You've got part of it." : "Good try, but not quite.")) + " Here's how I'd think about it.");
    if (a.solution) { try { await draw(normItem(a.solution) || { type: "point", text: a.answer }, 2500); } catch {} }
    if (a.answer) { try { if (!a.solution) await draw({ type: "callout", tone: "tip", title: "Answer", text: a.answer }, 1200); } catch {} await speak(a.answer); }
    else if (a.key_points && a.key_points.length && verdict !== "skipped") { try { await draw({ type: "callout", tone: "tip", title: "A full answer has", text: a.key_points.join("; ") }, 1000); } catch {} }
  }
  state.checks.push({ section: state.part, right, kind: "open", missing });
  state.phase = prev;
  return { right, verdict, missing, answer: ans };
}
// Placement: 2-3 quick questions before teaching set the starting level
async function placementCheck() {
  const qs = (state.lesson.diagnostic || []).slice(0, 3);
  if (!qs.length || isOffline() || cfg.checkMode === "off") return;
  state.phase = "placement";
  await draw({ type: "subheading", text: "Quick placement: 3 questions" }, 600);
  await speak("Before we start, three quick questions so I can pitch this at the right level for you. Press N to skip.");
  let right = 0, n = 0;
  for (const q of qs) {
    const it = { ...q, tag: "Placement " + (n + 1) + "/" + qs.length };
    await draw(it, 900);
    const ok = await mcqFlow(it, { stoppable: false, reexplain: false, count: false });
    if (ok === null) break; n++; if (ok) right++;
  }
  if (!n) return;
  const lv = right <= 1 ? "intuition" : right === 2 ? "student" : "deep";
  if (lv !== state.level) { changeLevelTo(lv, true); toast(`Starting at ${LEVEL_INFO[lv].name} level (${right}/${n} right).`, "success"); }
  await speak(`${right} out of ${n}. I'll teach this at ${LEVEL_INFO[state.level].name} level, and adjust as we go.`);
  await newPage(false);
}
// Mastery checkpoint: 2-3 varied questions (one open), built on the learner model, never repeating earlier questions
function checkpointQuestions(cp) {
  if (Array.isArray(cp?.questions)) return cp.questions.filter((q) => q && (q.q || q.question)).map((q) => ({ ...q, q: String(q.q ?? q.question), kind: String(q.kind || (q.options ? "apply" : "explain")).toLowerCase() }));
  const L = []; // v4 format
  if (cp?.check) L.push({ ...cp.check, kind: "recall" });
  if (cp?.explain) L.push({ ...cp.explain, kind: "explain" });
  if (cp?.apply) L.push({ ...cp.apply, kind: "apply" });
  if (cp?.contrast) L.push({ ...cp.contrast, kind: "compare" });
  return L;
}
const CP_TAG = { recall: "The idea", predict: "Predict", explain: "Explain it to a friend", spot_error: "Spot the error", apply: "A new case", compare: "Tell them apart", estimate: "Estimate" };
async function socraticCheck(part, i) {
  const inScene = (state.checks || []).filter((c) => c.section === i);
  if (isOffline() || !canUseLLM()) { state.mastery[i] = inScene.length && inScene.every((c) => c.right) ? "mastered" : "learning"; return; }
  state.phase = "quiz"; setStatus("Preparing your checkpoint…", "busy");
  const sceneRight = inScene.length > 0 && inScene.every((c) => c.right);
  let qs = [];
  for (let attempt = 0; attempt < 2; attempt++) {
    let cp;
    try { cp = await llmJSON([{ role: "system", content: TUTOR(state.level, domOf()) }, { role: "user", content: CHECKPOINT_PROMPT(part, state.level, domOf(), state.said, sceneRight) }], { maxTokens: 1400 }); }
    catch (e) { if (e instanceof Abort) throw e; break; }
    qs = checkpointQuestions(cp);
    if (sceneRight) qs = qs.filter((q) => q.kind !== "recall"); // fewer, better: they already showed the basic idea
    const reps = qs.filter((q) => isRepeatQ(q.q));
    if (!reps.length) break;
    console.info("[questions] checkpoint repeats:", reps.map((q) => q.q));
    qs = qs.filter((q) => !isRepeatQ(q.q)); // second pass keeps only fresh ones
    if (attempt === 0 && qs.length < 2) continue; else break;
  }
  qs = qs.slice(0, 3);
  if (!qs.length) { state.mastery[i] = sceneRight ? "mastered" : "learning"; return; }
  if (page.used && page.y > H * 0.45) await newPage(false);
  await draw({ type: "subheading", text: "Checkpoint: " + part.name }, 600);
  await speak(qs.length === 1 ? "One question to check this has really clicked." : `Let's see if this has really clicked. ${qs.length === 2 ? "Two" : "Three"} short questions, each a different angle.`);
  let ok = true, stop = false, n = 0;
  for (const q of qs) {
    if (stop) break; n++;
    const tag = `${n} · ${CP_TAG[q.kind] || "Check"}`;
    if (Array.isArray(q.options) && q.options.length >= 2) {
      const it = normItem({ ...q, type: "mcq", tag }); if (!it || it.type !== "mcq") continue;
      await draw(it, 900);
      const r = await mcqFlow(it, { stoppable: false, count: false });
      if (r === null) { stop = true; ok = false; } else if (!r) ok = false;
    } else {
      const a = { q: q.q, key_points: q.key_points || [], hint: q.hint, answer: q.answer };
      const r = await askFlow(a, { tag });
      if (r.verdict === "skipped") { stop = true; ok = false; }
      else if (!r.right) {
        ok = false; state.phase = "reexplain"; setStatus("Explaining it another way…", "busy");
        try { const again = await llmJSON([{ role: "system", content: TUTOR(state.level, domOf()) }, { role: "user", content: REEXPLAIN_PROMPT({ q: a.q, options: [r.answer, a.key_points.join("; ")], answer: 1, missing: r.missing }, 0, state.level, domOf()) }], { maxTokens: 1800 }); await playSteps(normalizeSteps(again), { stoppable: false }); } catch (e) { if (e instanceof Abort) throw e; }
      }
    }
  }
  state.mastery[i] = ok ? "mastered" : "learning";
  renderRoadmap();
  await speak(ok ? "That's mastery: you explained it, used it on something new, and didn't fall for the look-alike." : "Good progress. I've marked this as still learning, and I'll bring it back in your review.");
}
// End of lesson: a knowledge map of every section and concept, coloured by mastery, shown at a readable zoom
async function drawKnowledgeMap() {
  const L = state.lesson; if (!L) return;
  SECTION = -1; await newPage(false, { kind: "map", section: -1 }); spotlight();
  await draw({ type: "heading", text: "Knowledge map" }, 900);
  const nM = L.parts.filter((_, i) => state.mastery[i] === "mastered").length;
  await draw({ type: "point", text: `*${nM} of ${L.parts.length}* sections mastered` }, 700);
  const b = await placeBlock(Math.min(BOTTOM - page.y - 10, L.parts.length * 92 + 10));
  const rowH = Math.min(92, (b.w ? (BOTTOM - b.y) / L.parts.length : 92));
  for (let i = 0; i < L.parts.length; i++) {
    const p = L.parts[i], m = state.mastery[i] || "learning", y = b.y + i * rowH + 30, col = m === "mastered" ? C.green : m === "skipped" ? C.grey : C.amber;
    if (i) await drawRough("line", [b.x + 22, y - rowH + 18, b.x + 22, y - 18], { stroke: "#cfcabd", strokeWidth: 2 }, 120);
    await drawRough("circle", [b.x + 22, y, 30], { fill: TINT[col] || "#eee", fillStyle: "solid", stroke: col, strokeWidth: 2.2 }, 200);
    smallText(m === "mastered" ? "✓" : m === "skipped" ? "–" : "…", b.x + 22, y + 6, 18, col);
    const f = fit(p.name, b.w - 70, 24, 15); const w = writeText(f.text, b.x + 50, y + 4, f.size, C.ink, 300); await w.done;
    addTarget(p.name, b.x + 50, y - f.size * 0.8, textW(w.node), f.size, { kind: "item", auto: true });
    const cs = (p.concepts || []).slice(0, 4).join(" · ");
    smallText(fit((MASTERY_LABEL[m] || m) + (cs ? "  ·  " + cs : ""), b.w - 70, 15, 11).text, b.x + 50, y + 26, 15, col === C.amber ? "#8a5a00" : col, "start");
  }
  setFollow(false); camSize();
  const z = camFitZoom(), pad = camPad(); CAM.tz = z;
  CAM.tx = MOBILE ? page.ox - (CAM.cw / z - W) / 2 : page.ox + W + 40 - CAM.cw / z; CAM.ty = page.oy - pad.t / z - 6;
  updateFollowBtn();
}
