import { sw, cmp, swp, wr } from "./utils.js";

export function* bubble(a) {
  const n = a.length;
  for (let i = 0; i < n - 1; i++)
    for (let j = 0; j < n - i - 1; j++) {
      yield cmp(j, j + 1);
      if (a[j] > a[j + 1]) { sw(a, j, j + 1); yield swp(j, j + 1); }
    }
}

export function* selection(a) {
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    let m = i;
    for (let j = i + 1; j < n; j++) { yield cmp(m, j); if (a[j] < a[m]) m = j; }
    if (m !== i) { sw(a, i, m); yield swp(i, m); }
  }
}

export function* insertion(a) {
  for (let i = 1; i < a.length; i++)
    for (let j = i; j > 0; j--) {
      yield cmp(j - 1, j);
      if (a[j - 1] > a[j]) { sw(a, j - 1, j); yield swp(j - 1, j); } else break;
    }
}

export function* merge(a, l = 0, r = a.length - 1) {
  if (l >= r) return;
  const m = (l + r) >> 1;
  yield* merge(a, l, m);
  yield* merge(a, m + 1, r);
  const L = a.slice(l, m + 1), R = a.slice(m + 1, r + 1);
  let i = 0, j = 0, k = l;
  while (i < L.length && j < R.length) {
    yield cmp(l + i, m + 1 + j);
    a[k] = L[i] <= R[j] ? L[i++] : R[j++]; yield wr(k); k++;
  }
  while (i < L.length) { a[k] = L[i++]; yield wr(k); k++; }
  while (j < R.length) { a[k] = R[j++]; yield wr(k); k++; }
}

export function* quick(a, l = 0, h = a.length - 1) {
  if (l >= h) return;
  const p = a[h]; let i = l;
  for (let j = l; j < h; j++) {
    yield cmp(j, h);
    if (a[j] < p) { sw(a, i, j); yield swp(i, j); i++; }
  }
  sw(a, i, h); yield swp(i, h);
  yield* quick(a, l, i - 1);
  yield* quick(a, i + 1, h);
}

function* sift(a, n, i) {
  while (true) {
    let m = i; const l = 2 * i + 1, r = l + 1;
    if (l < n) { yield cmp(l, m); if (a[l] > a[m]) m = l; }
    if (r < n) { yield cmp(r, m); if (a[r] > a[m]) m = r; }
    if (m === i) return;
    sw(a, i, m); yield swp(i, m); i = m;
  }
}
export function* heap(a) {
  const n = a.length;
  for (let i = (n >> 1) - 1; i >= 0; i--) yield* sift(a, n, i);
  for (let e = n - 1; e > 0; e--) { sw(a, 0, e); yield swp(0, e); yield* sift(a, e, 0); }
}

export function* shell(a) {
  const n = a.length;
  for (let g = n >> 1; g > 0; g >>= 1)
    for (let i = g; i < n; i++)
      for (let j = i; j >= g; j -= g) {
        yield cmp(j - g, j);
        if (a[j - g] > a[j]) { sw(a, j - g, j); yield swp(j - g, j); } else break;
      }
}

export function* counting(a) {
  const max = Math.max(...a), c = new Array(max + 1).fill(0);
  for (let i = 0; i < a.length; i++) { c[a[i]]++; yield { t: "c", i, j: i }; }
  let k = 0;
  for (let v = 0; v <= max; v++) while (c[v]-- > 0) { a[k] = v; yield wr(k); k++; }
}

export function* radix(a) {
  const max = Math.max(...a);
  for (let e = 1; Math.floor(max / e) > 0; e *= 10) {
    const b = Array.from({ length: 10 }, () => []);
    for (let i = 0; i < a.length; i++) { b[Math.floor(a[i] / e) % 10].push(a[i]); yield { t: "c", i, j: i }; }
    let k = 0;
    for (const bk of b) for (const v of bk) { a[k] = v; yield wr(k); k++; }
  }
}

export function* cocktail(a) {
  let lo = 0, hi = a.length - 1, sd = true;
  while (sd) {
    sd = false;
    for (let i = lo; i < hi; i++) { yield cmp(i, i + 1); if (a[i] > a[i + 1]) { sw(a, i, i + 1); yield swp(i, i + 1); sd = true; } }
    hi--;
    for (let i = hi; i > lo; i--) { yield cmp(i - 1, i); if (a[i - 1] > a[i]) { sw(a, i - 1, i); yield swp(i - 1, i); sd = true; } }
    lo++;
  }
}

export function* comb(a) {
  const n = a.length; let g = n, sd = false;
  while (g > 1 || sd) {
    g = Math.max(1, Math.floor(g / 1.3)); sd = false;
    for (let i = 0; i + g < n; i++) {
      yield cmp(i, i + g);
      if (a[i] > a[i + g]) { sw(a, i, i + g); yield swp(i, i + g); sd = true; }
    }
  }
}

export function* gnome(a) {
  let i = 0;
  while (i < a.length) {
    if (i === 0) { i++; continue; }
    yield cmp(i - 1, i);
    if (a[i - 1] <= a[i]) i++; else { sw(a, i - 1, i); yield swp(i - 1, i); i--; }
  }
}

export function* bucket(a) {
  const K = 5, max = Math.max(...a) + 1, b = Array.from({ length: K }, () => []);
  for (let i = 0; i < a.length; i++) { b[Math.floor((a[i] * K) / max)].push(a[i]); yield { t: "c", i, j: i }; }
  let k = 0;
  for (const bk of b) {
    bk.sort((x, y) => x - y);
    for (const v of bk) { a[k] = v; yield wr(k); k++; }
  }
}

export function* oddEven(a) {
  const n = a.length; let done = false;
  while (!done) {
    done = true;
    for (const s of [1, 0])
      for (let i = s; i < n - 1; i += 2) {
        yield cmp(i, i + 1);
        if (a[i] > a[i + 1]) { sw(a, i, i + 1); yield swp(i, i + 1); done = false; }
      }
  }
}

function* flip(a, k) { for (let i = 0; i < k; i++, k--) { sw(a, i, k); yield swp(i, k); } }
export function* pancake(a) {
  for (let size = a.length; size > 1; size--) {
    let m = 0;
    for (let i = 1; i < size; i++) { yield cmp(i, m); if (a[i] > a[m]) m = i; }
    if (m !== size - 1) { if (m > 0) yield* flip(a, m); yield* flip(a, size - 1); }
  }
}
