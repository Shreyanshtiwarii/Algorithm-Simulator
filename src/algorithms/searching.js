// All searching algorithms except linear expect a SORTED array.
export function* linear(a, x) {
  for (let i = 0; i < a.length; i++) {
    yield { t: "c", i, j: i };
    if (a[i] === x) { yield { t: "f", i }; return; }
  }
}

export function* binary(a, x) {
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const m = (lo + hi) >> 1;
    yield { t: "c", i: m, j: m, lo, hi };
    if (a[m] === x) { yield { t: "f", i: m }; return; }
    if (a[m] < x) lo = m + 1; else hi = m - 1;
  }
}

export function* jump(a, x) {
  const n = a.length, st = Math.floor(Math.sqrt(n));
  let prev = 0, cur = st;
  while (prev < n) {
    const e = Math.min(cur, n) - 1;
    yield { t: "c", i: e, j: e, lo: prev, hi: e };
    if (a[e] >= x) break;
    prev = cur; cur += st;
  }
  for (let i = prev; i < Math.min(cur, n); i++) {
    yield { t: "c", i, j: i };
    if (a[i] === x) { yield { t: "f", i }; return; }
    if (a[i] > x) return;
  }
}

export function* interpolation(a, x) {
  let lo = 0, hi = a.length - 1;
  while (lo <= hi && x >= a[lo] && x <= a[hi]) {
    const p = a[hi] === a[lo] ? lo : lo + Math.floor(((x - a[lo]) * (hi - lo)) / (a[hi] - a[lo]));
    yield { t: "c", i: p, j: p, lo, hi };
    if (a[p] === x) { yield { t: "f", i: p }; return; }
    if (a[p] < x) lo = p + 1; else hi = p - 1;
  }
}

export function* exponential(a, x) {
  const n = a.length;
  let b = 1;
  yield { t: "c", i: 0, j: 0 };
  if (a[0] === x) { yield { t: "f", i: 0 }; return; }
  while (b < n && a[b] <= x) { yield { t: "c", i: b, j: b, lo: 0, hi: b }; b *= 2; }
  let lo = b >> 1, hi = Math.min(b, n - 1);
  while (lo <= hi) {
    const m = (lo + hi) >> 1;
    yield { t: "c", i: m, j: m, lo, hi };
    if (a[m] === x) { yield { t: "f", i: m }; return; }
    if (a[m] < x) lo = m + 1; else hi = m - 1;
  }
}

export function* ternary(a, x) {
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const t = Math.floor((hi - lo) / 3), m1 = lo + t, m2 = hi - t;
    yield { t: "c", i: m1, j: m2, lo, hi };
    if (a[m1] === x) { yield { t: "f", i: m1 }; return; }
    if (a[m2] === x) { yield { t: "f", i: m2 }; return; }
    if (x < a[m1]) hi = m1 - 1;
    else if (x > a[m2]) lo = m2 + 1;
    else { lo = m1 + 1; hi = m2 - 1; }
  }
}
