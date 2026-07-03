import Chip from '@mui/material/Chip';

const sx = { fontWeight: 700, letterSpacing: '0.3px' };

function ConfidenceBadge({ row }) {
  if (row.kind === 'enrich') return <Chip label="ENRICH" size="small" sx={{ ...sx, bgcolor: 'secondary.light', color: 'secondary.dark' }} />;
  return row.conf === 'high' ? (
    <Chip label="HIGH" size="small" sx={{ ...sx, bgcolor: 'success.light', color: 'success.dark' }} />
  ) : (
    <Chip label="MEDIUM" size="small" sx={{ ...sx, bgcolor: 'warning.light', color: 'warning.dark' }} />
  );
}

export default ConfidenceBadge;
