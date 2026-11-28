import * as S from "./sorting.js"; import * as Q from "./searching.js"; import * as G from "./graph.js";
import * as D from "./dp.js"; import * as GR from "./greedy.js"; import * as B from "./backtracking.js";
import * as ST from "./strings.js"; import * as DC from "./divide.js"; import * as GE from "./geometry.js";

// Lines ending with "@c" / "@s" / "@w" / "@f" are clickable: they jump to the next
// step where that kind of event happens (compare / swap / write / found).
const HAND = {
  bubble: {
    py: `def bubble_sort(a):
    n = len(a)
    for i in range(n - 1):
        for j in range(n - i - 1):
            if a[j] > a[j + 1]: @c
                a[j], a[j + 1] = a[j + 1], a[j] @s`,
    cpp: `void bubbleSort(vector<int>& a) {
    int n = a.size();
    for (int i = 0; i < n - 1; i++)
        for (int j = 0; j < n - i - 1; j++)
            if (a[j] > a[j + 1]) @c
                swap(a[j], a[j + 1]); @s
}`,
  },
  selection: {
    py: `def selection_sort(a):
    n = len(a)
    for i in range(n - 1):
        m = i
        for j in range(i + 1, n):
            if a[j] < a[m]: @c
                m = j
        a[i], a[m] = a[m], a[i] @s`,
    cpp: `void selectionSort(vector<int>& a) {
    int n = a.size();
    for (int i = 0; i < n - 1; i++) {
        int m = i;
        for (int j = i + 1; j < n; j++)
            if (a[j] < a[m]) m = j; @c
        swap(a[i], a[m]); @s
    }
}`,
  },
  insertion: {
    py: `def insertion_sort(a):
    for i in range(1, len(a)):
        j = i
        while j > 0 and a[j - 1] > a[j]: @c
            a[j - 1], a[j] = a[j], a[j - 1] @s
            j -= 1`,
    cpp: `void insertionSort(vector<int>& a) {
    for (int i = 1; i < a.size(); i++) {
        int j = i;
        while (j > 0 && a[j - 1] > a[j]) { @c
            swap(a[j - 1], a[j]); @s
            j--;
        }
    }
}`,
  },
  merge: {
    py: `def merge_sort(a, l, r):
    if l >= r: return
    m = (l + r) // 2
    merge_sort(a, l, m)
    merge_sort(a, m + 1, r)
    left, right = a[l:m + 1], a[m + 1:r + 1]
    i = j = 0
    k = l
    while i < len(left) and j < len(right):
        if left[i] <= right[j]: @c
            a[k] = left[i]; i += 1 @w
        else:
            a[k] = right[j]; j += 1 @w
        k += 1
    for x in left[i:] + right[j:]:
        a[k] = x; k += 1 @w`,
    cpp: `void mergeSort(vector<int>& a, int l, int r) {
    if (l >= r) return;
    int m = (l + r) / 2;
    mergeSort(a, l, m);
    mergeSort(a, m + 1, r);
    vector<int> t(a.size());
    int i = l, j = m + 1, k = l;
    while (i <= m && j <= r)
        t[k++] = (a[i] <= a[j]) ? a[i++] : a[j++]; @c
    while (i <= m) t[k++] = a[i++];
    while (j <= r) t[k++] = a[j++];
    for (k = l; k <= r; k++) a[k] = t[k]; @w
}`,
  },
  quick: {
    py: `def quick_sort(a, l, h):
    if l >= h: return
    p, i = a[h], l
    for j in range(l, h):
        if a[j] < p: @c
            a[i], a[j] = a[j], a[i] @s
            i += 1
    a[i], a[h] = a[h], a[i] @s
    quick_sort(a, l, i - 1)
    quick_sort(a, i + 1, h)`,
    cpp: `void quickSort(vector<int>& a, int l, int h) {
    if (l >= h) return;
    int p = a[h], i = l;
    for (int j = l; j < h; j++)
        if (a[j] < p) { @c
            swap(a[i], a[j]); @s
            i++;
        }
    swap(a[i], a[h]); @s
    quickSort(a, l, i - 1);
    quickSort(a, i + 1, h);
}`,
  },
  linear: {
    py: `def linear_search(a, x):
    for i in range(len(a)):
        if a[i] == x: @c
            return i @f
    return -1`,
    cpp: `int linearSearch(vector<int>& a, int x) {
    for (int i = 0; i < a.size(); i++)
        if (a[i] == x) @c
            return i; @f
    return -1;
}`,
  },
  binary: {
    py: `def binary_search(a, x):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == x: @c
            return mid @f
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
    cpp: `int binarySearch(vector<int>& a, int x) {
    int lo = 0, hi = a.size() - 1;
    while (lo <= hi) {
        int mid = (lo + hi) / 2;
        if (a[mid] == x) @c
            return mid; @f
        if (a[mid] < x) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}`,
  },
};

const toJava = (s) => s
  .replace(/vector<int>& (\w+)/g, "int[] $1")
  .replace(/vector<int> (\w+)\(a\.size\(\)\);/g, "int[] $1 = new int[a.length];")
  .replace(/\ba\.size\(\)/g, "a.length")
  .replace(/swap\((.+?), (.+?)\);/g, "{ int tmp = $1; $1 = $2; $2 = tmp; }")
  .replace(/^(int|void) (\w+\()/gm, "static $1 $2");

// Fallback for algorithms without handwritten C++/Java/Python: show the real JS generator source.
const RAW = Object.values(import.meta.glob(
  ["./sorting.js", "./searching.js", "./graph.js", "./dp.js", "./greedy.js", "./backtracking.js", "./strings.js", "./divide.js", "./geometry.js"],
  { query: "?raw", import: "default", eager: true }
)).join("\n");
const NAMES = new Map();
[S, Q, G, D, GR, B, ST, DC, GE].forEach((ns) => Object.entries(ns).forEach(([k, f]) => NAMES.set(f, k)));
const fnSrc = (algo) => {
  const m = RAW.match(new RegExp(`export function\\* ${NAMES.get(algo.fn)}\\([\\s\\S]*?\\n}`));
  return m ? m[0].replace(/^export /, "") : "// source not found";
};

const TAG = /\s*@([a-z])\s*$/;
const parse = (s) => s.split("\n").map((t) => { const m = t.match(TAG); return { text: t.replace(TAG, ""), tag: m ? m[1] : null }; });

export function getCode(algo, lang) {
  const h = HAND[algo.id];
  if (h) return { lines: parse(lang === "java" ? toJava(h.cpp) : h[lang]), exact: true };
  return { lines: parse(fnSrc(algo)), exact: false };
}
