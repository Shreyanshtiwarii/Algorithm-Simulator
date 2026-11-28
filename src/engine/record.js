import { ri } from "../algorithms/utils.js";
export const MAX = 40000; // safety cap on recorded steps

// Runs an algorithm to completion and stores every step (frame) so the UI can
// play, pause, scrub and jump to any moment. frame.e = event type (c/s/w/f/x).
export function record(algo, size) {
  const F = [], k = { cmp: 0, swp: 0, wr: 0 };
  if (algo.cat === "sort" || algo.cat === "search") {
    const arr = Array.from({ length: size }, () => ri(5, 100));
    if (algo.sorted) arr.sort((a, b) => a - b);
    const w = [...arr], tg = arr[ri(0, size - 1)];
    const add = (e, m, x = {}) => F.push({ kind: "bars", arr: [...w], hl: [], e, m, k: { ...k }, ...x });
    add("x", algo.cat === "search" ? `Search ${tg} in the array` : `Unsorted array, n = ${size}`);
    let found = false;
    for (const e of algo.fn(w, tg)) {
      if (e.t === "c") k.cmp++; else if (e.t === "s") k.swp++; else if (e.t === "w") k.wr++;
      const same = e.j === undefined || e.j === e.i;
      const m = e.t === "c" ? `Compare a[${e.i}]=${w[e.i]}${same ? "" : ` with a[${e.j}]=${w[e.j]}`}`
        : e.t === "s" ? `Swap a[${e.i}] ↔ a[${e.j}] (now ${w[e.i]}, ${w[e.j]})`
        : e.t === "w" ? `Write ${w[e.i]} at index ${e.i}` : `Found ${w[e.i]} at index ${e.i}`;
      if (e.t === "f") found = true;
      add(e.t, m, { hl: e.t === "f" ? [] : [e.i, e.j].filter((v) => v !== undefined), found: e.t === "f" ? e.i : undefined, lo: e.lo, hi: e.hi });
      if (F.length > MAX) break;
    }
    if (algo.cat === "sort") add("x", "Sorted ✓", { sorted: true });
    else if (!found) add("x", "Value nahi mili");
    return { frames: F, inst: null };
  }
  const inst = algo.make(); let n = 0;
  for (const f of algo.fn(inst)) { if (f.c) k.cmp++; F.push({ ...f, e: f.c ? "c" : "x", k: { ...k } }); if (++n > MAX) break; }
  return { frames: F, inst };
}
