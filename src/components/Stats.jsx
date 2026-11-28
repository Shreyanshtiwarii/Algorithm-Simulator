export default function Stats({ algo, s, n }) {
  const ops =
    algo.cat === "sort" ? [["Comparisons", s.cmp], ["Swaps", s.swp], ["Writes", s.wr], ["Steps", s.steps]]
    : algo.cat === "search" ? [["Comparisons", s.cmp], ["Steps", s.steps], ["n", n]]
    : [["Operations", s.cmp], ["Steps", s.steps]];
  return (
    <section className="stats">
      <div className="counters">
        {ops.map(([k, v]) => (<div key={k}><b>{v}</b><small>{k}</small></div>))}
      </div>
      <table>
        <thead><tr><th>Best</th><th>Average</th><th>Worst</th><th>Space</th></tr></thead>
        <tbody><tr>
          <td>O({algo.best})</td><td>O({algo.avg})</td><td>O({algo.worst})</td><td>O({algo.space})</td>
        </tr></tbody>
      </table>
      <p className="desc">{algo.desc}</p>
    </section>
  );
}
