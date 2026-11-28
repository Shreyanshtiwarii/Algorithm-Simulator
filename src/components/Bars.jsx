export default function Bars({ view }) {
  const { arr, hl, sorted, found, lo, hi } = view;
  const max = Math.max(...arr, 1);
  return (
    <div className="bars" role="img" aria-label="Array visualization">
      {arr.map((v, i) => {
        let c = "bar";
        if (lo !== undefined && (i < lo || i > hi)) c += " dim";
        if (sorted) c += " done";
        if (hl.includes(i)) c += " active";
        if (found === i) c += " found";
        return (
          <div key={i} className={c} style={{ height: `${(v / max) * 100}%` }}>
            {arr.length <= 30 && <span>{v}</span>}
          </div>
        );
      })}
    </div>
  );
}
