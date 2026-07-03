function ConfidenceBadge({ row }) {
  if (row.kind === 'enrich') return <span className="badge badge-enrich">ENRICH</span>;
  return row.conf === 'high' ? <span className="badge badge-high">HIGH</span> : <span className="badge badge-medium">MEDIUM</span>;
}

export default ConfidenceBadge;
