const SG = (t, p, s, hl, m, c) => ({
  kind: "grid", g: [[...t], [...t].map((_, i) => (i >= s && i < s + p.length ? p[i - s] : ""))],
  rows: ["Text", "Pattern"], cols: [...t].map((_, i) => i), hl, m, c,
});
const all = (s, n) => Array.from({ length: n }, (_, k) => [[0, s + k, "g"], [1, s + k, "g"]]).flat();

export function* naive({ t, p }) {
  yield SG(t, p, 0, [], "Slide the pattern one position at a time");
  for (let s = 0; s + p.length <= t.length; s++) {
    let j = 0;
    for (; j < p.length; j++) {
      const ok = t[s + j] === p[j];
      yield SG(t, p, s, [[0, s + j, ok ? "g" : "r"], [1, s + j, ok ? "g" : "r"]], `shift ${s}: ${t[s + j]} vs ${p[j]}`, 1);
      if (!ok) break;
    }
    if (j === p.length) { yield SG(t, p, s, all(s, p.length), `Pattern found at index ${s}`); return; }
  }
  yield SG(t, p, 0, [], "Pattern not found");
}

export function* kmp({ t, p }) {
  const m = p.length, lps = Array(m).fill(0);
  for (let i = 1, len = 0; i < m;) {
    if (p[i] === p[len]) lps[i++] = ++len; else if (len) len = lps[len - 1]; else lps[i++] = 0;
  }
  yield SG(t, p, 0, [], `LPS table = [${lps}] (how far to fall back)`);
  for (let i = 0, j = 0; i < t.length;) {
    const ok = t[i] === p[j], s = i - j;
    yield SG(t, p, s, [[0, i, ok ? "g" : "r"], [1, i, ok ? "g" : "r"]], `compare ${t[i]} vs ${p[j]}`, 1);
    if (ok) { i++; j++; if (j === m) { yield SG(t, p, i - m, all(i - m, m), `Pattern found at index ${i - m}`); return; } }
    else if (j) j = lps[j - 1]; else i++;
  }
  yield SG(t, p, 0, [], "Pattern not found");
}

export function* rabin({ t, p }) {
  const B = 256, M = 101, m = p.length; let hp = 0, ht = 0, hh = 1;
  for (let i = 0; i < m; i++) { hp = (hp * B + p.charCodeAt(i)) % M; ht = (ht * B + t.charCodeAt(i)) % M; if (i) hh = (hh * B) % M; }
  yield SG(t, p, 0, [], `hash(pattern) = ${hp}`);
  for (let s = 0; s + m <= t.length; s++) {
    const hit = hp === ht;
    yield SG(t, p, s, Array.from({ length: m }, (_, k) => [0, s + k, hit ? "a" : "b"]), `shift ${s}: window hash ${ht} vs ${hp}`, 1);
    if (hit && t.substr(s, m) === p) { yield SG(t, p, s, all(s, m), `Hash equal and characters match → found at ${s}`); return; }
    if (s + m < t.length) ht = ((ht - ((t.charCodeAt(s) * hh) % M) + M) * B + t.charCodeAt(s + m)) % M;
  }
  yield SG(t, p, 0, [], "Pattern not found");
}
