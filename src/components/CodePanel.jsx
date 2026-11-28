import { getCode } from "../algorithms/code.js";
const LANGS = [["cpp", "C++"], ["java", "Java"], ["py", "Python"]];

export default function CodePanel({ algo, lang, setLang, tag, onLine }) {
  const { lines, exact } = getCode(algo, lang);
  return (
    <div className="code">
      <div className="tabs">
        {LANGS.map(([k, n]) => (<button key={k} className={k === lang ? "on" : ""} onClick={() => setLang(k)}>{n}</button>))}
      </div>
      {!exact && <p className="note">Is algorithm ka C++/Java/Python code abhi add nahi hua. Neeche JavaScript code hai jo app me actually chal raha hai.</p>}
      {exact && <p className="note">Highlighted lines par click karo: wahi action wale agle step par jump hoga.</p>}
      <pre>
        {lines.map((l, i) => (
          <div key={i} className={"ln" + (l.tag ? " click" : "") + (tag && l.tag === tag ? " on" : "")} onClick={() => l.tag && onLine(l.tag)}>
            <i>{i + 1}</i><code>{l.text || " "}</code>
          </div>
        ))}
      </pre>
    </div>
  );
}
