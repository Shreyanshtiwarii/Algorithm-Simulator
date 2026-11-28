export function* queens({ n }) {
  const col = [];
  const G = (hl, m, c) => ({
    kind: "grid", g: Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, k) => (col[r] === k ? "♛" : ""))),
    hl: [...col.map((k, r) => [r, k, "g"]), ...hl], m, c,
  });
  yield G([], `Place ${n} queens so none attack each other`);
  function* go(r) {
    if (r === n) return true;
    for (let k = 0; k < n; k++) {
      let ok = true;
      for (let q = 0; q < r; q++) if (col[q] === k || Math.abs(col[q] - k) === r - q) ok = false;
      if (!ok) { yield G([[r, k, "r"]], `(${r},${k}) is attacked`, 1); continue; }
      col[r] = k; yield G([], `Place queen at (${r},${k})`, 1);
      if (yield* go(r + 1)) return true;
      col.length = r; yield G([[r, k, "r"]], `Dead end → backtrack from row ${r}`);
    }
    return false;
  }
  yield* go(0); yield G([], "Solved ✓");
}

export function* sudoku({ s }) {
  const g = [...s].map(Number);
  const ok = (i, v) => {
    const r = (i / 9) | 0, c = i % 9;
    for (let k = 0; k < 9; k++) {
      if (g[r * 9 + k] === v || g[k * 9 + c] === v) return false;
      if (g[(((r / 3) | 0) * 3 + ((k / 3) | 0)) * 9 + ((c / 3) | 0) * 3 + (k % 3)] === v) return false;
    }
    return true;
  };
  const G = (i, cl, m, c) => ({
    kind: "grid", g: Array.from({ length: 9 }, (_, r) => g.slice(r * 9, r * 9 + 9).map((x) => x || "")),
    hl: i < 0 ? [] : [[(i / 9) | 0, i % 9, cl]], m, c,
  });
  function* go(i) {
    while (i < 81 && g[i]) i++;
    if (i === 81) return true;
    for (let v = 1; v <= 9; v++) {
      if (!ok(i, v)) continue;
      g[i] = v; yield G(i, "a", `Try ${v} at row ${(i / 9 | 0) + 1}, col ${i % 9 + 1}`, 1);
      if (yield* go(i + 1)) return true;
      g[i] = 0; yield G(i, "r", "Backtrack");
    }
    return false;
  }
  yield G(-1, "", "Fill empty cells with 1–9, backtrack on conflict");
  yield* go(0); yield G(-1, "", "Solved ✓");
}
