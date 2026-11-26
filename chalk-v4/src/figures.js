/* ================= figures: real drawings with named parts =================
   A figure spec is { w, h, layout:"lr"|"tb", parts:[{ name, alias, d:[path...], fill, stroke, sw, at:[x,y], hidden }], arrows, texts, insets, labels }
   in its own local canvas (paths use absolute M/L/C/Q/Z only), scaled into the diagram region.
   Four hand-drawn seeds; anything else is composed by the model from primitives + relative placement (see composeFigure). */
const FG = {
  ell(cx, cy, rx, ry = rx) { const k = 0.5523; return `M${cx - rx},${cy} C${cx - rx},${cy - ry * k} ${cx - rx * k},${cy - ry} ${cx},${cy - ry} C${cx + rx * k},${cy - ry} ${cx + rx},${cy - ry * k} ${cx + rx},${cy} C${cx + rx},${cy + ry * k} ${cx + rx * k},${cy + ry} ${cx},${cy + ry} C${cx - rx * k},${cy + ry} ${cx - rx},${cy + ry * k} ${cx - rx},${cy} Z`; },
  cr(pts, closed) { // Catmull-Rom through the points, as cubic Béziers
    const n = pts.length; if (n < 2) return ""; const P = (i) => pts[closed ? (i + n) % n : clamp(i, 0, n - 1)];
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 0; i < (closed ? n : n - 1); i++) { const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0]},${p2[1]}`; }
    return d + (closed ? " Z" : "");
  },
  blob(pts) { return FG.cr(pts, true); }, crv(pts) { return FG.cr(pts, false); },
  poly(pts, close = true) { return "M" + pts.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" L") + (close ? " Z" : ""); },
  rr(x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); return `M${x + r},${y} L${x + w - r},${y} Q${x + w},${y} ${x + w},${y + r} L${x + w},${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} L${x + r},${y + h} Q${x},${y + h} ${x},${y + h - r} L${x},${y + r} Q${x},${y} ${x + r},${y} Z`; },
};
const TONE = { pink: ["#f6c9c4", "#c4524a"], red: ["#f8d0c8", "#c53030"], blue: ["#d4e3f7", "#2b6cb0"], green: ["#d8efd0", "#2f855a"], purple: ["#e6dcf8", "#6b46c1"], yellow: ["#f8eccb", "#b7791f"], orange: ["#fde2d8", "#e4572e"], brown: ["#ead7c3", "#8a5a2b"], grey: ["#eceef1", "#6b7280"], gray: ["#eceef1", "#6b7280"], black: ["#e5e7eb", "#1d2433"], white: ["#ffffff", "#4a5568"], cyan: ["#d7f0f4", "#2c8a9a"], teal: ["#d7f0ec", "#2c7a6b"] };
const tone = (c, i = 0) => TONE[String(c || "").toLowerCase()] || Object.values(TONE)[i % 8];

/* ---------- seeds ---------- */
const FIGS = {};
FIGS.respiratory_system = (() => {
  const m = (pts) => pts.map(([x, y]) => [300 - x, y]);
  const brR = [[[118, 202], [104, 226], [94, 254]], [[106, 226], [118, 252]], [[94, 254], [86, 272]], [[94, 254], [102, 274]], [[110, 212], [90, 214], [78, 234]]];
  const alv = [[214, 276], [221, 270], [220, 282], [207, 280], [199, 274], [204, 287], [212, 289]];
  return { w: 420, h: 326, layout: "lr", parts: [
    { name: "body outline", hidden: true, stroke: "#b8bec8", sw: 1.2, d: [FG.crv([[128, 104], [116, 82], [108, 52], [118, 22], [150, 8], [182, 22], [192, 52], [184, 82], [172, 104]]), FG.crv([[128, 104], [127, 122], [84, 132], [46, 150], [34, 200], [30, 322]]), FG.crv([[172, 104], [173, 122], [216, 132], [254, 150], [266, 200], [270, 322]])] },
    { name: "nasal cavity", alias: ["nose"], fill: "#f6d5cf", stroke: "#c4524a", d: [FG.blob([[138, 36], [150, 30], [162, 36], [166, 52], [156, 62], [144, 62], [134, 52]])], at: [150, 46] },
    { name: "pharynx", alias: ["throat"], fill: "#f3d2c8", stroke: "#c4524a", d: [FG.poly([[144, 62], [156, 62], [157, 80], [156, 98], [144, 98], [143, 80]])], at: [150, 80] },
    { name: "larynx", alias: ["voice box"], fill: "#efe1bf", stroke: "#b7791f", d: [FG.poly([[139, 98], [161, 98], [163, 108], [158, 118], [142, 118], [137, 108]])], at: [150, 108] },
    { name: "trachea", alias: ["windpipe"], fill: "#f1e6d0", stroke: "#8a6d3b", d: [FG.poly([[143, 118], [157, 118], [157, 168], [143, 168]]), "M143,126 L157,126 M143,134 L157,134 M143,142 L157,142 M143,150 L157,150 M143,158 L157,158"], at: [150, 142] },
    { name: "right lung", alias: ["lungs", "lung"], fill: "#f3c0ba", stroke: "#c2524a", sw: 2, d: [FG.blob([[136, 150], [118, 150], [94, 170], [76, 206], [66, 250], [64, 286], [90, 296], [122, 292], [138, 276], [140, 220]])], at: [84, 250] },
    { name: "left lung", alias: ["lungs", "lung"], fill: "#f3c0ba", stroke: "#c2524a", sw: 2, d: [FG.blob([[164, 150], [182, 150], [206, 170], [224, 206], [234, 250], [236, 286], [210, 296], [180, 292], [178, 276], [166, 262], [160, 240], [160, 200]])], at: [226, 230] },
    { name: "lobes", hidden: true, stroke: "#c2524a", sw: 1, d: [FG.crv([[72, 232], [100, 226], [137, 232]]), FG.crv([[68, 278], [100, 252], [132, 200]]), FG.crv([[232, 272], [200, 250], [168, 200]])] },
    { name: "bronchi", alias: ["bronchus"], fill: "#f1e6d0", stroke: "#8a6d3b", d: [FG.poly([[144, 166], [152, 170], [122, 204], [114, 200]]), FG.poly([[156, 166], [148, 170], [178, 204], [186, 200]])], at: [128, 188] },
    { name: "bronchioles", alias: ["bronchiole"], stroke: "#8a3b34", sw: 1.4, d: [...brR.map(FG.crv), ...brR.map((p) => FG.crv(m(p)))], at: [102, 262] },
    { name: "alveoli", alias: ["alveolus", "air sacs"], fill: "#f9e0dc", stroke: "#c4524a", sw: 1.2, d: alv.map(([x, y]) => FG.ell(x, y, 4.6)), at: [212, 280] },
    { name: "diaphragm", fill: "none", stroke: "#a0522d", sw: 2.4, d: [FG.crv([[40, 312], [90, 302], [150, 297], [210, 302], [260, 312]]), FG.crv([[40, 319], [90, 309], [150, 304], [210, 309], [260, 319]])], at: [150, 300] },
  ], labels: ["nasal cavity", "larynx", "trachea", "bronchi", "right lung", "left lung", "alveoli", "diaphragm"],
  insets: { alveoli: { alias: ["alveolus", "gas exchange"], at: [352, 196], r: 62, from: [212, 280], parts: [
    { name: "alveolus", alias: ["air sac"], fill: "#fbe3df", stroke: "#c4524a", d: [FG.blob([[318, 182], [330, 162], [352, 156], [372, 166], [380, 188], [370, 208], [346, 214], [324, 204]])], at: [348, 186] },
    { name: "capillary", alias: ["blood vessel", "capillaries"], stroke: "#c53030", sw: 2.2, d: [FG.crv([[302, 230], [326, 224], [352, 226], [376, 220], [398, 210]]), FG.crv([[310, 244], [330, 238], [354, 240], [378, 234], [394, 226]])], at: [352, 234] },
  ], arrows: [{ from: [340, 200], to: [344, 230], color: "#2b6cb0", name: "oxygen", label: "O₂", lat: [326, 220] }, { from: [372, 230], to: [366, 202], color: "#6b7280", name: "carbon dioxide", label: "CO₂", lat: [386, 214] }] } } };
})();
FIGS.heart = { w: 330, h: 320, layout: "lr", parts: [
  { name: "heart wall", alias: ["heart", "myocardium"], fill: "#fbe9e6", stroke: "#c4524a", sw: 2, d: [FG.blob([[120, 90], [95, 120], [85, 170], [100, 225], [140, 275], [185, 302], [225, 272], [262, 222], [275, 165], [262, 115], [235, 92], [200, 95], [175, 110], [150, 92]])], at: [250, 240] },
  { name: "superior vena cava", alias: ["vena cava", "vein"], fill: "#d4e3f7", stroke: "#2b6cb0", d: [FG.poly([[100, 36], [120, 36], [122, 115], [104, 118]])], at: [110, 50] },
  { name: "inferior vena cava", alias: ["vena cava"], fill: "#d4e3f7", stroke: "#2b6cb0", d: [FG.poly([[110, 262], [128, 260], [126, 316], [108, 316]])], at: [117, 300] },
  { name: "right atrium", alias: ["atrium", "atria"], fill: "#d4e3f7", stroke: "#2b6cb0", d: [FG.blob([[106, 116], [150, 112], [158, 158], [112, 166], [97, 140]])], at: [126, 140] },
  { name: "right ventricle", alias: ["ventricle", "ventricles"], fill: "#c3d7f2", stroke: "#2b6cb0", d: [FG.blob([[112, 176], [160, 171], [176, 220], [182, 284], [150, 264], [116, 226]])], at: [146, 222] },
  { name: "left atrium", alias: ["atrium", "atria"], fill: "#f8d0c8", stroke: "#c53030", d: [FG.blob([[206, 110], [254, 116], [262, 150], [218, 164], [200, 144]])], at: [230, 138] },
  { name: "left ventricle", alias: ["ventricle", "ventricles"], fill: "#f4b8ad", stroke: "#c53030", d: [FG.blob([[196, 172], [260, 166], [266, 214], [234, 264], [194, 290], [190, 230]])], at: [226, 218] },
  { name: "septum", stroke: "#8a3b34", sw: 2.4, d: [FG.crv([[182, 112], [184, 170], [188, 240], [190, 290]])], at: [186, 200] },
  { name: "tricuspid valve", alias: ["valves", "valve"], stroke: "#1d2433", sw: 2.2, d: ["M114,170 L130,177 M140,176 L156,169"], at: [135, 173] },
  { name: "mitral valve", alias: ["valves", "valve", "bicuspid valve"], stroke: "#1d2433", sw: 2.2, d: ["M202,170 L218,177 M232,176 L252,168"], at: [227, 173] },
  { name: "pulmonary artery", alias: ["pulmonary trunk"], fill: "#c3d7f2", stroke: "#2b6cb0", d: [FG.blob([[150, 168], [146, 100], [148, 70], [120, 56], [80, 64], [82, 78], [118, 74], [134, 84], [166, 104], [168, 168]])], at: [96, 66] },
  { name: "aorta", fill: "#f4b8ad", stroke: "#c53030", d: [FG.blob([[192, 150], [188, 80], [200, 40], [240, 22], [280, 36], [296, 76], [282, 82], [272, 52], [240, 38], [212, 52], [206, 86], [210, 150]]), "M220,30 L214,12 M240,25 L240,6 M262,30 L268,12"], at: [240, 28] },
  { name: "pulmonary veins", alias: ["pulmonary vein"], fill: "#f4b8ad", stroke: "#c53030", d: [FG.poly([[256, 124], [300, 116], [302, 128], [258, 138]]), FG.poly([[258, 146], [302, 148], [300, 160], [256, 158]])], at: [292, 138] },
], arrows: [
  { from: [111, 48], to: [116, 118], color: "#2b6cb0", name: "blood flow" }, { from: [128, 150], to: [138, 206], color: "#2b6cb0" }, { from: [160, 226], to: [156, 120], color: "#2b6cb0" },
  { from: [314, 140], to: [262, 136], color: "#c53030" }, { from: [228, 148], to: [226, 206], color: "#c53030" }, { from: [210, 232], to: [201, 110], color: "#c53030" }],
  labels: ["right atrium", "right ventricle", "superior vena cava", "pulmonary artery", "left atrium", "left ventricle", "aorta", "pulmonary veins"] };
FIGS.plant_cell = { w: 400, h: 280, layout: "lr", parts: [
  { name: "cell wall", alias: ["wall"], fill: "#eaf5df", stroke: "#2f855a", sw: 3, d: [FG.rr(14, 14, 372, 252, 22)], at: [15, 120] },
  { name: "cell membrane", alias: ["membrane", "plasma membrane"], stroke: "#5a9e4b", sw: 1.2, d: [FG.rr(26, 26, 348, 228, 16)], at: [27, 236] },
  { name: "vacuole", alias: ["central vacuole"], fill: "#dcebfa", stroke: "#3b78b5", d: [FG.blob([[186, 62], [300, 54], [348, 96], [342, 170], [300, 212], [210, 214], [178, 170], [172, 104]])], at: [262, 134] },
  { name: "nucleus", fill: "#e6dcf8", stroke: "#6b46c1", d: [FG.ell(92, 96, 40, 34)], at: [74, 90] },
  { name: "nucleolus", fill: "#9f7aea", stroke: "#6b46c1", d: [FG.ell(100, 102, 12, 10)], at: [100, 102] },
  { name: "endoplasmic reticulum", alias: ["er", "rough er"], stroke: "#8a5a9e", sw: 1.6, d: [FG.crv([[138, 64], [148, 80], [140, 96], [150, 112], [142, 130]]), FG.crv([[150, 58], [160, 76], [152, 94], [162, 112], [154, 130]])], at: [150, 96] },
  { name: "ribosomes", alias: ["ribosome"], fill: "#3b3f4a", stroke: "#3b3f4a", sw: 1, d: [[132, 72], [158, 104], [134, 118], [164, 86], [146, 138], [168, 124]].map(([x, y]) => FG.ell(x, y, 2.4)), at: [134, 118] },
  { name: "golgi apparatus", alias: ["golgi", "golgi body"], stroke: "#b7791f", sw: 2.4, d: [FG.crv([[40, 150], [56, 140], [72, 150]]), FG.crv([[42, 160], [56, 151], [70, 160]]), FG.crv([[44, 170], [56, 162], [68, 170]])], at: [56, 156] },
  { name: "mitochondrion", alias: ["mitochondria"], fill: "#fde2d8", stroke: "#e4572e", d: [FG.ell(116, 176, 22, 11), "M98,176 L104,170 L110,182 L116,170 L122,182 L128,170 L134,176"], at: [116, 176] },
  { name: "chloroplast", alias: ["chloroplasts"], fill: "#bfe3a8", stroke: "#2f855a", d: [FG.ell(338, 232, 22, 12), "M330,226 L330,238 M338,226 L338,238 M346,226 L346,238"], at: [338, 232] },
  { name: "chloroplasts", hidden: true, fill: "#bfe3a8", stroke: "#2f855a", d: [[70, 216], [150, 230], [262, 238]].flatMap(([x, y]) => [FG.ell(x, y, 22, 12), `M${x - 8},${y - 6} L${x - 8},${y + 6} M${x},${y - 6} L${x},${y + 6} M${x + 8},${y - 6} L${x + 8},${y + 6}`]) },
  { name: "cytoplasm", box: [30, 30, 340, 220], at: [206, 240] },
], labels: ["cell wall", "cell membrane", "nucleus", "golgi apparatus", "mitochondrion", "vacuole", "chloroplast", "cytoplasm"] };
FIGS.neuron = { w: 460, h: 200, layout: "tb", parts: [
  { name: "dendrites", alias: ["dendrite"], stroke: "#6b46c1", sw: 2, d: [[[62, 86], [40, 62], [22, 50]], [[40, 62], [34, 40]], [[60, 112], [36, 132], [16, 140]], [[36, 132], [30, 156]], [[78, 70], [74, 40], [60, 22]], [[74, 40], [90, 24]], [[78, 130], [72, 160], [56, 178]], [[72, 160], [88, 180]]].map(FG.crv), at: [30, 52] },
  { name: "cell body", alias: ["soma"], fill: "#e6dcf8", stroke: "#6b46c1", sw: 2, d: [FG.blob([[66, 72], [96, 70], [114, 90], [112, 112], [94, 130], [66, 128], [54, 104], [56, 84]])], at: [70, 120] },
  { name: "nucleus", fill: "#9f7aea", stroke: "#6b46c1", d: [FG.ell(82, 100, 13, 12)], at: [82, 100] },
  { name: "axon hillock", alias: ["hillock"], fill: "#e6dcf8", stroke: "#6b46c1", d: [FG.poly([[112, 92], [126, 97], [126, 103], [112, 108]])], at: [119, 100] },
  { name: "axon", stroke: "#6b46c1", sw: 2.4, d: ["M126,100 L400,100"], at: [383, 100] },
  { name: "myelin sheath", alias: ["myelin", "schwann cells"], fill: "#f8eccb", stroke: "#b7791f", d: [136, 196, 256, 316].map((x) => FG.rr(x, 91, 50, 18, 9)), at: [221, 92] },
  { name: "node of Ranvier", alias: ["nodes of ranvier", "node"], box: [187, 90, 8, 20], at: [191, 108] },
  { name: "axon terminals", alias: ["terminals", "synapse", "synaptic terminals"], fill: "#e6dcf8", stroke: "#6b46c1", sw: 2, d: [FG.crv([[400, 100], [420, 80], [436, 66]]), FG.crv([[400, 100], [426, 100], [444, 104]]), FG.crv([[400, 100], [418, 122], [432, 138]]), FG.ell(439, 63, 6), FG.ell(448, 105, 6), FG.ell(435, 142, 6)], at: [440, 104] },
], arrows: [{ from: [150, 140], to: [330, 140], color: "#e4572e", name: "nerve impulse", alias: ["impulse", "signal", "action potential"], label: "impulse", lat: [240, 158] }],
  labels: ["dendrites", "cell body", "nucleus", "axon hillock", "myelin sheath", "node of Ranvier", "axon", "axon terminals"] };
const FIG_ALIAS = { lungs: "respiratory_system", lung: "respiratory_system", respiratory: "respiratory_system", respiratory_system: "respiratory_system", breathing: "respiratory_system", human_heart: "heart", heart: "heart", cardiac: "heart", plant_cell: "plant_cell", neuron: "neuron", nerve_cell: "neuron", neurone: "neuron" };
const figKey = (n) => String(n || "").toLowerCase().replace(/^the\s+/, "").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
function seedFor(name) { const k = figKey(name); return FIGS[k] ? k : FIG_ALIAS[k] || FIG_ALIAS[k.replace(/_system$/, "")] || null; }

/* ---------- dynamic figures: model composes, the solver lays out ---------- */
let figureComposer = null; // set by the app: async (name, opts) => raw JSON from the model
const FIG_SHAPES = ["blob", "ellipse", "circle", "lobe", "tube", "branch", "rect", "rounded", "triangle", "spiral", "wave", "arrow", "dots", "cluster", "line"];
const figCache = { get: (n) => store.get("fig." + figKey(n), null), set: (n, v) => store.set("fig." + figKey(n), v), del: (n) => { try { localStorage.removeItem("chalk.fig." + figKey(n)); } catch {} } };
// Validate / repair the model's figure JSON
function normFigureSpec(raw, name) {
  let parts = Array.isArray(raw) ? raw : raw?.parts ?? raw?.figure?.parts ?? raw?.shapes ?? [];
  if (!Array.isArray(parts)) parts = [];
  const seen = new Set(); const out = [];
  for (let p of parts.slice(0, 20)) {
    if (!p || typeof p !== "object") continue;
    let shape = String(p.shape ?? p.type ?? p.kind ?? "blob").toLowerCase().replace(/[^a-z]/g, "");
    if (shape === "oval") shape = "ellipse"; if (shape === "square" || shape === "box") shape = "rect"; if (shape === "dot") shape = "dots"; if (shape === "line" && p.width) shape = "tube";
    if (!FIG_SHAPES.includes(shape)) shape = "blob";
    let nm = String(p.name ?? p.label ?? p.id ?? shape).trim().slice(0, 40) || shape, base = nm, k = 2;
    while (seen.has(nm.toLowerCase())) nm = `${base} ${k++}`;
    seen.add(nm.toLowerCase());
    out.push({ ...p, shape, name: nm });
  }
  return { name: String(raw?.name || name), parts: out };
}
const gridPt = (v) => { if (Array.isArray(v) && v.length >= 2 && isFinite(+v[0]) && isFinite(+v[1])) return [clamp(+v[0], 0, 12) * 50, clamp(+v[1], 0, 8) * 40]; if (typeof v === "string") { const m = v.split(/[\s,]+/).map(Number); if (m.length >= 2 && m.every(isFinite)) return gridPt(m); } return null; };
// Turn a composed spec (grid + relations) into local-canvas paths (canvas 600 x 320, one grid cell = 50 x 40)
function solveFigure(spec) {
  const R = seeded(spec.name), placed = new Map(), parts = [], inside = new Map();
  const ref = (n) => (n == null ? null : placed.get(String(n).toLowerCase()) || [...placed.values()].find((q) => q.name.toLowerCase().includes(String(n).toLowerCase())) || null);
  const ptOf = (v, toward) => { const g = gridPt(v); if (g) return g; const q = ref(v); if (!q) return null;
    if (!toward) return [q.cx, q.cy];
    const dx = toward[0] - q.cx, dy = toward[1] - q.cy, t = 1 / Math.sqrt((dx * dx) / ((q.w / 2) ** 2 || 1) + (dy * dy) / ((q.h / 2) ** 2 || 1) || 1);
    return [q.cx + dx * Math.min(1, t) * 0.92, q.cy + dy * Math.min(1, t) * 0.92]; };
  spec.parts.forEach((p, i) => {
    const sc = clamp(+p.scale || 1, 0.2, 4);
    const sz = Array.isArray(p.size) ? p.size : typeof p.size === "number" ? [p.size, p.size] : null;
    let w = (sz ? +sz[0] || 2 : { dots: 2, cluster: 1.2, wave: 4, spiral: 2, branch: 3, lobe: 2.4 }[p.shape] || 2) * 50 * sc;
    let h = (sz ? +sz[1] || +sz[0] || 2 : { dots: 1.5, cluster: 1, wave: 0.8, spiral: 2, branch: 3, lobe: 4 }[p.shape] || 2) * 40 * sc;
    let cx = 300, cy = 160, side = String(p.side || "").toLowerCase();
    const rel = (k) => p[k] ?? p[k.replace("_", "")] ?? p[k.replace("_of", "")];
    const g = gridPt(p.at ?? p.position ?? p.center);
    let q;
    if (p.mirror_of && (q = ref(p.mirror_of))) { cx = 600 - q.cx; cy = q.cy; w = q.w; h = q.h; side = q.side === "left" ? "right" : q.side === "right" ? "left" : side; }
    else if (g) [cx, cy] = g;
    else if ((q = ref(rel("inside")))) { const k = inside.get(q.name) || 0; inside.set(q.name, k + 1); w = Math.min(w, q.w * 0.6); h = Math.min(h, q.h * 0.6); const a = k * 2.4, rr = k ? 0.28 : 0; cx = q.cx + Math.cos(a) * q.w * rr; cy = q.cy + Math.sin(a) * q.h * rr; }
    else if ((q = ref(rel("above")))) { cx = q.cx; cy = q.y - h / 2 - 6; }
    else if ((q = ref(rel("below")))) { cx = q.cx; cy = q.y + q.h + h / 2 + 6; }
    else if ((q = ref(rel("left_of")))) { cx = q.x - w / 2 - 8; cy = q.cy; }
    else if ((q = ref(rel("right_of")))) { cx = q.x + q.w + w / 2 + 8; cy = q.cy; }
    else if (p.attached_to) { const at = Array.isArray(p.attached_to) ? p.attached_to : [p.attached_to, p.side || "bottom"]; q = ref(at[0]); const sd = String(at[1] || "bottom").toLowerCase();
      if (q) { if (sd === "top") { cx = q.cx; cy = q.y - h / 2 + 4; } else if (sd === "left") { cx = q.x - w / 2 + 4; cy = q.cy; } else if (sd === "right") { cx = q.x + q.w + w / 2 - 4; cy = q.cy; } else { cx = q.cx; cy = q.y + q.h + h / 2 - 4; } } }
    const x = cx - w / 2, y = cy - h / 2; let d = [], closed = true, at = null, bx = null;
    const jit = (a) => 1 + (R() - 0.5) * a;
    switch (p.shape) {
      case "ellipse": case "circle": d = [FG.ell(cx, cy, w / 2, p.shape === "circle" ? Math.min(w, h) / 2 : h / 2)]; break;
      case "rect": d = [FG.rr(x, y, w, h, 3)]; break;
      case "rounded": d = [FG.rr(x, y, w, h, Math.min(w, h) * 0.3)]; break;
      case "triangle": d = [FG.poly([[cx, y], [x + w, y + h], [x, y + h]])]; at = [x + w * 0.3, y + h * 0.8]; break;
      case "lobe": { const s = side === "right" ? -1 : 1; // flat side faces the middle (like a lung)
        const pts = [[cx + s * w * 0.42, y + h * 0.05], [cx + s * w * 0.1, y], [cx - s * w * 0.32, y + h * 0.22], [cx - s * w * 0.5, y + h * 0.62], [cx - s * w * 0.42, y + h * 0.97], [cx, y + h], [cx + s * w * 0.4, y + h * 0.9], [cx + s * w * 0.44, y + h * 0.5]];
        d = [FG.blob(pts)]; break; }
      case "tube": { const a = ptOf(p.from, null) || [cx, y], b = ptOf(p.to, a) || [cx, y + h]; const a2 = gridPt(p.from) ? a : ptOf(p.from, b) || a;
        const wd = clamp((+p.width || 0.3) * 40, 3, 60), L = Math.hypot(b[0] - a2[0], b[1] - a2[1]) || 1, nx = (-(b[1] - a2[1]) / L) * wd / 2, ny = ((b[0] - a2[0]) / L) * wd / 2;
        d = [FG.poly([[a2[0] + nx, a2[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a2[0] - nx, a2[1] - ny]])];
        bx = [Math.min(a2[0], b[0]) - Math.abs(nx), Math.min(a2[1], b[1]) - Math.abs(ny), Math.abs(b[0] - a2[0]) + 2 * Math.abs(nx), Math.abs(b[1] - a2[1]) + 2 * Math.abs(ny)]; at = [(a2[0] + b[0]) / 2, (a2[1] + b[1]) / 2]; break; }
      case "line": case "arrow": { const a = ptOf(p.from, null) || [x, cy], b = ptOf(p.to, a) || [x + w, cy]; closed = false;
        d = [FG.crv([a, [(a[0] + b[0]) / 2 + (R() - 0.5) * 6, (a[1] + b[1]) / 2 + (R() - 0.5) * 6], b])];
        if (p.shape === "arrow") { const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), hd = 11; d.push(FG.poly([[b[0] - hd * Math.cos(ang - 0.45), b[1] - hd * Math.sin(ang - 0.45)], b, [b[0] - hd * Math.cos(ang + 0.45), b[1] - hd * Math.sin(ang + 0.45)]], false)); }
        bx = [Math.min(a[0], b[0]) - 6, Math.min(a[1], b[1]) - 6, Math.abs(b[0] - a[0]) + 12, Math.abs(b[1] - a[1]) + 12]; at = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; break; }
      case "branch": { closed = false; const root = ptOf(p.from, null) || [cx, y]; const dir = String(p.direction || "down");
        const base = dir === "up" ? -Math.PI / 2 : dir === "left" ? Math.PI : dir === "right" ? 0 : Math.PI / 2;
        const cnt = clamp(Math.round(+p.count || 2), 2, 4), depth = clamp(Math.round(+p.depth || 2), 1, 4), len0 = Math.max(w, h) / (depth + 0.6);
        const grow = (pt, ang, len, lv) => { if (lv > depth) return; for (let k = 0; k < cnt; k++) { const a = ang + (k - (cnt - 1) / 2) * (0.9 / lv) + (R() - 0.5) * 0.2, e = [pt[0] + Math.cos(a) * len, pt[1] + Math.sin(a) * len]; d.push(FG.crv([pt, [(pt[0] + e[0]) / 2 + (R() - 0.5) * 4, (pt[1] + e[1]) / 2], e])); grow(e, a, len * 0.62, lv + 1); } };
        grow(root, base, len0, 1); at = [root[0] + Math.cos(base) * len0 * 0.6, root[1] + Math.sin(base) * len0 * 0.6]; break; }
      case "spiral": { closed = false; const pts = []; for (let k = 0; k <= 40; k++) { const t = k / 40, a = t * Math.PI * 5; pts.push([cx + Math.cos(a) * w / 2 * t, cy + Math.sin(a) * h / 2 * t]); } d = [FG.crv(pts)]; break; }
      case "wave": { closed = false; const pts = [], n = clamp(Math.round(+p.count || 3), 1, 8); for (let k = 0; k <= n * 6; k++) { const t = k / (n * 6); pts.push([x + w * t, cy + Math.sin(t * n * 2 * Math.PI) * h / 2]); } d = [FG.crv(pts)]; break; }
      case "dots": case "cluster": { const n = clamp(Math.round(+p.count || 6), 1, 24), r = p.shape === "cluster" ? clamp(Math.min(w, h) / 5, 3, 9) : clamp(Math.min(w, h) / 9, 2.5, 6);
        for (let k = 0; k < n; k++) { const a = k * 2.399, rr = Math.sqrt((k + 0.5) / n); d.push(FG.ell(cx + Math.cos(a) * rr * (w / 2 - r), cy + Math.sin(a) * rr * (h / 2 - r), r)); } break; }
      default: { const pts = []; for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2; pts.push([cx + Math.cos(a) * w / 2 * jit(0.22), cy + Math.sin(a) * h / 2 * jit(0.22)]); } d = [FG.blob(pts)]; }
    }
    const [fill, stroke] = tone(p.color ?? p.colour, i);
    const fl = p.fill === false || !closed ? "none" : p.shape === "dots" ? stroke : fill;
    const box = bx || [x, y, w, h];
    const node = { name: p.name, x: box[0], y: box[1], w: box[2], h: box[3], cx: box[0] + box[2] / 2, cy: box[1] + box[3] / 2, side };
    placed.set(p.name.toLowerCase(), node);
    parts.push({ name: p.name, alias: [].concat(p.alias || []).map(String), d, fill: fl, stroke, sw: p.shape === "branch" || p.shape === "line" ? 1.8 : p.shape === "arrow" ? 2 : 1.9, at: at || [node.cx, node.cy], label: p.label === false ? false : typeof p.label === "string" ? p.label : true });
  });
  // fit the canvas to the content
  const all = [...placed.values()]; const x0 = Math.min(...all.map((q) => q.x)) - 10, y0 = Math.min(...all.map((q) => q.y)) - 10, x1 = Math.max(...all.map((q) => q.x + q.w)) + 10, y1 = Math.max(...all.map((q) => q.y + q.h)) + 10;
  const shift = (d) => tfPath(d, 1, -x0, -y0);
  for (const p of parts) { p.d = p.d.map(shift); p.at = [p.at[0] - x0, p.at[1] - y0]; }
  return { w: x1 - x0, h: y1 - y0, layout: (x1 - x0) / (y1 - y0) > 2.1 ? "tb" : "lr", parts, labels: parts.filter((p) => p.label !== false).map((p) => p.name).slice(0, 9), composed: true };
}
function tfPath(d, s, ox, oy) {
  let i = 0;
  return String(d).replace(/-?\d*\.?\d+(?:e-?\d+)?/gi, (n) => { const v = +n; const o = i++ % 2 === 0 ? v * s + ox : v * s + oy; return o.toFixed(1); });
}

/* ---------- drawing ---------- */
async function drawFigure(it, ms) {
  let name = it.name ?? it.figure ?? it.id ?? it.of ?? it.subject ?? it.label ?? it.title ?? "";
  const pf = page.figure;
  if (!name && pf) name = pf.name;
  const insetQ = it.inset ?? it.zoom ?? it.closeup ?? null;
  if (insetQ && pf && (figKey(name) === figKey(pf.name) || seedFor(name) === pf.key)) return drawInset(pf, insetQ, ms);
  let fig, key = seedFor(name), src = "seed";
  if (key) fig = FIGS[key];
  else {
    const cached = !it.fresh && figCache.get(name);
    let spec = cached;
    src = cached ? "cache" : "model";
    if (!spec && figureComposer) {
      setFigureBusy(true);
      try { spec = normFigureSpec(await figureComposer(String(name), { retry: !!it.fresh }), name); } catch (e) { if (e && e.name === "Abort") throw e; console.warn("figure compose failed", e); spec = null; }
      finally { setFigureBusy(false); }
      if (spec && spec.parts.length >= 2) figCache.set(name, spec); else spec = null;
    }
    if (!spec && Array.isArray(it.parts) && it.parts.some((p) => p && typeof p === "object")) spec = normFigureSpec(it, name);
    if (!spec) return Array.isArray(it.shapes) ? drawSketch(it, ms) : drawPoint({ text: String(it.caption || name || "figure") }, ms);
    fig = solveFigure(spec); key = figKey(name);
  }
  const box = await placeDiagram(NARROW ? 420 : 350);
  const tb = fig.layout === "tb", G = NARROW ? 150 : 124;
  const s = tb ? Math.min(box.w / fig.w, (box.h - 70) / fig.h) : Math.min((box.w - 2 * G) / fig.w, box.h / fig.h);
  const fw = fig.w * s, fh = fig.h * s, ox = box.x + (box.w - fw) / 2, oy = box.y + (box.h - fh) / 2;
  const P = ([x, y]) => [ox + x * s, oy + y * s];
  const F = { name: String(name), key, fig, s, ox, oy, fw, fh, box, P, insets: new Set(), parts: new Map(), src };
  page.figure = F;
  const vis = fig.parts.filter((p) => p.d && p.d.length);
  const per = clamp((ms * 0.6) / Math.max(1, vis.length), 140, 360);
  for (const part of fig.parts) await drawFigPart(F, part, per);
  for (const a of fig.arrows || []) await drawFigArrow(F, a);
  const anchors = [...F.parts.values()].map((t) => ({ name: t.name, x: t.ax, y: t.ay, r: 3, alias: t.alias }));
  setDiagram("figure", box, anchors, { figure: F });
  addTarget(String(name), ox, oy, fw, fh, { kind: "diagram", alias: ["figure", "diagram", "whole thing"] });
  // part labels with leader lines (which ones: the step's "parts", else the figure's usual set)
  const want = (Array.isArray(it.parts) && it.parts.length && it.parts.every((x) => typeof x === "string") ? it.parts : fig.labels || []).map(String);
  const lab = []; const used = new Set();
  for (const w of want) { const t = findFigPart(F, w); if (t && !used.has(t)) { used.add(t); lab.push({ t, text: typeof t.label === "string" ? t.label : t.name }); } }
  await layoutFigLabels(F, lab.slice(0, tb ? 8 : 10), ms);
  if (insetQ || fig.autoInset) await drawInset(F, insetQ || Object.keys(fig.insets || {})[0], ms);
}
function findFigPart(F, q) {
  const n = normName(q); if (!n) return null;
  const all = [...F.parts.values()];
  return F.parts.get(n) || all.find((t) => t.alias.includes(n)) || all.find((t) => normName(t.name).replace(/s$/, "") === n.replace(/s$/, "")) || all.find((t) => toks(t.name).some((w) => toks(n).includes(w))) || null;
}
async function drawFigPart(F, part, per, extra = {}) {
  const { P, s } = F;
  let bb = null;
  if (part.d && part.d.length) {
    const g = el("g", { class: "fig-part", "data-part": part.name });
    for (const d of part.d) g.appendChild(rc.path(tfPath(d, s, F.ox + (extra.dx || 0), F.oy + (extra.dy || 0)), { stroke: part.stroke || C.ink, strokeWidth: part.sw || 1.7, roughness: 0.55, bowing: 0.3, fill: part.fill && part.fill !== "none" ? part.fill : undefined, fillStyle: "solid", disableMultiStroke: part.d.length > 4 }));
    await animateStrokes(g, part.d.length > 4 ? per * 1.3 : per);
    try { const b = g.getBBox(); bb = [b.x, b.y, b.width, b.height]; } catch {}
  }
  if (part.box) { const [a, b] = P([part.box[0], part.box[1]]); bb = [a, b, part.box[2] * s, part.box[3] * s]; }
  if (!bb || part.hidden) return null;
  const [ax, ay] = part.at ? P(part.at) : [bb[0] + bb[2] / 2, bb[1] + bb[3] / 2];
  const t = { name: part.name, alias: (part.alias || []).map((a) => String(a).toLowerCase()), ax, ay, bb, label: part.label };
  F.parts.set(normName(part.name), t);
  addTarget(part.name, bb[0], bb[1], bb[2], bb[3], { kind: "figpart", auto: true, alias: t.alias });
  const tg = page.targets.at(-1); tg.ax = ax; tg.ay = ay;
  return t;
}
async function drawFigArrow(F, a) {
  const [x1, y1] = F.P(a.from), [x2, y2] = F.P(a.to);
  await animateStrokes(arrowNode(x1, y1, x2, y2, { color: a.color || C.orange, width: 2, head: 9, bend: (a.bend || 0) * F.s }), 260);
  if (a.label) { const [lx, ly] = F.P(a.lat || [(a.from[0] + a.to[0]) / 2, (a.from[1] + a.to[1]) / 2 - 8]); smallText(a.label, lx, ly + 5, 16, a.color || C.ink); }
  if (a.name) { addTarget(a.name, Math.min(x1, x2) - 8, Math.min(y1, y2) - 8, Math.abs(x2 - x1) + 16, Math.abs(y2 - y1) + 16, { kind: "figpart", alias: (a.alias || []).map(String) }); const t = page.targets.at(-1); t.ax = (x1 + x2) / 2; t.ay = (y1 + y2) / 2; }
}
// Labels in the side gutters (or above/below for wide figures), sorted by height and pushed apart so they never overlap
async function layoutFigLabels(F, lab, ms) {
  if (!lab.length) return;
  const { box, ox, oy, fw, fh } = F, tb = F.fig.layout === "tb", size = NARROW ? 23 : 19, gap = size + 5;
  const mid = ox + fw / 2;
  const items = lab.map(({ t, text }) => ({ t, text, ax: t.ax, ay: t.ay }));
  const rows = [];
  if (!tb) {
    let L = items.filter((i) => i.ax < mid), Rr = items.filter((i) => i.ax >= mid);
    const bal = (a, b) => { while (a.length > b.length + 2) { a.sort((p, q) => Math.abs(q.ax - mid) - Math.abs(p.ax - mid)); b.push(a.pop()); } };
    bal(L, Rr); bal(Rr, L);
    for (const [side, list] of [["L", L], ["R", Rr]]) {
      list.sort((p, q) => p.ay - q.ay);
      const top = box.y + size, bot = box.y + box.h - 4;
      list.forEach((it, k) => { it.y = Math.max(clamp(it.ay + size * 0.35, top, bot), k ? list[k - 1].y + gap : top); });
      for (let k = list.length - 1; k >= 0; k--) list[k].y = Math.min(list[k].y, k === list.length - 1 ? bot : list[k + 1].y - gap);
      const maxW = (side === "L" ? ox - box.x : box.x + box.w - (ox + fw)) - 14;
      for (const it of list) { it.f = fit(it.text, Math.max(60, maxW), size, 13); it.side = side; it.x = side === "L" ? ox - 10 : ox + fw + 10; rows.push(it); }
    }
  } else {
    items.sort((p, q) => p.ax - q.ax);
    items.forEach((it, k) => (it.side = k % 2 ? "B" : "T"));
    for (const side of ["T", "B"]) {
      const list = items.filter((i) => i.side === side);
      let end = box.x - 6;
      for (const it of list) { it.f = fit(it.text, 170, size, 13); it.w = measure(it.f.text, it.f.size); it.cx = Math.max(it.ax, end + 12 + it.w / 2); end = it.cx + it.w / 2; }
      const over = end - (box.x + box.w); if (over > 0) for (let k = list.length - 1; k >= 0; k--) { list[k].cx -= over; if (k && list[k - 1].cx + list[k - 1].w / 2 + 12 > list[k].cx - list[k].w / 2) list[k - 1].cx = list[k].cx - list[k].w / 2 - 12 - list[k - 1].w / 2; }
      for (const it of list) { it.x = it.cx; it.y = side === "T" ? oy - 14 : oy + fh + size + 8; rows.push(it); }
    }
  }
  const tms = clamp(ms * 0.07, 160, 300);
  for (const it of rows) {
    const anchor = it.side === "L" ? "end" : it.side === "R" ? "start" : "middle";
    const w = writeText(it.f.text, it.x, it.y, it.f.size, C.ink, tms, anchor); await w.done;
    const tw = textW(w.node);
    addObs(anchor === "end" ? it.x - tw : anchor === "middle" ? it.x - tw / 2 : it.x, it.y - it.f.size * 0.8, tw, it.f.size);
    const sx = it.side === "L" ? it.x + 4 : it.side === "R" ? it.x - 4 : it.x, sy = it.side === "T" ? it.y + 4 : it.side === "B" ? it.y - it.f.size * 0.85 : it.y - it.f.size * 0.32;
    const g = el("g", { class: "leader" });
    g.appendChild(rc.line(sx, sy, it.ax, it.ay, { stroke: "#5b6474", strokeWidth: 1.1, roughness: 0.4, disableMultiStroke: true }));
    el("circle", { cx: it.ax, cy: it.ay, r: 2.6, fill: "#1d2433" }, g);
    await animateStrokes(g, 150);
  }
}
async function drawInset(F, q, ms) {
  const ins = F.fig.insets || {}; const n = normName(q);
  const key = Object.keys(ins).find((k) => normName(k) === n || (ins[k].alias || []).includes(n)) || Object.keys(ins).find((k) => toks(k).some((w) => toks(n).includes(w))) || (Object.keys(ins).length === 1 ? Object.keys(ins)[0] : null);
  if (!key) { await drawMark({ target: q }); return; } // no close-up: circle the part instead
  if (F.insets.has(key)) return; F.insets.add(key);
  const I = ins[key], [cx, cy] = F.P(I.at), r = I.r * F.s, [fx, fy] = F.P(I.from);
  const dx = fx - cx, dy = fy - cy, L = Math.hypot(dx, dy) || 1;
  const con = el("g", { class: "inset-link" }); con.appendChild(rc.line(fx, fy, cx + (dx / L) * r, cy + (dy / L) * r, { stroke: C.grey, strokeWidth: 1.4, roughness: 0.5, strokeLineDash: [5, 5] }));
  await animateStrokes(con, 260);
  await drawRough("circle", [cx, cy, 2 * r], { stroke: C.grey, strokeWidth: 1.8, fill: C.paper, fillStyle: "solid", roughness: 0.6 }, 420);
  for (const part of I.parts) await drawFigPart(F, part, 320);
  for (const a of I.arrows || []) await drawFigArrow(F, a);
  smallText(key + " close-up", cx, cy - r - 8, 16, C.grey);
  addTarget(key + " close-up", cx - r, cy - r, 2 * r, 2 * r, { kind: "figpart", alias: ["close-up", "inset", "zoom"] });
}
let setFigureBusy = () => {};
