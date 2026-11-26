/* ================= v4.1 3D: three.js scenes from primitives or presets (lazy-loaded from unpkg), GLB models.
   Soft studio lighting with shadows, PBR materials on a calm palette, HTML labels that always face the camera and
   step aside instead of overlapping, auto-framing, a gentle auto-rotate until the learner touches it, animations
   (orbit, rotate, pulse, bob, path, flow, wave), and parts that glow when the tutor names them.
   Renders only while on screen. Falls back to a 2D figure if three.js can't load. ================= */
let THREE_P = null;
function loadThree(ms = 12000) {
  if (!THREE_P) THREE_P = (async () => {
    const tm = (p) => Promise.race([p, new Promise((_, bad) => setTimeout(() => bad(new TimeoutError("3D library took too long")), ms))]);
    const T = await tm(import("three"));
    const { OrbitControls } = await tm(import("three/addons/controls/OrbitControls.js"));
    let GLTFLoader = null; try { ({ GLTFLoader } = await tm(import("three/addons/loaders/GLTFLoader.js"))); } catch {}
    return { T, OrbitControls, GLTFLoader };
  })().catch((e) => { THREE_P = null; throw e; });
  return THREE_P;
}
// calm, saturated-but-soft palette (PBR friendly)
const COL3 = { red: 0xe0624a, blue: 0x3d7fd1, green: 0x3aa36b, yellow: 0xf2c94c, orange: 0xf29a3c, purple: 0x7a5bd6, pink: 0xf2a0b8, white: 0xf3f1ea, grey: 0x9aa3ae, gray: 0x9aa3ae, black: 0x2f3542, brown: 0x9a6a3e, cyan: 0x3fb8cc, teal: 0x2fa596, gold: 0xe8b23a, navy: 0x2c3e7a, silver: 0xc4c9d0, glass: 0xd8ecf5 };
const CYCLE3 = [0x3d7fd1, 0x3aa36b, 0xe0624a, 0x7a5bd6, 0xe8b23a, 0x3fb8cc, 0xf29a3c];
const v3 = (a, d = [0, 0, 0]) => (Array.isArray(a) && a.length >= 2 ? [+a[0] || 0, +a[1] || 0, +a[2] || 0] : typeof a === "number" ? [a, a, a] : d);
const col3 = (c, i) => (typeof c === "string" && /^#?[0-9a-f]{6}$/i.test(c) ? parseInt(c.replace("#", ""), 16) : COL3[String(c || "").toLowerCase()] ?? CYCLE3[i % CYCLE3.length]);
// z = f(x, y) for 3D surfaces (same whitelist as the 2D plotter)
function compileFn2(src) {
  let s = String(src ?? "").trim().replace(/^\s*(?:z|f\s*\(\s*x\s*,\s*y\s*\))\s*=\s*/i, "").replace(/Math\./g, "").replace(/π/g, "PI").replace(/[×·]/g, "*").replace(/[−–]/g, "-").replace(/\^/g, "**");
  if (!s || s.length > 200 || !/^[0-9a-zA-Z_+\-*/().,\s]*$/.test(s)) throw new Error("bad surface fn");
  s = s.replace(/(\d)\s*(?=[a-df-zA-DF-Z_(])/g, "$1*").replace(/\)\s*(?=[\w(])/g, ")*");
  for (const id of s.match(/[A-Za-z_]\w*/g) || []) if (id !== "x" && id !== "y" && !Object.prototype.hasOwnProperty.call(PLOT_LIB, id)) throw new Error("unknown name " + id);
  const f = new Function("H", "x", "y", `const {${Object.keys(PLOT_LIB).join(",")}} = H; return (${s});`); f(PLOT_LIB, 0.1, 0.2);
  return (x, y) => { try { const v = f(PLOT_LIB, x, y); return isFinite(v) ? v : 0; } catch { return 0; } };
}
const MOLECULES = { // ball-and-stick specs: [element, x, y, z], bonds [i, j, order]
  water: { atoms: [["O", 0, 0, 0], ["H", 0.76, 0.59, 0], ["H", -0.76, 0.59, 0]], bonds: [[0, 1], [0, 2]] },
  co2: { atoms: [["C", 0, 0, 0], ["O", 1.16, 0, 0], ["O", -1.16, 0, 0]], bonds: [[0, 1, 2], [0, 2, 2]] },
  methane: { atoms: [["C", 0, 0, 0], ["H", 0.63, 0.63, 0.63], ["H", -0.63, -0.63, 0.63], ["H", -0.63, 0.63, -0.63], ["H", 0.63, -0.63, -0.63]], bonds: [[0, 1], [0, 2], [0, 3], [0, 4]] },
  ammonia: { atoms: [["N", 0, 0.12, 0], ["H", 0.94, -0.27, 0], ["H", -0.47, -0.27, 0.81], ["H", -0.47, -0.27, -0.81]], bonds: [[0, 1], [0, 2], [0, 3]] },
  oxygen: { atoms: [["O", 0.6, 0, 0], ["O", -0.6, 0, 0]], bonds: [[0, 1, 2]] },
  ethene: { atoms: [["C", 0.67, 0, 0], ["C", -0.67, 0, 0], ["H", 1.23, 0.92, 0], ["H", 1.23, -0.92, 0], ["H", -1.23, 0.92, 0], ["H", -1.23, -0.92, 0]], bonds: [[0, 1, 2], [0, 2], [0, 3], [1, 4], [1, 5]] },
};
const ELEM = { H: ["white", 0.25, "hydrogen"], C: ["black", 0.38, "carbon"], N: ["blue", 0.37, "nitrogen"], O: ["red", 0.36, "oxygen"], Cl: ["green", 0.45, "chlorine"], Na: ["purple", 0.5, "sodium"], S: ["yellow", 0.45, "sulfur"], P: ["orange", 0.44, "phosphorus"] };
function moleculeObjects(spec) {
  const o = [], atoms = (spec.atoms || []).slice(0, 40), seen = new Set();
  atoms.forEach((a, i) => { const [el, x, y, z] = Array.isArray(a) ? a : [a.el || a.element, ...(v3(a.at))]; const e = ELEM[el] || ["grey", 0.35, String(el)]; const nm = e[2]; o.push({ name: seen.has(nm) ? "" : nm, id: "a" + i, group: nm, shape: "sphere", at: [x * 1.6, y * 1.6, z * 1.6], size: e[1], color: e[0], gloss: true }); seen.add(nm); });
  (spec.bonds || []).slice(0, 60).forEach((b, k) => { const A = o[b[0]], B = o[b[1]]; if (!A || !B) return; const ord = clamp(+b[2] || 1, 1, 3);
    for (let n = 0; n < ord; n++) { const off = (n - (ord - 1) / 2) * 0.13; o.push({ name: k === 0 && n === 0 ? "bond" : "", group: "bond", shape: "cylinder", from: [A.at[0], A.at[1] + off, A.at[2] + off], to: [B.at[0], B.at[1] + off, B.at[2] + off], size: 0.07, color: "silver" }); } });
  return o;
}
// Presets: things small models find hard to place by hand
function preset3d(kind, it) {
  const k = String(kind || "").toLowerCase().replace(/[^a-z0-9]/g, ""), o = [], a = []; let extra = {};
  if (/moon|phase|lunar/.test(k)) {
    // Sun on the left lights everything from one side, so every moon really shows its lit half
    extra = { lighting: "sun", sunDir: [-1, 0.12, 0], camera: [0.35, 1.25, 1] };
    o.push({ name: "Sun", shape: "sphere", at: [-4.3, 0, 0], size: 0.75, color: "gold", glow: true, noShadow: true });
    o.push({ name: "sunlight", shape: "arrow", from: [-3.4, 0, 1.4], to: [-2.5, 0, 1.4], color: "gold", width: 0.03, glow: true, labelSize: "s" }, { name: "", shape: "arrow", from: [-3.4, 0, -1.4], to: [-2.5, 0, -1.4], color: "gold", width: 0.03, glow: true });
    o.push({ name: "Earth", shape: "sphere", at: [0.6, 0, 0], size: 0.5, color: "blue", gloss: true });
    o.push({ name: "", shape: "torus", at: [0.6, 0, 0], size: 1.25, tube: 0.01, color: "grey", rot: [Math.PI / 2, 0, 0], opacity: 0.55 });
    o.push({ name: "Moon", id: "moon", shape: "sphere", at: [1.85, 0, 0], size: 0.17, color: "white" });
    a.push({ target: "moon", kind: "orbit", radius: 1.25, speed: 0.35, phase: 0, center: [0.6, 0, 0] });
    const PH = ["Full moon", "Waning gibbous", "Last quarter", "Waning crescent", "New moon", "Waxing crescent", "First quarter", "Waxing gibbous"];
    // the phase as seen from Earth: Moon opposite the Sun (+x) is full; only the four main phases carry a label
    PH.forEach((nm, i) => { const t = (i / 8) * Math.PI * 2; o.push({ name: i % 2 ? "" : nm, group: i % 2 ? nm : "", shape: "sphere", at: [0.6 + Math.cos(t) * 2.35, 0, -Math.sin(t) * 2.35], size: 0.24, color: "white", labelSize: "s" }); });
  } else if (/orbital/.test(k) || (/atom/.test(k) && /orbit|s.?p|lobe|quantum/.test(String(it.title || "").toLowerCase()))) {
    o.push({ name: "nucleus", shape: "sphere", at: [0, 0, 0], size: 0.16, color: "red", glow: true });
    o.push({ name: "1s orbital", shape: "sphere", at: [0, 0, 0], size: 0.9, color: "blue", opacity: 0.18 });
    [["2px orbital", [1, 0, 0], "orange"], ["2py orbital", [0, 1, 0], "green"], ["2pz orbital", [0, 0, 1], "purple"]].forEach(([nm, d, c]) => { o.push({ name: nm, group: nm, shape: "lobe", at: d.map((x) => x * 1.25), dir: d, size: 0.62, color: c, opacity: 0.45 }, { name: "", group: nm, shape: "lobe", at: d.map((x) => -x * 1.25), dir: d, size: 0.62, color: c, opacity: 0.45 }); });
    a.push({ target: "*", kind: "rotate", speed: 0.25 }, { target: "1s orbital", kind: "pulse", speed: 0.6 });
  } else if (/atom|bohr|shell/.test(k)) {
    const shells = Array.isArray(it.shells) ? it.shells.slice(0, 4) : [2, 8];
    o.push({ name: "nucleus", shape: "sphere", at: [0, 0, 0], size: 0.45, color: "red", gloss: true });
    shells.forEach((n, s) => { const r = 1.1 + s * 0.8, tilt = [Math.PI / 2 + s * 0.35, s * 0.45, 0]; o.push({ name: `shell ${s + 1}`, shape: "torus", at: [0, 0, 0], size: r, tube: 0.012, color: "grey", rot: tilt, opacity: 0.6 });
      for (let e = 0; e < Math.min(+n || 2, 8); e++) { o.push({ name: s === 0 && e === 0 ? "electron" : "", id: `e${s}_${e}`, shape: "sphere", at: [r, 0, 0], size: 0.09, color: "blue", group: "electron", glow: true }); a.push({ target: `e${s}_${e}`, kind: "orbit", radius: r, speed: 0.8 / (s + 1), phase: (e / n) * Math.PI * 2, tilt }); } });
  } else if (/molecul|water|h2o|co2|methane|ch4|ammonia|nh3|ethene|ballandstick/.test(k) || it.atoms) {
    const key = it.atoms ? null : /co2|carbondioxide/.test(k) ? "co2" : /methane|ch4/.test(k) ? "methane" : /ammonia|nh3/.test(k) ? "ammonia" : /ethene|ethylene/.test(k) ? "ethene" : /oxygen|o2/.test(k) ? "oxygen" : "water";
    o.push(...moleculeObjects(it.atoms ? it : MOLECULES[key])); a.push({ target: "*", kind: "rotate", speed: 0.35 });
  } else if (/cell/.test(k)) {
    o.push({ name: "cell membrane", shape: "sphere", at: [0, 0, 0], size: 2.2, color: "green", opacity: 0.16, scale: [1.25, 0.8, 1] });
    o.push({ name: "nucleus", shape: "sphere", at: [-0.4, 0.1, 0], size: 0.7, color: "purple", gloss: true }, { name: "nucleolus", shape: "sphere", at: [-0.25, 0.25, 0.4], size: 0.22, color: "navy" });
    [[1.2, 0.3, 0.6], [0.9, -0.5, -0.8], [-1.5, -0.4, 0.7]].forEach((p, i) => o.push({ name: i ? "" : "mitochondrion", group: "mitochondrion", shape: "capsule", at: p, size: 0.22, length: 0.55, color: "orange", rot: [i, i * 0.7, 0.4] }));
    [[0.6, 0.8, 0.2], [1.4, -0.1, -0.2], [0.2, -0.8, 0.9], [-1.1, 0.7, -0.6]].forEach((p, i) => o.push({ name: i ? "" : "ribosome", group: "ribosome", shape: "sphere", at: p, size: 0.07, color: "red" }));
    o.push({ name: "endoplasmic reticulum", shape: "torus", at: [-0.4, 0.1, 0], size: 1.05, tube: 0.06, color: "blue", rot: [1.2, 0.3, 0], opacity: 0.8 });
    a.push({ target: "*", kind: "rotate", speed: 0.2 }, { target: "nucleus", kind: "pulse", speed: 0.4 });
  } else if (/gear/.test(k)) {
    o.push({ name: "driver gear", id: "g1", shape: "gear", at: [-1.05, 0, 0], size: 1, teeth: 12, color: "blue" }, { name: "driven gear", id: "g2", shape: "gear", at: [1.05 + 0.02, 0, 0], size: 1, teeth: 12, color: "orange", rot: [0, 0, Math.PI / 12] });
    a.push({ target: "g1", kind: "rotate", axis: "z", speed: 0.6 }, { target: "g2", kind: "rotate", axis: "z", speed: -0.6 });
  } else if (/wave|ripple|interfer/.test(k)) {
    o.push({ name: "wave surface", id: "w", shape: "surface", fn: it.fn || "0.35*sin(1.6*x)", size: 6, color: "cyan", animated: true });
    o.push({ name: "wavelength", shape: "arrow", from: [-Math.PI / 1.6, 0.75, 3.2], to: [Math.PI / 1.6, 0.75, 3.2], color: "purple", labelSize: "s" }, { name: "amplitude", shape: "arrow", from: [0.98, 0, -3.2], to: [0.98, 0.36, -3.2], color: "red", labelSize: "s" });
    a.push({ target: "w", kind: "wave", speed: 1.2 });
    extra.camera = [4.5, 4, 6];
  } else if (/magnet/.test(k)) {
    o.push({ name: "N pole", shape: "box", at: [-0.6, 0, 0], size: [1.2, 0.5, 0.5], color: "red", gloss: true }, { name: "S pole", shape: "box", at: [0.6, 0, 0], size: [1.2, 0.5, 0.5], color: "blue", gloss: true });
    for (let i = 0; i < 6; i++) { const h = 0.5 + i * 0.45, ang = (i % 3) * (Math.PI / 3) - Math.PI / 3, up = i < 3 ? 1 : -1; const pts = []; for (let s = 0; s <= 24; s++) { const t = (s / 24) * Math.PI; const x = -1.2 * Math.cos(t) * (1 + h * 0.5), r = Math.sin(t) * h * up; pts.push([x, r * Math.cos(ang), r * Math.sin(ang)]); }
      o.push({ name: i ? "" : "field line", id: "f" + i, group: "field line", shape: "tube", points: pts, size: 0.025, color: "purple", opacity: 0.85 }); a.push({ target: "f" + i, kind: "flow", count: 3, speed: 0.25, color: "gold" }); }
  } else if (/surface|3dgraph|paraboloid|saddle|plot3d/.test(k)) {
    o.push({ name: it.label || "z = f(x, y)", id: "s", shape: "surface", fn: it.fn || "0.25*(x*x - y*y)", size: it.range ? +it.range * 2 : 5, color: "blue", grid: true });
    o.push({ name: "x", shape: "arrow", from: [-3, 0, 0], to: [3.2, 0, 0], color: "grey", labelSize: "s" }, { name: "y", shape: "arrow", from: [0, 0, 3], to: [0, 0, -3.2], color: "grey", labelSize: "s" }, { name: "z", shape: "arrow", from: [0, -1.5, 0], to: [0, 2.2, 0], color: "grey", labelSize: "s" });
    extra.camera = [5, 4, 5.5];
  } else if (/solar|planet|orbit/.test(k)) {
    extra = { lighting: "point" };
    o.push({ name: "Sun", shape: "sphere", at: [0, 0, 0], size: 0.7, color: "gold", glow: true, noShadow: true });
    [["Mercury", 1.3, 0.08, "grey"], ["Venus", 1.8, 0.13, "orange"], ["Earth", 2.4, 0.14, "blue"], ["Mars", 3.0, 0.1, "red"], ["Jupiter", 3.9, 0.3, "brown"]].forEach(([n, r, s, c], i) => { o.push({ name: n, shape: "sphere", at: [r, 0, 0], size: s, color: c }, { name: "", shape: "torus", at: [0, 0, 0], size: r, tube: 0.006, color: "grey", rot: [Math.PI / 2, 0, 0], opacity: 0.5 }); a.push({ target: n, kind: "orbit", radius: r, speed: 1.2 / Math.pow(r, 1.5), phase: i }); });
  } else if (/prism|dispers|spectrum|refract|rainbow/.test(k)) {
    o.push({ name: "glass prism", shape: "prism", at: [0, 0, 0], size: 1.3, height: 1.4, color: "glass", opacity: 0.35 });
    o.push({ name: "white light", shape: "ray", from: [-4, -0.2, 0], to: [-0.55, 0.1, 0], color: "white", size: 0.05 });
    ["red", "orange", "yellow", "green", "blue", "purple"].forEach((c, i) => o.push({ name: i === 0 ? "red (bends least)" : i === 5 ? "violet (bends most)" : "", group: "spectrum", shape: "ray", from: [0.45, 0.05, 0], to: [4, -0.3 - i * 0.28, 0], color: c, size: 0.035 }));
    a.push({ target: "white light", kind: "flow", count: 4, speed: 0.5, color: "white" });
    extra.camera = [0, 1.2, 7];
  } else if (/dna|helix/.test(k)) {
    const n = 22;
    for (let i = 0; i < n; i++) { const t = i * 0.55, y = (i - n / 2) * 0.32; const p1 = [Math.cos(t) * 1.2, y, Math.sin(t) * 1.2], p2 = [-p1[0], y, -p1[2]];
      o.push({ name: i === 0 ? "backbone A" : "", shape: "sphere", at: p1, size: 0.16, color: "blue", group: "backbone A", gloss: true }, { name: i === 0 ? "backbone B" : "", shape: "sphere", at: p2, size: 0.16, color: "orange", group: "backbone B", gloss: true });
      if (i % 2 === 0) o.push({ name: i === 10 ? "base pair" : "", shape: "cylinder", from: p1, to: p2, size: 0.05, color: i % 4 ? "green" : "yellow", group: "base pair" }); }
    a.push({ target: "*", kind: "rotate", speed: 0.4 });
  } else if (/field|vector/.test(k)) {
    for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) { const d = Math.hypot(x, z) || 1; o.push({ name: x === 2 && z === 0 ? "field vector" : "", shape: "arrow", from: [x, 0, z], to: [x - (z / d) * 0.7, 0, z + (x / d) * 0.7], color: "blue", group: "field vector" }); }
    o.push({ name: "source", shape: "sphere", at: [0, 0, 0], size: 0.25, color: "red", glow: true });
  } else if (/crystal|lattice|nacl|salt/.test(k)) {
    for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) { const na = (x + y + z) % 2 === 0; o.push({ name: x + y + z === 0 ? "Na⁺ ion" : x + y + z === 1 && x === 1 ? "Cl⁻ ion" : "", shape: "sphere", at: [x - 1, y - 1, z - 1], size: na ? 0.18 : 0.28, color: na ? "purple" : "green", group: na ? "Na⁺ ion" : "Cl⁻ ion", gloss: true }); }
    a.push({ target: "*", kind: "rotate", speed: 0.3 });
  } else if (/network|neural|osi/.test(k) && !/layer.?stack/.test(k)) {
    const layers = Array.isArray(it.layers) ? it.layers.slice(0, 5).map((n) => clamp(+n || 3, 1, 8)) : [3, 5, 4, 2], names = strList(it.names, 5);
    layers.forEach((n, L) => { const x = (L - (layers.length - 1) / 2) * 1.6; for (let j = 0; j < n; j++) { const y = (j - (n - 1) / 2) * 0.55; o.push({ name: j === 0 ? names[L] || (L === 0 ? "input layer" : L === layers.length - 1 ? "output layer" : `hidden layer ${L}`) : "", group: "layer" + L, id: `n${L}_${j}`, shape: "sphere", at: [x, y, 0], size: 0.13, color: L === 0 ? "blue" : L === layers.length - 1 ? "orange" : "purple", gloss: true }); if (L) for (let q = 0; q < layers[L - 1]; q++) o.push({ name: "", shape: "line", from: [x - 1.6, (q - (layers[L - 1] - 1) / 2) * 0.55, 0], to: [x, y, 0], color: "grey", opacity: 0.35 }); } });
    a.push({ target: "*", kind: "sway", speed: 0.3 });
  } else if (/layer|stack|tower/.test(k)) {
    const items = strList(it.items ?? it.layers, 8); items.forEach((nm, i) => o.push({ name: nm, shape: "box", at: [0, i * 0.75 - (items.length - 1) * 0.375, 0], size: [3, 0.42, 1.6], color: ["blue", "green", "purple", "orange", "teal", "pink", "yellow", "grey"][i % 8], gloss: true }));
    a.push({ target: "*", kind: "rotate", speed: 0.25 });
  }
  return { objects: o, animate: a, ...extra };
}
const PRESET_WORDS = /moon|phase|orbital|atom|molecul|water|co2|methane|ammonia|cell|gear|wave|magnet|surface|solar|planet|prism|spectrum|dna|helix|field|vector|crystal|lattice|network|layer|stack/;
function gearShape(T, R, teeth) {
  const s = new T.Shape(), r1 = R * 0.84, r2 = R, n = teeth * 4;
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, r = i % 4 === 1 || i % 4 === 2 ? r2 : r1; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? s.lineTo(x, y) : s.moveTo(x, y); }
  const hole = new T.Path(); hole.absarc(0, 0, R * 0.18, 0, Math.PI * 2, true); s.holes.push(hole); return s;
}
function buildObjects(T, scene, spec) {
  const named = new Map(), byId = new Map(), groups = new Map(), labels = [], surfaces = [], tubes = new Map();
  const objs = (Array.isArray(spec.objects) ? spec.objects : Array.isArray(spec.parts) ? spec.parts : []).slice(0, 240);
  objs.forEach((o, i) => {
    if (!o || typeof o !== "object") return;
    const shape = String(o.shape || o.type || "sphere").toLowerCase(), color = col3(o.color, i);
    const opq = o.opacity != null ? clamp(+o.opacity, 0.05, 1) : 1;
    const mat = new (o.gloss ? T.MeshPhysicalMaterial : T.MeshStandardMaterial)({ color, roughness: o.gloss ? 0.32 : 0.5, metalness: 0.04, ...(o.gloss ? { clearcoat: 0.6, clearcoatRoughness: 0.25 } : {}), emissive: o.glow ? color : 0x000000, emissiveIntensity: o.glow ? 0.9 : 0, transparent: opq < 1, opacity: opq, depthWrite: opq >= 0.6, side: opq < 1 ? T.DoubleSide : T.FrontSide });
    let m = null; const at = v3(o.at ?? o.position ?? o.pos), sz = o.size ?? o.radius ?? o.r ?? 0.5;
    if (shape === "sphere" || shape === "ball" || shape === "atom") m = new T.Mesh(new T.SphereGeometry(clamp(+sz || 0.5, 0.02, 20), 40, 28), mat);
    else if (shape === "box" || shape === "cube") { const s = v3(sz, [1, 1, 1]); m = new T.Mesh(new T.BoxGeometry(...s.map((x) => clamp(x || 1, 0.02, 40))), mat); }
    else if (shape === "torus" || shape === "ring") m = new T.Mesh(new T.TorusGeometry(clamp(+sz || 1, 0.05, 30), clamp(+o.tube || 0.08, 0.004, 5), 16, 96), mat);
    else if (shape === "capsule") { m = new T.Mesh(T.CapsuleGeometry ? new T.CapsuleGeometry(clamp(+sz || 0.3, 0.02, 5), clamp(+o.length || 0.6, 0.02, 10), 8, 20) : new T.SphereGeometry(+sz || 0.3, 20, 14), mat); }
    else if (shape === "lobe") { m = new T.Mesh(new T.SphereGeometry(clamp(+sz || 0.5, 0.05, 5), 32, 22), mat); const d = new T.Vector3(...v3(o.dir, [1, 0, 0])).normalize(); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d); m.scale.set(0.62, 1.15, 0.62); }
    else if (shape === "gear") { const g = new T.ExtrudeGeometry(gearShape(T, clamp(+sz || 1, 0.1, 10), clamp(+o.teeth || 12, 6, 40)), { depth: 0.3, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }); g.center(); m = new T.Mesh(g, new T.MeshPhysicalMaterial({ color, roughness: 0.35, metalness: 0.45, clearcoat: 0.3 })); }
    else if (shape === "prism") { m = new T.Mesh(new T.CylinderGeometry(clamp(+sz || 1, 0.1, 10), clamp(+sz || 1, 0.1, 10), clamp(+o.height || 1.4, 0.1, 10), 3), new T.MeshPhysicalMaterial({ color, roughness: 0.05, metalness: 0, transmission: 0.6, transparent: true, opacity: opq, thickness: 0.5, side: T.DoubleSide })); m.rotation.x = Math.PI / 2; m.rotation.y = Math.PI / 2; }
    else if (shape === "surface") {
      let f; try { f = compileFn2(o.fn || "0"); } catch { f = () => 0; }
      const S = clamp(+sz || 5, 1, 20), seg = 48, g = new T.PlaneGeometry(S, S, seg, seg); g.rotateX(-Math.PI / 2);
      const pos = g.attributes.position; for (let k = 0; k < pos.count; k++) pos.setY(k, clamp(f(pos.getX(k), pos.getZ(k)), -S, S));
      g.computeVertexNormals();
      const cols = new Float32Array(pos.count * 3), base = new T.Color(color), hi = new T.Color(0xf2c94c); let lo = Infinity, hiY = -Infinity; for (let k = 0; k < pos.count; k++) { lo = Math.min(lo, pos.getY(k)); hiY = Math.max(hiY, pos.getY(k)); }
      for (let k = 0; k < pos.count; k++) { const c = base.clone().lerp(hi, (pos.getY(k) - lo) / (hiY - lo || 1)); cols.set([c.r, c.g, c.b], k * 3); } g.setAttribute("color", new T.BufferAttribute(cols, 3));
      m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.05, side: T.DoubleSide, transparent: true, opacity: 0.92 }));
      if (o.grid !== false) { const w = new T.LineSegments(new T.WireframeGeometry(g), new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18 })); m.add(w); }
      surfaces.push({ m, f, base: Float32Array.from(pos.array), fnSrc: o.fn, animated: !!o.animated });
    }
    else if (shape === "tube" && Array.isArray(o.points) && o.points.length > 1) {
      const curve = new T.CatmullRomCurve3(o.points.slice(0, 80).map((p) => new T.Vector3(...v3(p))));
      m = new T.Mesh(new T.TubeGeometry(curve, 64, clamp(+sz || 0.03, 0.005, 1), 8, false), mat); tubes.set(o.id || o.name || "t" + i, curve);
    }
    else if (["cylinder", "cone", "rod", "bond", "arrow", "line", "vector", "ray"].includes(shape)) {
      const from = o.from ? new T.Vector3(...v3(o.from)) : new T.Vector3(at[0], at[1] - (+o.height || 1) / 2, at[2]);
      const to = o.to ? new T.Vector3(...v3(o.to)) : new T.Vector3(at[0], at[1] + (+o.height || 1) / 2, at[2]);
      const dir = to.clone().sub(from), len = Math.max(0.01, dir.length());
      if (shape === "arrow" || shape === "vector") {
        m = new T.Group(); const r = clamp(+o.width || 0.035, 0.008, 0.3), hl = Math.min(0.35, len * 0.3);
        const shaft = new T.Mesh(new T.CylinderGeometry(r, r, len - hl, 12), mat); shaft.position.y = (len - hl) / 2;
        const head = new T.Mesh(new T.ConeGeometry(r * 3, hl, 16), mat); head.position.y = len - hl / 2; m.add(shaft, head);
        m.position.copy(from); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.clone().normalize()); m.userData.anchor = to.clone();
      } else if (shape === "line") { m = new T.Line(new T.BufferGeometry().setFromPoints([from, to]), new T.LineBasicMaterial({ color, transparent: opq < 1, opacity: opq })); }
      else {
        const rad = clamp(shape === "cone" ? +sz || 0.5 : +o.radius || (+sz < 1 ? +sz : 0.12) || 0.12, 0.005, 10);
        const rm = shape === "ray" ? new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 }) : mat;
        m = new T.Mesh(shape === "cone" ? new T.ConeGeometry(rad, len, 32) : new T.CylinderGeometry(rad, rad, len, 20), rm);
        m.position.copy(from.clone().add(to).multiplyScalar(0.5)); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.clone().normalize());
        tubes.set(o.id || o.name || "r" + i, new T.LineCurve3(from, to));
      }
    } else if (shape === "plane") { const s = v3(sz, [4, 4, 0]); m = new T.Mesh(new T.PlaneGeometry(s[0], s[1]), mat); }
    else m = new T.Mesh(new T.SphereGeometry(0.3, 20, 14), mat);
    const placed = !(o.from || o.to) && !["arrow", "vector", "line", "tube", "ray"].includes(shape);
    if (placed) m.position.set(...at);
    if (Array.isArray(o.rot)) m.rotation.set(...v3(o.rot).map((x, j) => (shape === "prism" ? [Math.PI / 2, Math.PI / 2, 0][j] + x : x)));
    if (Array.isArray(o.scale)) m.scale.set(...v3(o.scale, [1, 1, 1]));
    m.traverse((c) => { if (c.isMesh) { c.castShadow = !o.noShadow && opq > 0.5; c.receiveShadow = opq > 0.5; } });
    scene.add(m);
    const name = String(o.name ?? o.label ?? "").trim(), grp = String(o.group || name || "").trim();
    m.userData = { ...m.userData, name, base: m.scale.clone(), basePos: m.position.clone(), mat: m.material, color, radius: shape === "box" ? v3(sz, [1, 1, 1])[1] / 2 : (+sz || 0.4) * (shape === "lobe" ? 1.15 : 1) };
    if (o.id) byId.set(String(o.id), m);
    if (name) { named.set(name.toLowerCase(), m); byId.set(name, m); }
    if (grp) { if (!groups.has(grp.toLowerCase())) groups.set(grp.toLowerCase(), []); groups.get(grp.toLowerCase()).push(m); }
    if (name && o.label !== false && !/^phase /.test(name)) labels.push({ m, text: String(typeof o.label === "string" ? o.label : name).slice(0, 30), small: o.labelSize === "s" || /surface|tube|ray|line/.test(shape) });
  });
  return { named, byId, groups, labels, surfaces, tubes };
}
async function draw3D(it, ms) {
  const title = String(it.title || it.name || it.preset || "3D model");
  const fallback = async (why) => {
    console.warn("3D fallback:", why);
    const parts = (Array.isArray(it.objects) ? it.objects : []).map((o) => o && o.name).filter(Boolean).slice(0, 8);
    if (it.fallback && typeof it.fallback === "object") return draw(it.fallback, ms);
    return RENDER.figure({ type: "figure", name: it.figureName || title, parts: parts.length ? parts : undefined }, ms);
  };
  if (cfg.use3d === false) return fallback("3D off in settings");
  setStatus("Loading 3D…", "busy");
  let lib; try { lib = await loadThree(); } catch (e) { setStatus("Drawing…", "live"); toast("3D couldn't load here — drawing it in 2D instead.", "info"); return fallback(e && e.message); }
  setStatus("Building the 3D model…", "live");
  const { T, OrbitControls, GLTFLoader } = lib;
  let spec = { objects: it.objects || it.parts || [], animate: it.animate || it.animations || [] };
  if (it.atoms && !spec.objects.length) spec.objects = moleculeObjects(it);
  let P = {};
  if (it.preset || (!spec.objects.length && !it.glb && !it.prompt) || (spec.objects.length < 2 && PRESET_WORDS.test(title.toLowerCase()))) { P = preset3d(it.preset || title, it); spec = { objects: (P.objects.length ? [] : spec.objects).concat(P.objects), animate: spec.animate.concat(P.animate) }; }
  let glbUrl = it.glb || it.model || null;
  if (!glbUrl && !spec.objects.length && it.prompt && cfg.comfyOn && cfg.comfy3d) { try { setStatus("Generating a 3D model (ComfyUI)…", "busy"); glbUrl = await comfyGLB(it.prompt); } catch (e) { console.warn("comfy 3d failed", e); } }
  if (!spec.objects.length && !glbUrl) return fallback("empty 3D scene");
  const box = await placeDiagram(360);
  const fx = box.x, fy = box.y + 4, fw = box.w, fh = box.h - 52;
  el("rect", { x: fx, y: fy, width: fw, height: fh, rx: 14, fill: "#f4f1e8", filter: "url(#cardShadow)" });
  const ph = el("image", { x: fx, y: fy, width: fw, height: fh, preserveAspectRatio: "xMidYMid slice" }); // snapshot for notes/export
  await drawRough("rectangle", [fx - 2, fy - 2, fw + 4, fh + 4], { stroke: "#c9c3b4", strokeWidth: 1.2, roughness: 1.1 }, 260);
  const tf = fit(title + "  ·  drag to rotate, scroll to zoom", fw, 17, 12);
  smallText(tf.text, fx + fw / 2, fy + fh + 18, tf.size, C.grey);
  const host = document.createElement("div"); host.className = "viewer3d"; host.innerHTML = `<span class="hint">3D · drag to orbit</span><div class="l3d-layer"></div>`;
  let renderer;
  try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: "low-power" }); }
  catch (e) { return fallback("WebGL unavailable"); }
  const heavy = spec.objects.length > 120;
  renderer.setPixelRatio(Math.min(heavy ? 1.25 : 2, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = !heavy; renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = T.SRGBColorSpace;
  host.prepend(renderer.domElement);
  const ov = addOverlay(host, page.ox + fx, page.oy + fy, fw, fh);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(40, fw / fh, 0.05, 500);
  // lighting: soft sky/ground fill + a key light with soft shadows (+ rim); "sun" mode = one strong side light for moon phases
  const sunMode = P.lighting === "sun";
  scene.add(new T.HemisphereLight(0xfdfbf5, 0xcfc6b2, sunMode ? 0.12 : 0.85));
  const key = new T.DirectionalLight(0xffffff, sunMode ? 3.2 : 1.7);
  const sd = new T.Vector3(...v3(P.sunDir, [0.55, 1, 0.65])).normalize();
  key.position.copy(sd.clone().multiplyScalar(12)); key.castShadow = !sunMode && !heavy; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 4; key.shadow.bias = -0.0005; scene.add(key);
  if (!sunMode) { const rim = new T.DirectionalLight(0xdfe8ff, 0.45); rim.position.set(-6, 3, -5); scene.add(rim); }
  if (P.lighting === "point") { const pl = new T.PointLight(0xffe7b0, 3, 0, 1.2); scene.add(pl); }
  if (sunMode) scene.add(new T.AmbientLight(0x8090b0, 0.08));
  const world = new T.Group(); scene.add(world);
  const reg = buildObjects(T, world, spec);
  if (glbUrl && GLTFLoader) {
    try { const g = await Promise.race([new GLTFLoader().loadAsync(glbUrl), new Promise((_, bad) => setTimeout(() => bad(new TimeoutError("GLB load timed out")), 30000))]); world.add(g.scene); g.scene.traverse((m) => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; if (m.name) { m.userData = { name: m.name, base: m.scale.clone(), mat: m.material }; reg.named.set(m.name.toLowerCase(), m); } } }); }
    catch (e) { console.warn("GLB failed", e); if (!spec.objects.length) { ov.node.remove(); return fallback("GLB failed"); } }
  }
  // auto-frame: bounding sphere fits the view at this aspect; soft contact shadow underneath
  const bb = new T.Box3().setFromObject(world), c = bb.getCenter(new T.Vector3()), bs = bb.getBoundingSphere(new T.Sphere());
  world.position.sub(c);
  const bsz = bb.getSize(new T.Vector3()); const R = Math.max(0.5, Math.min(bs.radius, 0.5 * Math.max(bsz.x, bsz.y, bsz.z) * 1.12));
  if (!sunMode) { const gnd = new T.Mesh(new T.CircleGeometry(R * 2.2, 48), new T.ShadowMaterial({ opacity: 0.16 })); gnd.rotation.x = -Math.PI / 2; gnd.position.y = bb.min.y - c.y - 0.02; gnd.receiveShadow = true; scene.add(gnd); const sc = key.shadow.camera; sc.left = sc.bottom = -R * 1.6; sc.right = sc.top = R * 1.6; sc.far = 40; sc.updateProjectionMatrix(); }
  const frame = () => { const vf = (cam.fov * Math.PI) / 180, hf = 2 * Math.atan(Math.tan(vf / 2) * cam.aspect); const d = (R * 1.02) / Math.sin(Math.min(vf, hf) / 2); const dir = new T.Vector3(...v3(P.camera, [0.9, 0.62, 1.45])).normalize(); cam.position.copy(dir.multiplyScalar(d)); cam.near = Math.max(0.02, d / 100); cam.far = d * 10; cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); };
  const controls = new OrbitControls(cam, renderer.domElement); controls.enableDamping = true; controls.target.set(0, 0, 0);
  controls.autoRotate = !REDUCED() && !(spec.animate || []).some((a) => a && a.target === "*" && /rotate|spin/.test(a.kind || "")); controls.autoRotateSpeed = 0.7;
  let touched = false; controls.addEventListener("start", () => { touched = true; controls.autoRotate = false; host.classList.add("touched"); });
  // HTML labels: face the camera by construction, follow their part smoothly, step aside or hide instead of overlapping
  const layer = host.querySelector(".l3d-layer");
  for (const L of reg.labels.slice(0, 18)) { L.el = document.createElement("div"); L.el.className = "l3d" + (L.small ? " s" : ""); L.el.textContent = L.text; layer.appendChild(L.el); L.sx = L.sy = null; }
  const tmp = new T.Vector3();
  const placeLabels = () => {
    const W_ = host.clientWidth, H_ = host.clientHeight, rects = [];
    const ls = clamp(W_ / fw, 0.55, 1.25); if (Math.abs(ls - (layer._ls || 0)) > 0.02) { layer._ls = ls; layer.style.fontSize = (15 * ls).toFixed(1) + "px"; }
    const vis = reg.labels.filter((L) => L.el).map((L) => { const m = L.m; if (m.userData.anchor) tmp.copy(m.userData.anchor).applyMatrix4(world.matrixWorld); else { m.getWorldPosition(tmp); tmp.y += (m.userData.radius || 0.3) * (m.scale?.y || 1) + 0.12; } const d = tmp.distanceTo(cam.position); tmp.project(cam); return { L, x: (tmp.x * 0.5 + 0.5) * W_, y: (-tmp.y * 0.5 + 0.5) * H_, z: tmp.z, d }; }).sort((a, b) => a.d - b.d);
    for (const v of vis) {
      const w = v.L.el.offsetWidth || 60, h = v.L.el.offsetHeight || 18; let x = v.x - w / 2, y = v.y - h - 2, ok = v.z < 1 && v.z > -1;
      for (let t = 0; t < 4 && ok; t++) { const hit = rects.find((r) => x < r.x + r.w + 4 && x + w + 4 > r.x && y < r.y + r.h + 2 && y + h + 2 > r.y); if (!hit) break; y = t % 2 ? hit.y - h - 3 : hit.y + hit.h + 3; if (t === 3) ok = !rects.find((r) => x < r.x + r.w && x + w > r.x && y < r.y + r.h && y + h > r.y); }
      x = clamp(x, 2, W_ - w - 2); y = clamp(y, 2, H_ - h - 2);
      if (ok) rects.push({ x, y, w, h });
      v.L.sx = v.L.sx == null ? x : v.L.sx + (x - v.L.sx) * 0.35; v.L.sy = v.L.sy == null ? y : v.L.sy + (y - v.L.sy) * 0.35;
      v.L.el.style.transform = `translate(${v.L.sx.toFixed(1)}px, ${v.L.sy.toFixed(1)}px)`; v.L.el.style.opacity = ok ? (v.L.on ? 1 : 0.94) : 0;
    }
  };
  const anims = (spec.animate || []).slice(0, 80);
  const objOf = (t) => (t === "*" || !t ? world : reg.byId.get(String(t)) || reg.named.get(String(t).toLowerCase()) || null);
  // flow: small glowing beads travelling along a tube / ray / field line
  for (const a of anims) if (a && a.kind === "flow") { const curve = reg.tubes.get(String(a.target)) || reg.tubes.get(String(a.target).toLowerCase()); if (!curve) continue; a._beads = []; for (let q = 0; q < clamp(+a.count || 3, 1, 8); q++) { const b = new T.Mesh(new T.SphereGeometry(0.06, 12, 8), new T.MeshBasicMaterial({ color: col3(a.color || "gold", 0) })); world.add(b); a._beads.push(b); } a._curve = curve; }
  let raf = 0, flash = null, last = performance.now(), alive = true, t0 = performance.now(), onScreen = true;
  const size = () => { const r = host.getBoundingClientRect(); const w = Math.max(40, r.width), h = Math.max(40, r.height); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  const loop = (now) => {
    if (!alive) return; raf = requestAnimationFrame(loop);
    if (!onScreen || document.hidden) { last = now; return; } // performance: nothing renders off screen
    const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = (now - t0) / 1000;
    if (!REDUCED()) for (const a of anims) {
      const o = objOf(a.target); const k = String(a.kind || a.type || "rotate"), sp = +a.speed || 1;
      if (k === "flow" && a._beads) { a._beads.forEach((b, q) => { const u = ((t * sp * 0.25 + q / a._beads.length) % 1 + 1) % 1; b.position.copy(a._curve.getPointAt(u)); }); continue; }
      if (k === "wave") { const s = reg.surfaces.find((x) => x.m === o) || reg.surfaces[0]; if (s) { const pos = s.m.geometry.attributes.position; for (let q = 0; q < pos.count; q++) { const x = s.base[q * 3], z = s.base[q * 3 + 2]; pos.setY(q, 0.35 * Math.sin(1.6 * x - t * 2 * sp) * (0.85 + 0.15 * Math.cos(0.8 * z))); } pos.needsUpdate = true; s.m.geometry.computeVertexNormals(); } continue; }
      if (!o) continue;
      if (k === "rotate" || k === "spin") { const ax = String(a.axis || "y"); o.rotation[ax] = (o.rotation[ax] || 0) + dt * sp; }
      else if (k === "sway") o.rotation.y = Math.sin(t * sp) * 0.5;
      else if (k === "orbit") { const r = +a.radius || 1.5, ph2 = (+a.phase || 0) + t * sp; const p = new T.Vector3(Math.cos(ph2) * r, 0, -Math.sin(ph2) * r); if (Array.isArray(a.tilt)) p.applyEuler(new T.Euler(...v3(a.tilt).map((x, i) => (i === 0 ? x - Math.PI / 2 : x)))); const cc = v3(a.center); o.position.set(p.x + cc[0], p.y + cc[1], p.z + cc[2]); }
      else if (k === "pulse") { const s = 1 + 0.12 * Math.sin(t * 3 * sp); o.scale.copy(o.userData.base || new T.Vector3(1, 1, 1)).multiplyScalar(s); }
      else if (k === "bob") o.position.y = (o.userData.basePos ? o.userData.basePos.y : 0) + Math.sin(t * 2 * sp) * (+a.amount || 0.2);
      else if (k === "path" && Array.isArray(a.points) && a.points.length > 1) { const pts = a.points.map((p) => new T.Vector3(...v3(p))); const u = (t * sp * 0.2) % 1, f = u * (pts.length - 1), i = Math.floor(f); o.position.copy(pts[i].clone().lerp(pts[Math.min(i + 1, pts.length - 1)], f - i)); }
    }
    if (flash) { const e = (now - flash.t) / 1600; for (const m of flash.ms) m.traverse((q) => { if (q.material && q.material.emissive) { q.material.emissive.setHex(0xff3d7f); q.material.emissiveIntensity = e < 1 ? 0.55 * (1 - e) + 0.15 * Math.sin(e * 18) : (q.userData.glow0 || 0); if (e >= 1 && q.userData.glowCol != null) q.material.emissive.setHex(q.userData.glowCol); } }); if (e >= 1) { flash.L.forEach((L) => { L.on = false; L.el && L.el.classList.remove("on"); }); flash = null; } }
    controls.update(); renderer.render(scene, cam); placeLabels();
  };
  size(); frame();
  const ro = new ResizeObserver(size); ro.observe(host);
  let io = null; try { io = new IntersectionObserver((es) => { onScreen = es.some((e) => e.isIntersecting); }, { root: null, threshold: 0.01 }); io.observe(host); } catch {}
  raf = requestAnimationFrame(loop);
  ov.dispose = () => { alive = false; cancelAnimationFrame(raf); try { ro.disconnect(); io && io.disconnect(); controls.dispose(); scene.traverse((q) => { q.geometry && q.geometry.dispose(); }); renderer.dispose(); renderer.forceContextLoss(); } catch {} };
  // the tutor's marks: a named 3D part glows, its label lights up, the camera eases toward it
  const focus = (name) => {
    const key2 = String(name).toLowerCase(); const ms_ = reg.groups.get(key2) || (reg.named.get(key2) ? [reg.named.get(key2)] : []);
    if (!ms_.length) return;
    ms_.forEach((m) => m.traverse((q) => { if (q.material && q.material.emissive && !q.userData.own) { q.userData.glow0 = q.material.emissiveIntensity; q.userData.glowCol = q.material.emissive.getHex(); q.material = q.material.clone(); q.userData.own = true; } }));
    const Ls = reg.labels.filter((L) => ms_.includes(L.m)); Ls.forEach((L) => { L.on = true; L.el && L.el.classList.add("on"); });
    flash = { t: performance.now(), ms: ms_, L: Ls };
    const p = new T.Vector3(); ms_[0].getWorldPosition(p); const from = controls.target.clone(), st = performance.now();
    const ease = () => { const u = Math.min(1, (performance.now() - st) / 700); controls.target.copy(from.clone().lerp(p.clone().multiplyScalar(0.5), easeIO(u))); if (u < 1 && alive) requestAnimationFrame(ease); }; ease();
  };
  ov.focus = focus;
  addTarget(title, fx, fy, fw, fh, { kind: "diagram", alias: ["3d", "model", "3d model"] });
  // legend chips under the viewer: the spoken part names, each a target that also lights up its 3D part
  const names = [...new Set([...reg.groups.keys()].map((k) => (reg.named.get(k)?.userData.name || [...(reg.groups.get(k) || [])][0]?.userData.name || k)).filter((n) => n && !/^phase /.test(n)))].slice(0, 9);
  let cx = fx, cy = fy + fh + 28;
  for (const nm of names) {
    const f = fit(nm, 170, 15, 11), w = measure(f.text, f.size) + 20; if (cx + w > fx + fw) { cx = fx; cy += 24; } if (cy > box.y + box.h + 6) break;
    el("rect", { x: cx, y: cy, width: w, height: 20, rx: 10, fill: TINT[C.purple], stroke: C.purple, "stroke-width": 0.7 });
    const t = el("text", { x: cx + 10, y: cy + 15, "font-size": f.size, fill: C.ink }); t.textContent = f.text;
    addTarget(nm, cx, cy, w, 20, { kind: "item", auto: true, text: true, hook: () => focus(nm) });
    cx += w + 6;
  }
  setDiagram("3d", box, names.map((n, i) => ({ name: n, x: fx + fw * (0.2 + 0.6 * ((i + 0.5) / Math.max(1, names.length))), y: fy + fh / 2, r: 4 })));
  setTimeout(() => { try { ph.setAttribute("href", renderer.domElement.toDataURL("image/jpeg", 0.82)); ph.setAttribute("data-thumb", ph.getAttribute("href")); } catch {} }, 1600);
  setStatus("Drawing…", "live");
  await sleep(600);
}
RENDER["3d"] = draw3D; DIAGRAMS.add("3d");
