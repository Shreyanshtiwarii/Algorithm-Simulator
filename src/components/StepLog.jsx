import { useEffect, useRef } from "react";
export default function StepLog({ frames, idx, onJump }) {
  const ref = useRef();
  useEffect(() => { ref.current?.querySelector(".cur")?.scrollIntoView({ block: "nearest" }); }, [idx]);
  const from = Math.max(0, idx - 15), to = Math.min(frames.length, idx + 60);
  return (
    <div className="log" ref={ref}>
      <h3>Steps ({idx + 1} / {frames.length})</h3>
      {frames.slice(from, to).map((f, k) => {
        const i = from + k;
        return (<button key={i} className={"step" + (i === idx ? " cur" : "")} onClick={() => onJump(i)}><b>{i}</b>{f.m || "…"}</button>);
      })}
    </div>
  );
}
