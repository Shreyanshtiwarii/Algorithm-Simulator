// Events yielded by every algorithm:
//  {t:'c', i, j}  compare   {t:'s', i, j} swap
//  {t:'w', i}     write     {t:'f', i}     found
//  optional lo/hi = active search window
export const sw = (a, i, j) => { [a[i], a[j]] = [a[j], a[i]]; };
export const cmp = (i, j) => ({ t: "c", i, j });
export const swp = (i, j) => ({ t: "s", i, j });
export const wr = (i) => ({ t: "w", i });

// ---- helpers for graph / grid style algorithms ----
// Frame = {kind:'graph'|'grid', m: message, c: 1 if this step is an operation/comparison}
export const INF = Infinity;
export const S = () => {
  const s = { ns: {}, es: {}, lab: {} };
  s.f = (m, c) => ({ kind: "graph", ns: { ...s.ns }, es: { ...s.es }, lab: { ...s.lab }, lines: [], m, c });
  return s;
};
export const act = (s, k) => { if (s.es[k] !== "g") s.es[k] = "a"; };
export const clr = (s, k) => { if (s.es[k] === "a") delete s.es[k]; };
export const dist = (s, d) => d.forEach((x, i) => (s.lab[i] = x === INF ? "∞" : x));
export const adj = (g) => {
  const A = g.nodes.map(() => []);
  g.edges.forEach(([a, b, w], k) => { A[a].push([b, k, w]); if (!g.directed) A[b].push([a, k, w]); });
  return A;
};
export const rg = (s, e, cl, row = 0) => Array.from({ length: e - s + 1 }, (_, k) => [row, s + k, cl]);
export const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const rs = (n, al = "ABCD") => Array.from({ length: n }, () => al[Math.floor(Math.random() * al.length)]).join("");
export const mkGraph = (directed = false) => ({
  directed,
  nodes: [[40, 130], [130, 40], [130, 220], [240, 40], [240, 220], [350, 90], [440, 150]].map(([x, y]) => ({ x, y })),
  edges: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4], [3, 5], [4, 5], [4, 6], [5, 6]].map(([a, b]) => [a, b, ri(1, 9)]),
});
export const mkPoints = () => ({
  directed: false, edges: [],
  nodes: Array.from({ length: 14 }, () => ({ x: ri(30, 450), y: ri(25, 235) })),
});
