import { rg } from "./utils.js";
const grid = (t, rows, cols) => (hl, m, c) => ({ kind: "grid", g: t.map((r) => [...r]), rows, cols, hl, m, c });

export function* lcs({ a, b }) {
  const m = a.length, n = b.length, t = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  const G = grid(t, ["", ...a], ["", ...b]);
  yield G([], "dp[i][j] = LCS length of first i and j characters");
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      if (a[i - 1] === b[j - 1]) { t[i][j] = t[i - 1][j - 1] + 1; yield G([[i, j, "g"], [i - 1, j - 1, "b"]], `${a[i - 1]} = ${b[j - 1]} → diagonal + 1`, 1); }
      else { t[i][j] = Math.max(t[i - 1][j], t[i][j - 1]); yield G([[i, j, "a"], [i - 1, j, "b"], [i, j - 1, "b"]], "No match → max(up, left)", 1); }
  let i = m, j = n, out = ""; const path = [];
  while (i && j) {
    path.push([i, j, "g"]);
    if (a[i - 1] === b[j - 1]) { out = a[i - 1] + out; i--; j--; } else if (t[i - 1][j] >= t[i][j - 1]) i--; else j--;
  }
  yield G(path, `LCS = "${out}" (length ${t[m][n]})`);
}

export function* edit({ a, b }) {
  const m = a.length, n = b.length;
  const t = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i ? (j ? 0 : i) : j)));
  const G = grid(t, ["", ...a], ["", ...b]);
  yield G([], "Min insert / delete / replace operations");
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      t[i][j] = Math.min(t[i - 1][j] + 1, t[i][j - 1] + 1, t[i - 1][j - 1] + cost);
      yield G([[i, j, "a"], [i - 1, j, "b"], [i, j - 1, "b"], [i - 1, j - 1, "b"]], `${a[i - 1]} vs ${b[j - 1]} → ${t[i][j]}`, 1);
    }
  yield G([[m, n, "g"]], `Edit distance = ${t[m][n]}`);
}

export function* knapsack({ w, v, W }) {
  const n = w.length, t = Array.from({ length: n + 1 }, () => Array(W + 1).fill(0));
  const G = grid(t, ["—", ...w.map((x, i) => `#${i + 1} w${x} v${v[i]}`)], [...Array(W + 1).keys()]);
  yield G([], `0/1 Knapsack, capacity ${W}`);
  for (let i = 1; i <= n; i++)
    for (let c = 0; c <= W; c++) {
      t[i][c] = t[i - 1][c]; let m = `skip item ${i}`; const h = [[i, c, "a"], [i - 1, c, "b"]];
      if (w[i - 1] <= c) {
        h.push([i - 1, c - w[i - 1], "b"]);
        if (t[i - 1][c - w[i - 1]] + v[i - 1] > t[i][c]) { t[i][c] = t[i - 1][c - w[i - 1]] + v[i - 1]; m = `take item ${i}`; }
      }
      yield G(h, `${m} → ${t[i][c]}`, 1);
    }
  yield G([[n, W, "g"]], `Max value = ${t[n][W]}`);
}

export function* coins({ c, a }) {
  const t = Array(a + 1).fill(Infinity); t[0] = 0;
  const G = (hl, m, x) => ({ kind: "grid", g: [[...t]], rows: ["min coins"], cols: [...Array(a + 1).keys()], hl, m, c: x });
  yield G([], `Coins ${c.join(", ")} — make amount ${a}`);
  for (let x = 1; x <= a; x++)
    for (const k of c) {
      if (k > x) continue;
      yield G([[0, x, "a"], [0, x - k, "b"]], `dp[${x}] = min(dp[${x}], dp[${x - k}] + 1) with coin ${k}`, 1);
      if (t[x - k] + 1 < t[x]) t[x] = t[x - k] + 1;
    }
  yield G([[0, a, "g"]], `Minimum coins for ${a} = ${t[a]}`);
}

export function* mcm({ p }) {
  const n = p.length - 1, t = Array.from({ length: n }, () => Array(n).fill(""));
  for (let i = 0; i < n; i++) t[i][i] = 0;
  const L = [...Array(n).keys()].map((i) => `M${i + 1}`), G = grid(t, L, L);
  yield G([], `Dimensions: ${p.join(" × ")}`);
  for (let len = 2; len <= n; len++)
    for (let i = 0; i + len <= n; i++) {
      const j = i + len - 1; t[i][j] = Infinity;
      for (let k = i; k < j; k++) {
        const cost = t[i][k] + t[k + 1][j] + p[i] * p[k + 1] * p[j + 1];
        yield G([[i, j, "a"], [i, k, "b"], [k + 1, j, "b"]], `Split after M${k + 1}: cost ${cost}`, 1);
        if (cost < t[i][j]) t[i][j] = cost;
      }
    }
  yield G([[0, n - 1, "g"]], `Minimum multiplications = ${t[0][n - 1]}`);
}

export function* kadane({ a }) {
  const G = (hl, m, c) => ({ kind: "grid", g: [a], rows: ["A"], cols: a.map((_, i) => i), hl, m, c });
  let cur = 0, best = -Infinity, s = 0, bs = 0, be = 0;
  yield G([], "Kadane: extend the running sum or restart");
  for (let i = 0; i < a.length; i++) {
    if (cur <= 0) { cur = a[i]; s = i; } else cur += a[i];
    if (cur > best) { best = cur; bs = s; be = i; }
    yield G(rg(s, i, "a"), `current = ${cur}, best = ${best}`, 1);
  }
  yield G(rg(bs, be, "g"), `Maximum subarray sum = ${best}`);
}
