// Unit test for local answer judging (src/judge.js). Run: node tests/test_judge.js
const J = require("../src/judge.js");
const C = "correct", P = "partially_correct", X = "incorrect", U = null;
const CASES = [
  // option lists: format and order never matter
  [{ expect: "[c,d]" }, "c,d", C], [{ expect: "[c,d]" }, "d, c", C], [{ expect: "[c,d]" }, "C and D", C], [{ expect: "[c,d]" }, "options c and d", C],
  [{ expect: ["c", "d"] }, "[C, D]", C], [{ answer: "[c,d]" }, "(d) & (c)", C], [{ expect: "[c,d]" }, "c", P], [{ expect: "[c,d]" }, "a, b", X], [{ expect: "[c,d]" }, "c, d, e", P],
  // roots / algebra as a set
  [{ expect: ["-1", "3"], all: true }, "x = 3, -1", C], [{ expect: "-1 and 3" }, "x = 3, -1", C], [{ answer: "x = 3 or x = -1" }, "-1 and 3", C], [{ answer: "x = 3 or x = -1" }, "{3,-1}", C],
  [{ expect: ["2", "3"], all: true }, "x = 2", P], [{ expect: ["2", "3"], all: true }, "x = 5 or x = 1", X],
  // numbers with tolerance, units optional unless asked
  [{ expect: ["12"] }, "12 m/s", C], [{ expect: ["12 m/s"] }, "12", C], [{ expect: ["12"] }, "12.0", C], [{ expect: ["12"] }, "twelve", C], [{ expect: ["0.75"] }, "3/4", C], [{ expect: ["18"] }, "v = 18 m/s", C],
  [{ expect: ["9.8"] }, "9.81", C], [{ expect: ["12"] }, "15", X], [{ expect: ["12"], q: "Give the speed with units" }, "12", P],
  // words: spelling slips are fine, a miss means "let the model judge the meaning"
  [{ expect: ["condens"] }, "condensation", C], [{ expect: ["condensation"] }, "it's condensaton", C], [{ expect: ["evaporation"] }, "the water boils away", U],
  [{ expect: ["photosynthesis", "chlorophyll"], all: true }, "photosynthesis happens", P],
];
let fail = 0;
for (const [spec, ans, want] of CASES) {
  const r = J.judge(spec, ans), ok = r.verdict === want; if (!ok) fail++;
  console.log((ok ? "ok   " : "FAIL ") + JSON.stringify(spec) + " <- " + JSON.stringify(ans) + " => " + r.verdict + " (" + r.why + ")" + (ok ? "" : "   want " + want));
}
console.log(fail ? `JUDGE TEST: ${fail} FAILED` : `JUDGE TEST: all ${CASES.length} passed`);
process.exit(fail ? 1 : 0);
