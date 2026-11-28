import { ALGORITHMS } from "../src/algorithms/index.js";
import { record } from "../src/engine/record.js";
import { cross } from "../src/algorithms/geometry.js";
let bad = 0; const fail = (n, w) => { console.log("FAIL", n, w || ""); bad++; };
for (const a of ALGORITHMS) {
  if (a.cat === "sort" || a.cat === "search") {
    for (let r = 0; r < 20; r++) {
      const n = 5 + Math.floor(Math.random() * 60);
      let arr = Array.from({ length: n }, () => 5 + Math.floor(Math.random() * 96));
      if (a.cat === "sort") {
        const exp = [...arr].sort((x, y) => x - y), w = [...arr];
        for (const _ of a.fn(w));
        if (w.join() !== exp.join()) { fail(a.name); break; }
      } else {
        if (a.sorted) arr.sort((x, y) => x - y);
        const x = arr[Math.floor(Math.random() * n)]; let f = -1;
        for (const e of a.fn(arr, x)) if (e.t === "f") f = e.i;
        if (f < 0 || arr[f] !== x) { fail(a.name); break; }
      }
    }
    continue;
  }
  for (let r = 0; r < 10; r++) {
    const inst = a.make(); let n = 0, last, ok = true;
    try { for (const f of a.fn(inst)) { last = f; if (++n > 400000) { ok = false; break; } } } catch (e) { ok = false; console.log(e); }
    if (!ok || !last) { fail(a.name, "did not finish"); break; }
    if (["queens", "sudoku"].includes(a.id) && !/Solved/.test(last.m)) { fail(a.name, last.m); break; }
    if (a.id === "coloring" && !/Valid/.test(last.m)) { fail(a.name, last.m); break; }
    if (["naive", "kmp", "rabin"].includes(a.id) && !/found at/.test(last.m)) { fail(a.name, last.m); break; }
    if (a.cat === "geo") {
      const P = inst.nodes.map((p) => [p.x, p.y]);
      for (const [u, v] of last.lines) {
        const sg = P.map((_, k) => Math.sign(cross(P, u, v, k))).filter(Boolean);
        if (new Set(sg).size > 1) { fail(a.name, "not convex"); break; }
      }
    }
  }
}
for (const a of ALGORITHMS) { const R = record(a, 20); if (R.frames.length < 2) fail(a.name, "record"); }
console.log(bad ? `${bad} failed` : `All ${ALGORITHMS.length} algorithms OK`);
