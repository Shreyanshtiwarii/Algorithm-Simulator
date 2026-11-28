import * as S from "./sorting.js";
import * as Q from "./searching.js";
import * as G from "./graph.js";
import * as D from "./dp.js";
import * as GR from "./greedy.js";
import * as B from "./backtracking.js";
import * as ST from "./strings.js";
import * as DC from "./divide.js";
import * as GE from "./geometry.js";
import { mkGraph, mkPoints, rs, ri } from "./utils.js";

export const CATS = [
  ["sort", "Sorting"], ["search", "Searching"], ["graph", "Graph"], ["dp", "Dynamic Programming"],
  ["greedy", "Greedy"], ["back", "Backtracking"], ["str", "String Matching"],
  ["dc", "Divide & Conquer"], ["geo", "Computational Geometry"],
];

// array-based (bar view)
const sort = (id, name, fn, best, avg, worst, space, desc) => ({ id, name, fn, cat: "sort", best, avg, worst, space, desc });
const find = (id, name, fn, best, avg, worst, space, desc, sorted = true) => ({ id, name, fn, cat: "search", best, avg, worst, space, desc, sorted });
// frame-based (graph / table view): make() builds a random problem instance
const A = (cat, id, name, fn, make, t, space, desc, avg = t, worst = t) => ({ cat, id, name, fn, make, best: t, avg, worst, space, desc });

const items = () => Array.from({ length: 5 }, () => [ri(1, 6), ri(5, 30)]);
const str = () => { const t = rs(18, "AB"), k = ri(0, 14); return { t, p: t.substr(k, 4) }; };
const SUDOKU = "530070000600195000098000060800060003400803001700020006060000280000419005000080079";

export const ALGORITHMS = [
  sort("bubble", "Bubble Sort", S.bubble, "n", "n²", "n²", "1", "Adjacent elements swap karte hain jab tak array sorted na ho jaye."),
  sort("selection", "Selection Sort", S.selection, "n²", "n²", "n²", "1", "Har pass me minimum dhoondh ke sahi position par rakhta hai."),
  sort("insertion", "Insertion Sort", S.insertion, "n", "n²", "n²", "1", "Har element ko sorted part me sahi jagah insert karta hai."),
  sort("merge", "Merge Sort", S.merge, "n log n", "n log n", "n log n", "n", "Divide & conquer: array ko todo, sort karo, phir merge karo."),
  sort("quick", "Quick Sort", S.quick, "n log n", "n log n", "n²", "log n", "Pivot choose karke chhote/bade elements me partition karta hai."),
  sort("heap", "Heap Sort", S.heap, "n log n", "n log n", "n log n", "1", "Max-heap banake bar-bar maximum ko end me bhejta hai."),
  sort("shell", "Shell Sort", S.shell, "n log n", "n^1.3", "n²", "1", "Gap ke saath insertion sort; gap dheere dheere 1 tak aata hai."),
  sort("counting", "Counting Sort", S.counting, "n+k", "n+k", "n+k", "k", "Comparison ke bina, values ki frequency gin ke sort karta hai."),
  sort("radix", "Radix Sort (LSD)", S.radix, "nk", "nk", "nk", "n+k", "Digit-by-digit (unit, tens, ...) stable bucket sort."),
  sort("bucket", "Bucket Sort", S.bucket, "n+k", "n+k", "n²", "n+k", "Values ko buckets me baantta hai, har bucket sort karke jodta hai."),
  sort("cocktail", "Cocktail Shaker Sort", S.cocktail, "n", "n²", "n²", "1", "Bubble sort jo dono directions me chalta hai."),
  sort("comb", "Comb Sort", S.comb, "n log n", "n²/2^p", "n²", "1", "Bubble sort with shrinking gap (factor 1.3)."),
  sort("gnome", "Gnome Sort", S.gnome, "n", "n²", "n²", "1", "Ek step aage, galat order mile to swap karke peeche."),
  sort("oddeven", "Odd-Even Sort", S.oddEven, "n", "n²", "n²", "1", "Odd aur even index pairs ko alternate karke compare karta hai."),
  sort("pancake", "Pancake Sort", S.pancake, "n", "n²", "n²", "1", "Sirf prefix flips se sort karta hai, jaise pancakes palatna."),
  find("linear", "Linear Search", Q.linear, "1", "n", "n", "1", "Ek-ek element check karta hai (unsorted par bhi chalta hai).", false),
  find("binary", "Binary Search", Q.binary, "1", "log n", "log n", "1", "Beech ka element dekh ke search range aadhi kar deta hai."),
  find("jump", "Jump Search", Q.jump, "1", "√n", "√n", "1", "√n ke jump lagata hai, phir block me linear search."),
  find("interp", "Interpolation Search", Q.interpolation, "1", "log log n", "n", "1", "Value ke hisaab se position estimate karta hai."),
  find("expo", "Exponential Search", Q.exponential, "1", "log n", "log n", "1", "Range 1,2,4,8... double karta hai, phir binary search."),
  find("ternary", "Ternary Search", Q.ternary, "1", "log₃ n", "log₃ n", "1", "Range ko 3 hisson me baant ke search karta hai."),

  A("graph", "bfs", "BFS", G.bfs, () => mkGraph(false), "V+E", "V", "Queue se level-by-level traversal."),
  A("graph", "dfs", "DFS", G.dfs, () => mkGraph(false), "V+E", "V", "Ek raste par gehra jaata hai, phir backtrack karta hai."),
  A("graph", "dijkstra", "Dijkstra", G.dijkstra, () => mkGraph(false), "V²", "V", "Source se sabhi nodes ka shortest path (positive weights)."),
  A("graph", "bellman", "Bellman-Ford", G.bellman, () => mkGraph(true), "V·E", "V", "Har edge ko V−1 baar relax karta hai (directed graph)."),
  A("graph", "floyd", "Floyd-Warshall", G.floyd, () => mkGraph(true), "V³", "V²", "Sabhi pairs ka shortest path, intermediate node k try karke."),
  A("graph", "prim", "Prim's MST", G.prim, () => mkGraph(false), "E log V", "V", "Cut ki sabse sasti edge jodke tree badhata hai."),
  A("graph", "kruskal", "Kruskal's MST", G.kruskal, () => mkGraph(false), "E log E", "V", "Edges sort karke cycle bane bina jodta hai (Union-Find)."),
  A("graph", "topo", "Topological Sort", G.topo, () => mkGraph(true), "V+E", "V", "DAG ke nodes ko dependency order me lagata hai (Kahn)."),
  A("graph", "coloring", "Graph Coloring (m=3)", G.coloring, () => mkGraph(false), "mⱽ", "V", "Backtracking se 3 colours assign karta hai.", "mⱽ", "mⱽ"),

  A("dp", "lcs", "Longest Common Subsequence", D.lcs, () => ({ a: rs(7), b: rs(6) }), "mn", "mn", "Do strings ki sabse lambi common subsequence."),
  A("dp", "edit", "Edit Distance", D.edit, () => ({ a: rs(6), b: rs(6) }), "mn", "mn", "Insert/delete/replace ki minimum count."),
  A("dp", "knapsack", "0/1 Knapsack", D.knapsack, () => { const it = items(); return { w: it.map((x) => x[0]), v: it.map((x) => x[1]), W: 10 }; }, "nW", "nW", "Capacity me maximum value, har item lo ya chhodo."),
  A("dp", "coins", "Coin Change (min coins)", D.coins, () => ({ c: [1, 5, 6, 9], a: ri(10, 16) }), "n·amt", "amt", "Amount banane ke liye minimum coins."),
  A("dp", "mcm", "Matrix Chain Multiplication", D.mcm, () => ({ p: Array.from({ length: 5 }, () => ri(2, 10) * 5) }), "n³", "n²", "Parenthesization jisme minimum multiplications lagein."),
  A("dp", "kadane", "Maximum Subarray (Kadane)", D.kadane, () => ({ a: Array.from({ length: 12 }, () => ri(-9, 9)) }), "n", "1", "Running sum extend karo ya restart."),

  A("greedy", "activity", "Activity Selection", GR.activity, () => ({ a: Array.from({ length: 7 }, () => { const s = ri(0, 9); return [s, s + ri(1, 3)]; }).sort((x, y) => x[1] - y[1]) }), "n log n", "1", "Sabse jaldi khatam hone wali compatible activity chuno."),
  A("greedy", "fracknap", "Fractional Knapsack", GR.fracKnap, () => ({ it: items(), W: 10 }), "n log n", "1", "Value/weight ratio ke order me items (ya unka hissa) lo."),
  A("greedy", "huffman", "Huffman Coding", GR.huffman, () => ({ f: Object.fromEntries("ABCDE".split("").map((k) => [k, ri(5, 45)])) }), "n log n", "n", "Sabse kam frequency wale 2 nodes merge karte jao."),

  A("back", "queens", "N-Queens (N=6)", B.queens, () => ({ n: 6 }), "n!", "n", "Row-by-row queen rakho, conflict par backtrack."),
  A("back", "sudoku", "Sudoku Solver", B.sudoku, () => ({ s: SUDOKU }), "9^(empty)", "81", "Khali cell me 1–9 try karo, galat hone par peeche jao."),

  A("str", "naive", "Naive String Match", ST.naive, str, "nm", "1", "Pattern ko text par ek-ek position slide karta hai.", "nm", "nm"),
  A("str", "kmp", "KMP", ST.kmp, str, "n+m", "m", "LPS table se mismatch par pattern ko smartly shift karta hai."),
  A("str", "rabin", "Rabin-Karp", ST.rabin, str, "n+m", "1", "Rolling hash compare karta hai, equal hone par verify.", "n+m", "nm"),

  A("dc", "hanoi", "Tower of Hanoi", DC.hanoi, () => ({ n: 4 }), "2ⁿ", "n", "n−1 discs hatao, bada disc rakho, phir n−1 discs wapas."),
  A("dc", "maxsub", "Max Subarray (Divide & Conquer)", DC.maxSub, () => ({ a: Array.from({ length: 12 }, () => ri(-9, 9)) }), "n log n", "log n", "Left, right aur middle-crossing me se best sum."),

  A("geo", "jarvis", "Convex Hull (Jarvis March)", GE.jarvis, mkPoints, "nh", "h", "Gift-wrapping: har step par sabse bahar ka point chuno."),
  A("geo", "graham", "Convex Hull (Graham Scan)", GE.graham, mkPoints, "n log n", "n", "Angle se sort karke stack me left turns rakho."),
];
