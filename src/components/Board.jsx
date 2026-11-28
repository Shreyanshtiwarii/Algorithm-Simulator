function Graph({ g, view }) {
  const N = g.nodes, ring = g.edges.length > 0;
  return (
    <svg viewBox="0 0 480 260" className="graph">
      <defs>
        <marker id="ar" viewBox="0 0 10 10" refX="24" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0L10 5L0 10z" fill="#8b96ab" />
        </marker>
      </defs>
      {g.edges.map(([a, b, w], k) => (
        <g key={k}>
          <line x1={N[a].x} y1={N[a].y} x2={N[b].x} y2={N[b].y} className={"edge e-" + (view.es[k] || "")} markerEnd={g.directed ? "url(#ar)" : undefined} />
          <text x={(N[a].x + N[b].x) / 2} y={(N[a].y + N[b].y) / 2 - 5} className="w">{w}</text>
        </g>
      ))}
      {(view.lines || []).map(([a, b, c], i) => (
        <line key={"l" + i} x1={N[a].x} y1={N[a].y} x2={N[b].x} y2={N[b].y} className={"edge e-" + c} />
      ))}
      {N.map((p, i) => (
        <g key={i} className={"node n-" + (view.ns[i] || "")} transform={`translate(${p.x},${p.y})`}>
          <circle r={ring ? 16 : 8} />
          <text className={ring ? "id in" : "id out"} y={ring ? 5 : -12}>{i}</text>
          {view.lab[i] !== undefined && <text className="lab" y="-23">{view.lab[i]}</text>}
        </g>
      ))}
    </svg>
  );
}

function Grid({ view }) {
  const { g, rows = [], cols = [], hl = [] } = view;
  const cl = {};
  hl.forEach(([r, c, k]) => { cl[r + "," + c] = k; });
  return (
    <table className="grid">
      {cols.length > 0 && (
        <thead><tr>{rows.length > 0 && <th />}{cols.map((c, i) => <th key={i}>{c}</th>)}</tr></thead>
      )}
      <tbody>
        {g.map((row, r) => (
          <tr key={r}>
            {rows.length > 0 && <th>{rows[r]}</th>}
            {row.map((v, c) => <td key={c} className={"c-" + (cl[r + "," + c] || "")}>{v === Infinity ? "∞" : v}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function Board({ view, inst }) {
  return (
    <div className="board">
      {view.kind === "graph" ? <Graph g={inst} view={view} /> : <Grid view={view} />}
    </div>
  );
}
