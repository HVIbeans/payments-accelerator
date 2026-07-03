import { useState } from 'react';
import ConfidenceBadge from './ConfidenceBadge.jsx';

function DeveloperTab({ run }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(run.output).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <>
      {run.live ? (
        <div className="scenario-banner live">Rule list generated from the live mapping run. Each row is ready to translate into transformation code.</div>
      ) : (
        <div className="scenario-banner illus">Illustrative use case — rule list is a fixed reference sample pending a live parser.</div>
      )}
      <table className="map-table">
        <thead>
          <tr>
            <th>Rule ID</th>
            <th>Source</th>
            <th>Target</th>
            <th>Confidence</th>
            <th>Transform logic</th>
          </tr>
        </thead>
        <tbody>
          {run.rows.map((r) => {
            const trClass = r.kind === 'enrich' ? 'kind-enrich' : r.conf === 'high' ? 'conf-high' : 'conf-medium';
            const logic = r.kind === 'enrich' ? `derive(target: "${r.tgt}") // no source field — ${r.reason}` : `map(source: "${r.src}", target: "${r.tgt}")`;
            return (
              <tr key={r.id} className={trClass}>
                <td>
                  <span className="rule-text">{r.rule}</span>
                </td>
                <td>{r.src === '(none)' ? <span className="src-field none">—</span> : <span className="src-field">{r.src}</span>}</td>
                <td>
                  <span className="tgt-field">{r.tgt}</span>
                </td>
                <td>
                  <ConfidenceBadge row={r} /> <span className={`score-pct ${r.conf === 'high' ? 'score-high' : 'score-medium'}`}>{r.score}%</span>
                </td>
                <td>
                  <span className="dev-rule-code">{logic}</span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="out-head">
        <b>Generated {run.tgtFmt} output</b>
        <button className={`copy-btn ${copied ? 'copied' : ''}`} onClick={handleCopy}>
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="out-code">{run.output}</pre>
    </>
  );
}

export default DeveloperTab;
