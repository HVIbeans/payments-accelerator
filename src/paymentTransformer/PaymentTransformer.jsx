import { useState } from 'react';
import { ILLUS, SCENARIOS } from './data.js';
import BusinessAnalystTab from './BusinessAnalystTab.jsx';
import DeveloperTab from './DeveloperTab.jsx';
import QaTab from './QaTab.jsx';
import './PaymentTransformer.css';

function getCfg(scenarioId) {
  return SCENARIOS.find((s) => s.id === scenarioId);
}

function getDefaultSrc(cfg) {
  return cfg.live ? cfg.defaultSrc : ILLUS[cfg.id].src;
}

function getSrcFmt(cfg) {
  return cfg.live ? cfg.srcFmt : ILLUS[cfg.id].srcFmt;
}

function getTgtFmt(cfg) {
  return cfg.live ? cfg.tgtFmt : ILLUS[cfg.id].tgtFmt;
}

function PaymentTransformer() {
  const [scenarioId, setScenarioId] = useState('1.1');
  const [activeTab, setActiveTab] = useState('ba');
  const [srcText, setSrcText] = useState(() => getDefaultSrc(getCfg('1.1')));
  const [run, setRun] = useState(null);

  const cfg = getCfg(scenarioId);

  const handleScenarioChange = (e) => {
    const nextCfg = getCfg(e.target.value);
    setScenarioId(nextCfg.id);
    setSrcText(getDefaultSrc(nextCfg));
    setRun(null);
  };

  const runMapping = () => {
    let rows, output;
    if (cfg.live) {
      const f = cfg.parser(srcText);
      rows = cfg.rowsFn(f);
      output = cfg.outFn(f);
    } else {
      const cfgIllus = ILLUS[cfg.id];
      rows = cfgIllus.rows.map((r) => ({ ...r }));
      output = cfgIllus.out;
    }
    rows = rows.map((r, i) => ({ ...r, id: i, baStatus: 'pending', qaStatus: 'pending' }));
    setRun({ scenarioId: cfg.id, live: cfg.live, tgtFmt: getTgtFmt(cfg), rows, output });
  };

  const handleSetBaStatus = (id, status) => {
    setRun((prev) => ({
      ...prev,
      rows: prev.rows.map((r) => (r.id === id ? { ...r, baStatus: r.baStatus === status ? 'pending' : status } : r)),
    }));
  };

  const handleSetQaStatus = (id, status) => {
    setRun((prev) => ({
      ...prev,
      rows: prev.rows.map((r) => (r.id === id ? { ...r, qaStatus: r.qaStatus === status ? 'pending' : status } : r)),
    }));
  };

  return (
    <>
      <header>
        <div className="logo">
          Payment Message <span>Transformer</span>
        </div>
        <div className="internal-badge">INTERNAL ACCELERATOR</div>
        <div className="standard-badge">Standard 005 ⇄ ISO 20022</div>
        <div className="subtitle">ISO 20022 migration workspace for ACSS / AFT &nbsp;|&nbsp; Business Analyst · Developer · QA</div>
      </header>

      <div className="narrative">
        Standard 005 is being phased out under Payments Canada's ISO 20022 migration for ACSS / AFT (Coexistence phase — no confirmed full retirement date yet). This accelerator turns each of the <b>9 in-scope use cases</b> from the payments scope review into a confidence-scored mapping that Business Analysts, Developers, and QA can work from directly, without re-deriving the field logic three separate times.
      </div>

      <div className="wrap">
        {/* ── MIGRATION READINESS DASHBOARD ───────────────────────────────── */}
        <div className="section-label">Migration readiness — ACSS / AFT program</div>

        <div className="dash">
          <div className="kpi">
            <div className="k-val accent">9</div>
            <div className="k-lbl">Use cases in scope</div>
            <div className="k-sub">Payments Scope review, Canada ACSS/AFT</div>
          </div>
          <div className="kpi">
            <div className="k-val accent">2</div>
            <div className="k-lbl">Live in this build</div>
            <div className="k-sub">1.1 and 2.2 — full parse &amp; transform</div>
          </div>
          <div className="kpi">
            <div className="k-val warn">7</div>
            <div className="k-lbl">Mapped, illustrative</div>
            <div className="k-sub">Sample mapping shown, parser not yet wired</div>
          </div>
          <div className="kpi">
            <div className="k-val">4</div>
            <div className="k-lbl">Use-case groups</div>
            <div className="k-sub">Inbound · Outbound · Returns · Reporting</div>
          </div>
          <div className="kpi">
            <div className="k-val accent" id="kpiAuto">
              78%
            </div>
            <div className="k-lbl">Auto-mapped, first pass</div>
            <div className="k-sub">Across the two live use cases</div>
          </div>
          <div className="kpi">
            <div className="k-val">Coexistence</div>
            <div className="k-lbl">Program phase</div>
            <div className="k-sub">Standard 005 + ISO 20022 run in parallel</div>
          </div>
        </div>

        <div className="dash-lower">
          <div className="card">
            <h3>Use case coverage by group</h3>
            <div className="bar-row">
              <span className="b-name">
                Inbound file processing <small>1.1, 1.2</small>
              </span>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: '75%' }}></div>
              </div>
              <span className="b-pct">1 of 2 live</span>
            </div>
            <div className="bar-row">
              <span className="b-name">
                Outbound conversion <small>2.1, 2.2</small>
              </span>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: '75%' }}></div>
              </div>
              <span className="b-pct">1 of 2 live</span>
            </div>
            <div className="bar-row">
              <span className="b-name">
                Returns &amp; reversals <small>3.1, 3.2, 3.3</small>
              </span>
              <div className="bar-track">
                <div className="bar-fill partial" style={{ width: '40%' }}></div>
              </div>
              <span className="b-pct">mapped only</span>
            </div>
            <div className="bar-row">
              <span className="b-name">
                Reporting &amp; maintenance <small>4.1, 4.2</small>
              </span>
              <div className="bar-track">
                <div className="bar-fill partial" style={{ width: '40%' }}></div>
              </div>
              <span className="b-pct">mapped only</span>
            </div>
            <p style={{ fontSize: '11px', color: '#90a3a5', marginTop: '8px', lineHeight: 1.5 }}>
              "Mapped only" use cases have a reviewed field-mapping table and a representative target sample, but no live parser wired into this build yet. They are shown so BA and QA can work the mapping now, ahead of development.
            </p>
          </div>

          <div className="card">
            <h3>First-pass confidence (live use cases)</h3>
            <div className="conf-split">
              <div className="conf-seg auto">
                <div className="cs-pct">78%</div>
                <div className="cs-lbl">
                  Auto-mapped
                  <br />
                  (BA reviews)
                </div>
              </div>
              <div className="conf-seg review">
                <div className="cs-pct">22%</div>
                <div className="cs-lbl">
                  Needs review
                  <br />
                  (enrichment / medium confidence)
                </div>
              </div>
            </div>
            <p style={{ fontSize: '11px', color: '#90a3a5', marginTop: '12px', lineHeight: 1.5 }}>
              Share of fields drafted with a high-confidence, cited rule versus fields that need a BA or SME decision — mostly legacy free-text fields and values with no Standard 005 source. Demonstration figure, not a program SLA.
            </p>
          </div>
        </div>

        {/* ── WORKSPACE ────────────────────────────────────────────────────── */}
        <div className="section-label">
          Mapping workspace<span className="illus">One engine, three role-based views</span>
        </div>

        <div className="workspace">
          <div className="ws-controls">
            <label className="corridor-label" htmlFor="scenarioSelect">
              Use case:
            </label>
            <select className="sel" id="scenarioSelect" value={scenarioId} onChange={handleScenarioChange}>
              {SCENARIOS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                  {s.live ? '' : '  (illustrative)'}
                </option>
              ))}
            </select>
            <span className={`live-tag ${cfg.live ? 'on' : 'off'}`}>{cfg.live ? 'LIVE' : 'ILLUSTRATIVE'}</span>
            <button className="btn-map" onClick={runMapping}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="9 18 15 12 9 6" />
              </svg>
              Run Mapping
            </button>
          </div>
          <p className="ws-note">
            {cfg.live
              ? 'This use case is fully live — edit the source sample and re-run to see the mapping and output update.'
              : 'This use case is mapped but not yet wired to a live parser. The sample source, mapping table, and output below are fixed reference examples for BA and QA to work from.'}
          </p>

          <div className="src-panel">
            <div className="src-head">
              <b>Source message</b>
              <span className="fmt-tag">{getSrcFmt(cfg)}</span>
            </div>
            <textarea id="srcInput" spellCheck="false" value={srcText} onChange={(e) => setSrcText(e.target.value)} />
          </div>

          <div className="tabbar">
            <button className={`tab-btn ${activeTab === 'ba' ? 'active' : ''}`} onClick={() => setActiveTab('ba')}>
              Business Analyst
            </button>
            <button className={`tab-btn ${activeTab === 'dev' ? 'active' : ''}`} onClick={() => setActiveTab('dev')}>
              Developer
            </button>
            <button className={`tab-btn ${activeTab === 'qa' ? 'active' : ''}`} onClick={() => setActiveTab('qa')}>
              QA
            </button>
          </div>

          <div id="tabContent">
            {!run ? (
              <div className="placeholder">
                <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#c3d2d3" strokeWidth="1.5">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14,2 14,8 20,8" />
                </svg>
                <p>Run the mapping to see the Business Analyst, Developer, and QA views.</p>
              </div>
            ) : activeTab === 'ba' ? (
              <BusinessAnalystTab run={run} onSetBaStatus={handleSetBaStatus} />
            ) : activeTab === 'dev' ? (
              <DeveloperTab run={run} />
            ) : (
              <QaTab run={run} srcText={srcText} onSetQaStatus={handleSetQaStatus} />
            )}
          </div>
        </div>
      </div>

      <footer className="appfoot">Payment Message Transformer — internal ISO 20022 migration accelerator. Built by InfoBeans.</footer>
    </>
  );
}

export default PaymentTransformer;
