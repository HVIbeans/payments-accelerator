import ConfidenceBadge from './ConfidenceBadge.jsx';

function BusinessAnalystTab({ run, onSetBaStatus }) {
  const accepted = run.rows.filter((r) => r.baStatus === 'accepted').length;
  const rejected = run.rows.filter((r) => r.baStatus === 'rejected').length;
  const flagged = run.rows.filter((r) => r.baStatus === 'flagged').length;

  return (
    <>
      {run.live ? (
        <div className="scenario-banner live">This mapping was generated live from the source message in the editor above. Accept, reject, or flag each rule below.</div>
      ) : (
        <div className="scenario-banner illus">Illustrative use case — this mapping table is a fixed reference sample, not generated from the text above. Use it to validate the field logic ahead of development.</div>
      )}
      <div className="status-strip">
        <span>{run.rows.length} fields</span>
        <span className="ok">{accepted} accepted</span>
        <span className="bad">{rejected} rejected</span>
        <span className="warn">{flagged} flagged for review</span>
      </div>
      <table className="map-table">
        <thead>
          <tr>
            <th>Source field</th>
            <th>Target field</th>
            <th>Sample value</th>
            <th>Confidence &amp; rationale</th>
            <th>Markup</th>
          </tr>
        </thead>
        <tbody>
          {run.rows.map((r) => {
            const trClass = r.kind === 'enrich' ? 'kind-enrich' : r.conf === 'high' ? 'conf-high' : 'conf-medium';
            return (
              <tr key={r.id} className={trClass}>
                <td>{r.src === '(none)' ? <span className="src-field none">no source</span> : <span className="src-field">{r.src}</span>}</td>
                <td>
                  <span className="tgt-field">{r.tgt}</span>
                </td>
                <td>
                  <span className="value-cell">{r.value}</span>
                </td>
                <td>
                  <ConfidenceBadge row={r} />
                  <div className="reason-text">{r.reason}</div>
                </td>
                <td>
                  <div className="markup-btns">
                    <button className={`mk-btn accept ${r.baStatus === 'accepted' ? 'active' : ''}`} onClick={() => onSetBaStatus(r.id, 'accepted')}>
                      Accept
                    </button>
                    <button className={`mk-btn reject ${r.baStatus === 'rejected' ? 'active' : ''}`} onClick={() => onSetBaStatus(r.id, 'rejected')}>
                      Reject
                    </button>
                    <button className={`mk-btn flag ${r.baStatus === 'flagged' ? 'active' : ''}`} onClick={() => onSetBaStatus(r.id, 'flagged')}>
                      Flag
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}

export default BusinessAnalystTab;
