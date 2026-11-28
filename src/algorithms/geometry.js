export const cross = (P, a, b, c) => (P[b][0] - P[a][0]) * (P[c][1] - P[a][1]) - (P[b][1] - P[a][1]) * (P[c][0] - P[a][0]);

export function* jarvis(g) {
  const P = g.nodes.map((n) => [n.x, n.y]), n = P.length, hull = [];
  let l = 0; P.forEach((p, i) => { if (p[0] < P[l][0]) l = i; });
  const F = (ns, ex, m, c) => ({
    kind: "graph", ns, es: {}, lab: {}, m, c,
    lines: [...hull.slice(1).map((h, i) => [hull[i], h, "g"]), ...ex],
  });
  yield F({ [l]: "g" }, [], "Start at the leftmost point");
  let p = l;
  do {
    hull.push(p); let q = (p + 1) % n;
    for (let r = 0; r < n; r++) {
      if (r === p) continue;
      yield F({ [p]: "g", [q]: "b", [r]: "a" }, [[p, q, "b"], [p, r, "a"]], `From ${p}: is ${r} a better turn than ${q}?`, 1);
      if (cross(P, p, q, r) < 0) q = r;
    }
    p = q;
  } while (p !== l);
  hull.push(l); yield F({}, [], "Convex hull complete");
}

export function* graham(g) {
  const P = g.nodes.map((n) => [n.x, n.y]); let o = 0;
  P.forEach((p, i) => { if (p[1] < P[o][1] || (p[1] === P[o][1] && p[0] < P[o][0])) o = i; });
  const ang = (i) => Math.atan2(P[i][1] - P[o][1], P[i][0] - P[o][0]);
  const ord = P.map((_, i) => i).filter((i) => i !== o).sort((a, b) => ang(a) - ang(b)), st = [o];
  const F = (ex, m, c) => ({
    kind: "graph", ns: Object.fromEntries(st.map((i) => [i, "g"])), es: {}, lab: {}, m, c,
    lines: [...st.slice(1).map((h, i) => [st[i], h, "g"]), ...ex],
  });
  yield F([], `Pivot = lowest point ${o}; sort the rest by angle`);
  for (const p of ord) {
    yield F([[st[st.length - 1], p, "a"]], `Consider point ${p}`, 1);
    while (st.length > 1 && cross(P, st[st.length - 2], st[st.length - 1], p) <= 0) {
      st.pop(); yield F([[st[st.length - 1], p, "r"]], "Not a left turn → pop", 1);
    }
    st.push(p);
  }
  st.push(o); yield F([], "Convex hull complete");
}
