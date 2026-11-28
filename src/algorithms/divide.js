import { rg } from "./utils.js";

export function* hanoi({ n }) {
  const P = [Array.from({ length: n }, (_, i) => n - i), [], []];
  const G = (m) => ({
    kind: "grid", g: Array.from({ length: n }, (_, r) => P.map((p) => (p[n - 1 - r] ? "▬".repeat(p[n - 1 - r]) : ""))),
    cols: ["Peg A", "Peg B", "Peg C"], hl: [], m, c: 1,
  });
  yield { ...G(`Move ${n} discs from A to C (${2 ** n - 1} moves)`), c: 0 };
  function* mv(k, a, b, c) {
    if (!k) return;
    yield* mv(k - 1, a, c, b);
    P[b].push(P[a].pop()); yield G(`Move disc ${k}: ${"ABC"[a]} → ${"ABC"[b]}`);
    yield* mv(k - 1, c, b, a);
  }
  yield* mv(n, 0, 2, 1);
}

export function* maxSub({ a }) {
  const G = (hl, m, c) => ({ kind: "grid", g: [a], rows: ["A"], cols: a.map((_, i) => i), hl, m, c });
  yield G([], "Divide into halves, solve each, then combine across the middle");
  function* f(l, r) {
    if (l === r) return [a[l], l, l];
    const m = (l + r) >> 1, L = yield* f(l, m), R = yield* f(m + 1, r);
    let s = 0, bl = -Infinity, li = m, br = -Infinity, ri = m + 1;
    for (let i = m; i >= l; i--) { s += a[i]; if (s > bl) { bl = s; li = i; } }
    s = 0;
    for (let i = m + 1; i <= r; i++) { s += a[i]; if (s > br) { br = s; ri = i; } }
    const best = [L, R, [bl + br, li, ri]].reduce((x, y) => (y[0] > x[0] ? y : x));
    yield G([...rg(l, r, "b"), ...rg(best[1], best[2], "g")], `[${l}..${r}] best = ${best[0]}`, 1);
    return best;
  }
  const b = yield* f(0, a.length - 1);
  yield G(rg(b[1], b[2], "g"), `Maximum subarray sum = ${b[0]}`);
}
