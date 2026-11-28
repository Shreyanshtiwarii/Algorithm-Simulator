export function* activity({ a }) {
  const T = 12, st = {};
  const G = (m, c) => ({
    kind: "grid", g: a.map(() => Array(T).fill("")), rows: a.map(([s, e], i) => `A${i + 1} (${s}–${e})`), cols: [...Array(T).keys()], m, c,
    hl: Object.entries(st).flatMap(([i, cl]) => Array.from({ length: a[i][1] - a[i][0] }, (_, k) => [+i, a[i][0] + k, cl])),
  });
  yield G("Sorted by finish time. Pick the earliest-finishing compatible activity");
  let end = -1, cnt = 0;
  for (let i = 0; i < a.length; i++) {
    st[i] = "a"; yield G(`A${i + 1} starts at ${a[i][0]}, last chosen ends at ${end < 0 ? "—" : end}`, 1);
    if (a[i][0] >= end) { st[i] = "g"; end = a[i][1]; cnt++; } else st[i] = "r";
  }
  yield G(`Selected ${cnt} activities`);
}

export function* fracKnap({ it, W }) {
  const items = it.map(([w, v], i) => ({ i, w, v, r: v / w })).sort((a, b) => b.r - a.r), tk = items.map(() => "");
  const G = (hl, m, c) => ({
    kind: "grid", g: items.map((x, r) => [x.w, x.v, x.r.toFixed(2), tk[r]]), rows: items.map((x) => `Item ${x.i + 1}`),
    cols: ["Weight", "Value", "Value/Weight", "Taken"], hl, m, c,
  });
  yield G([], `Sorted by value/weight. Capacity = ${W}`);
  let cap = W, tot = 0;
  for (let r = 0; r < items.length && cap > 0; r++) {
    const x = items[r], f = Math.min(1, cap / x.w);
    yield G([[r, 2, "a"]], `Best ratio left: item ${x.i + 1}`, 1);
    cap -= f * x.w; tot += f * x.v; tk[r] = f === 1 ? "100%" : (f * 100).toFixed(0) + "%";
    yield G([[r, 3, "g"]], `Take ${tk[r]} → total value ${tot.toFixed(1)}`);
  }
  yield G([], `Maximum value = ${tot.toFixed(1)}`);
}

export function* huffman({ f }) {
  let q = Object.entries(f).map(([k, v]) => ({ k, v, s: k }));
  const G = (hl, m, c) => ({ kind: "grid", g: q.map((n) => [n.s, n.v]), rows: q.map((_, i) => i + 1), cols: ["Node", "Freq"], hl, m, c });
  q.sort((a, b) => a.v - b.v); yield G([], "Min-priority queue by frequency");
  while (q.length > 1) {
    yield G([[0, 0, "a"], [0, 1, "a"], [1, 0, "a"], [1, 1, "a"]], `Merge ${q[0].s}(${q[0].v}) + ${q[1].s}(${q[1].v})`, 1);
    const [x, y] = q.splice(0, 2);
    q.push({ k: null, l: x, r: y, v: x.v + y.v, s: x.s + y.s }); q.sort((a, b) => a.v - b.v);
    yield G([], "Inserted the merged node back");
  }
  const codes = {};
  (function w(n, c) { if (n.k) codes[n.k] = c || "0"; else { w(n.l, c + "0"); w(n.r, c + "1"); } })(q[0], "");
  yield G([], "Codes: " + Object.entries(codes).map(([k, c]) => `${k}=${c}`).join("  "));
}
