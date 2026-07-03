import ConfidenceBadge from './ConfidenceBadge.jsx';

function QaTab({ run, srcText, onSetQaStatus }) {
  const needsReview = run.rows.filter((r) => r.kind === 'enrich' || r.conf === 'medium');
  const passCount = run.rows.filter((r) => r.qaStatus === 'pass').length;
  const failCount = run.rows.filter((r) => r.qaStatus === 'fail').length;

  return (
    <>
      {run.live ? (
        <div className="scenario-banner live">Before/after comparison for the live run. Medium-confidence and enrichment fields need manual verification.</div>
      ) : (
        <div className="scenario-banner illus">Illustrative use case — use this checklist to plan QA coverage ahead of a live parser.</div>
      )}
      <div className="status-strip">
        <span>{run.rows.length} fields</span>
        <span className="warn">{needsReview.length} need manual verification</span>
        <span className="ok">{passCount} passed</span>
        <span className="bad">{failCount} failed</span>
      </div>
      <div className="qa-columns">
        <div className="qa-col">
          <h4>Source message</h4>
          <pre>{srcText}</pre>
        </div>
        <div className="qa-col">
          <h4>Transformed output</h4>
          <pre>{run.output}</pre>
        </div>
      </div>
      <table className="map-table">
        <thead>
          <tr>
            <th>Target field</th>
            <th>Expected value</th>
            <th>Confidence</th>
            <th>Verification</th>
            <th>Result</th>
          </tr>
        </thead>
        <tbody>
          {run.rows.map((r) => {
            const trClass = r.kind === 'enrich' ? 'kind-enrich' : r.conf === 'high' ? 'conf-high' : 'conf-medium';
            const needsVerify = r.kind === 'enrich' || r.conf === 'medium';
            return (
              <tr key={r.id} className={trClass}>
                <td>
                  <span className="tgt-field">{r.tgt}</span>
                </td>
                <td>
                  <span className="value-cell">{r.value}</span>
                </td>
                <td>
                  <ConfidenceBadge row={r} />
                </td>
                <td>{needsVerify ? <span className="badge badge-medium">VERIFY</span> : <span className="badge badge-high">OK</span>}</td>
                <td>
                  <div className="qa-btns">
                    <button className={`mk-btn pass ${r.qaStatus === 'pass' ? 'active' : ''}`} onClick={() => onSetQaStatus(r.id, 'pass')}>
                      Pass
                    </button>
                    <button className={`mk-btn fail ${r.qaStatus === 'fail' ? 'active' : ''}`} onClick={() => onSetQaStatus(r.id, 'fail')}>
                      Fail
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

export default QaTab;
