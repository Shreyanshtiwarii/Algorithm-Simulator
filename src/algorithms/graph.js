import { S, INF, act, clr, dist, adj } from "./utils.js";

export function* bfs(g) {
  const A = adj(g), s = S(), q = [0], seen = new Set(q);
  s.ns[0] = "b"; yield s.f("Queue: [0]");
  while (q.length) {
    const u = q.shift(); s.ns[u] = "a"; yield s.f(`Dequeue ${u}`);
    for (const [v, k] of A[u]) {
      act(s, k); yield s.f(`Look at edge ${u}–${v}`, 1);
      if (seen.has(v)) clr(s, k); else { seen.add(v); q.push(v); s.ns[v] = "b"; s.es[k] = "g"; }
    }
    s.ns[u] = "g"; yield s.f(`Queue: [${q}]`);
  }
  yield s.f("BFS complete");
}

export function* dfs(g) {
  const A = adj(g), s = S(), seen = new Set();
  yield s.f("Start at node 0");
  function* go(u) {
    seen.add(u); s.ns[u] = "a"; yield s.f(`Visit ${u}`);
    for (const [v, k] of A[u]) {
      act(s, k); yield s.f(`Look at edge ${u}–${v}`, 1);
      if (seen.has(v)) clr(s, k);
      else { s.es[k] = "g"; yield* go(v); s.ns[u] = "a"; yield s.f(`Back at ${u}`); }
    }
    s.ns[u] = "g";
  }
  yield* go(0); yield s.f("DFS complete");
}

export function* dijkstra(g) {
  const A = adj(g), n = g.nodes.length, d = Array(n).fill(INF), done = [], par = {}, s = S();
  d[0] = 0; dist(s, d); yield s.f("dist[0] = 0, others ∞");
  for (let it = 0; it < n; it++) {
    let u = -1;
    for (let i = 0; i < n; i++) if (!done[i] && (u < 0 || d[i] < d[u])) u = i;
    if (d[u] === INF) break;
    done[u] = 1; s.ns[u] = "a"; yield s.f(`Pick nearest unvisited: ${u} (dist ${d[u]})`);
    for (const [v, k, w] of A[u]) {
      if (done[v]) continue;
      act(s, k); yield s.f(`Relax ${u}→${v}: ${d[u]}+${w} vs ${d[v] === INF ? "∞" : d[v]}`, 1);
      if (d[u] + w < d[v]) {
        d[v] = d[u] + w; dist(s, d);
        if (par[v] != null) delete s.es[par[v]];
        par[v] = k; s.es[k] = "g"; s.ns[v] = "b";
      } else clr(s, k);
    }
    s.ns[u] = "g";
  }
  yield s.f("Shortest distances from node 0 found");
}

export function* bellman(g) {
  const n = g.nodes.length, d = Array(n).fill(INF), par = {}, s = S();
  d[0] = 0; dist(s, d); yield s.f("dist[0] = 0, others ∞ (directed graph)");
  for (let i = 1; i < n; i++) {
    let ch = 0;
    for (const [k, [u, v, w]] of g.edges.entries()) {
      act(s, k); yield s.f(`Pass ${i}: relax ${u}→${v} (w=${w})`, 1);
      if (d[u] + w < d[v]) {
        d[v] = d[u] + w; ch = 1; dist(s, d);
        if (par[v] != null) delete s.es[par[v]];
        par[v] = k; s.es[k] = "g";
      } else clr(s, k);
    }
    if (!ch) { yield s.f(`No change in pass ${i} → stop early`); return; }
  }
  yield s.f("Done after V−1 passes");
}

export function* prim(g) {
  const n = g.nodes.length, T = new Set([0]), s = S(); let tot = 0;
  s.ns[0] = "g"; yield s.f("Start MST at node 0");
  while (T.size < n) {
    let best = null;
    for (const [k, [a, b, w]] of g.edges.entries()) {
      if (T.has(a) === T.has(b)) continue;
      act(s, k); yield s.f(`Edge ${a}–${b} (w=${w}) crosses the cut`, 1);
      if (!best || w < best[1]) best = [k, w, T.has(a) ? b : a];
      clr(s, k);
    }
    const [k, w, v] = best; T.add(v); tot += w; s.es[k] = "g"; s.ns[v] = "g";
    yield s.f(`Add cheapest edge (w=${w})`);
  }
  yield s.f(`MST total weight = ${tot}`);
}

export function* kruskal(g) {
  const p = g.nodes.map((_, i) => i), f = (x) => (p[x] === x ? x : (p[x] = f(p[x]))), s = S(); let tot = 0;
  yield s.f("Edges sorted by weight");
  for (const [k, [a, b, w]] of g.edges.map((e, k) => [k, e]).sort((x, y) => x[1][2] - y[1][2])) {
    s.es[k] = "a"; yield s.f(`Edge ${a}–${b} (w=${w})`, 1);
    if (f(a) !== f(b)) { p[f(a)] = f(b); s.es[k] = "g"; s.ns[a] = s.ns[b] = "g"; tot += w; yield s.f(`Added. Total = ${tot}`); }
    else { delete s.es[k]; yield s.f("Forms a cycle → rejected"); }
  }
  yield s.f(`MST total weight = ${tot}`);
}

export function* topo(g) {
  const A = adj(g), n = g.nodes.length, deg = Array(n).fill(0), s = S(), ord = [], q = [];
  g.edges.forEach((e) => deg[e[1]]++);
  deg.forEach((d, i) => { if (!d) { q.push(i); s.ns[i] = "b"; } });
  yield s.f("Start with nodes of in-degree 0 (Kahn)");
  while (q.length) {
    const u = q.shift(); ord.push(u); s.ns[u] = "g"; s.lab[u] = "#" + ord.length; yield s.f(`Output ${u}`);
    for (const [v, k] of A[u]) {
      s.es[k] = "g"; deg[v]--; yield s.f(`Remove edge ${u}→${v}`, 1);
      if (!deg[v]) { q.push(v); s.ns[v] = "b"; }
    }
  }
  yield s.f("Topological order: " + ord.join(" → "));
}

export function* floyd(g) {
  const n = g.nodes.length, L = [...Array(n).keys()];
  const d = L.map((i) => L.map((j) => (i === j ? 0 : INF)));
  g.edges.forEach(([a, b, w]) => (d[a][b] = w));
  const G = (hl, m, c) => ({ kind: "grid", g: d.map((r) => [...r]), rows: L, cols: L, hl, m, c });
  yield G([], "All-pairs shortest paths: try every node k as an intermediate");
  for (let k = 0; k < n; k++)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        yield G([[i, j, "a"], [i, k, "b"], [k, j, "b"]], `via ${k}: ${i}→${j}`, 1);
        if (d[i][k] + d[k][j] < d[i][j]) { d[i][j] = d[i][k] + d[k][j]; yield G([[i, j, "g"]], `Improved d[${i}][${j}] = ${d[i][j]}`); }
      }
  yield G([], "Distance matrix complete");
}

export function* coloring(g) {
  const n = g.nodes.length, col = Array(n).fill(-1), A = adj(g), s = S(), M = 3;
  yield s.f("Colour the graph with 3 colours (backtracking)");
  function* go(u) {
    if (u === n) return true;
    for (let c = 0; c < M; c++) {
      const ok = A[u].every(([v]) => col[v] !== c);
      col[u] = c; s.ns[u] = "k" + c; yield s.f(`Node ${u} ← colour ${c}${ok ? "" : " ✗ clash"}`, 1);
      if (ok && (yield* go(u + 1))) return true;
      col[u] = -1; delete s.ns[u]; yield s.f(`Backtrack from node ${u}`);
    }
    return false;
  }
  const r = yield* go(0); yield s.f(r ? "Valid 3-colouring found ✓" : "Not 3-colourable");
}
