import { useEffect, useMemo, useState } from "react";
import { ALGORITHMS, CATS } from "./algorithms/index.js";
import { record } from "./engine/record.js";
import Scene3D from "./components/Scene3D.jsx";
import CodePanel from "./components/CodePanel.jsx";
import StepLog from "./components/StepLog.jsx";
import Stats from "./components/Stats.jsx";

export default function App() {
  const [id, setId] = useState("bubble");
  const [size, setSize] = useState(20);
  const [speed, setSpeed] = useState(40);
  const [seed, setSeed] = useState(0);
  const [idx, setIdx] = useState(0);
  const [play, setPlay] = useState(false);
  const [lang, setLang] = useState("cpp");
  const algo = ALGORITHMS.find((a) => a.id === id);
  const bars = algo.cat === "sort" || algo.cat === "search";

  const R = useMemo(() => record(algo, size), [algo, size, seed]);
  useEffect(() => { setIdx(0); setPlay(false); }, [R]);
  const last = R.frames.length - 1, cur = Math.min(idx, last), f = R.frames[cur];

  useEffect(() => {
    if (!play) return;
    if (cur >= last) { setPlay(false); return; }
    const delay = Math.max(2, Math.round(1000 / Math.pow(speed, 1.3))), inc = speed > 90 ? 4 : speed > 80 ? 2 : 1;
    const t = setTimeout(() => setIdx((i) => Math.min(i + inc, last)), delay);
    return () => clearTimeout(t);
  }, [play, cur, speed, last]);

  const jumpTag = (t) => {
    setPlay(false);
    let n = R.frames.findIndex((x, i) => i > cur && x.e === t);
    if (n < 0) n = R.frames.findIndex((x) => x.e === t);
    if (n >= 0) setIdx(n);
  };
  const go = (i) => { setPlay(false); setIdx(Math.max(0, Math.min(last, i))); };
  const start = () => { if (cur >= last) setIdx(0); setPlay((p) => !p); };

  return (
    <div className="app">
      <aside>
        <h1>Algorithm<br />Visualizer 3D</h1>
        {CATS.map(([cat, label]) => (
          <div key={cat} className="group">
            <h2>{label}</h2>
            {ALGORITHMS.filter((a) => a.cat === cat).map((a) => (
              <button key={a.id} className={a.id === id ? "on" : ""} onClick={() => setId(a.id)}>{a.name}</button>
            ))}
          </div>
        ))}
      </aside>

      <main>
        <header>
          <h2>{algo.name}</h2>
          <span className="hint">Drag: rotate · Scroll: zoom · Right-drag: pan</span>
        </header>
        <Scene3D view={f} inst={R.inst} />
        <div className="ctl">
          <button onClick={() => go(0)} title="Start">⏮</button>
          <button onClick={() => go(cur - 1)} title="Previous step">◀</button>
          <button className="primary" onClick={start}>{play ? "Pause" : cur >= last ? "Replay" : "Play"}</button>
          <button onClick={() => go(cur + 1)} title="Next step">▶</button>
          <button onClick={() => go(last)} title="Skip to end">⏭</button>
          <button onClick={() => setSeed((s) => s + 1)}>{bars ? "New array" : "New input"}</button>
        </div>
        <input className="scrub" type="range" min="0" max={last} value={cur} onChange={(e) => go(+e.target.value)} aria-label="Timeline" />
        <div className="sliders">
          <label>Speed <input type="range" min="1" max="100" value={speed} onChange={(e) => setSpeed(+e.target.value)} /><em>{speed}</em></label>
          {bars && <label>Size <input type="range" min="5" max="100" value={size} onChange={(e) => setSize(+e.target.value)} /><em>{size}</em></label>}
        </div>
        <p className="msg" aria-live="polite">{f.m}</p>
        <Stats algo={algo} s={{ ...f.k, steps: cur }} n={size} />
      </main>

      <section className="side">
        <CodePanel algo={algo} lang={lang} setLang={setLang} tag={f.e === "x" ? null : f.e} onLine={jumpTag} />
        <StepLog frames={R.frames} idx={cur} onJump={go} />
      </section>
    </div>
  );
}
