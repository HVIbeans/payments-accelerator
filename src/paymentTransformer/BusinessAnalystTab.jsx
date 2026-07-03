import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import ButtonGroup from '@mui/material/ButtonGroup';
import Button from '@mui/material/Button';
import ConfidenceBadge from './ConfidenceBadge.jsx';

function rowSx(r) {
  if (r.kind === 'enrich') return { borderLeft: 3, borderColor: 'secondary.main', bgcolor: '#f8f6fd' };
  return { bgcolor: r.conf === 'high' ? '#f4faf8' : '#fffaf0' };
}

function BusinessAnalystTab({ run, onSetBaStatus }) {
  const accepted = run.rows.filter((r) => r.baStatus === 'accepted').length;
  const rejected = run.rows.filter((r) => r.baStatus === 'rejected').length;
  const flagged = run.rows.filter((r) => r.baStatus === 'flagged').length;

  return (
    <Stack spacing={2}>
      {run.live ? (
        <Alert severity="info" sx={{ bgcolor: 'primary.light', color: '#0a4a44' }}>This mapping was generated live from the source message in the editor above. Accept, reject, or flag each rule below.</Alert>
      ) : (
        <Alert severity="warning">Illustrative use case — this mapping table is a fixed reference sample, not generated from the text above. Use it to validate the field logic ahead of development.</Alert>
      )}
      <Stack direction="row" spacing={3} sx={{ bgcolor: '#f1f5f5', borderRadius: 1, px: 2, py: 1 }}>
        <Typography variant="body2" fontWeight={600}>{run.rows.length} fields</Typography>
        <Typography variant="body2" fontWeight={600} color="success.main">{accepted} accepted</Typography>
        <Typography variant="body2" fontWeight={600} color="error.main">{rejected} rejected</Typography>
        <Typography variant="body2" fontWeight={600} color="warning.main">{flagged} flagged for review</Typography>
      </Stack>
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: '#f1f5f5' }}>
              <TableCell sx={{ fontWeight: 700, fontSize: 10.5, textTransform: 'uppercase', color: 'text.secondary' }}>Source field</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: 10.5, textTransform: 'uppercase', color: 'text.secondary' }}>Target field</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: 10.5, textTransform: 'uppercase', color: 'text.secondary' }}>Sample value</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: 10.5, textTransform: 'uppercase', color: 'text.secondary' }}>Confidence &amp; rationale</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: 10.5, textTransform: 'uppercase', color: 'text.secondary' }}>Markup</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {run.rows.map((r) => (
              <TableRow key={r.id} sx={rowSx(r)}>
                <TableCell>
                  {r.src === '(none)' ? (
                    <Typography variant="body2" fontStyle="italic" color="text.disabled">no source</Typography>
                  ) : (
                    <Typography variant="body2" fontFamily="monospace" fontWeight={700} sx={{ color: '#0a5f75' }}>{r.src}</Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontFamily="monospace" color="text.secondary">{r.tgt}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontFamily="monospace">{r.value}</Typography>
                </TableCell>
                <TableCell>
                  <ConfidenceBadge row={r} />
                  <Typography variant="caption" display="block" fontStyle="italic" color="text.secondary" sx={{ mt: 0.5 }}>{r.reason}</Typography>
                </TableCell>
                <TableCell>
                  <ButtonGroup size="small" variant="outlined">
                    <Button color="success" variant={r.baStatus === 'accepted' ? 'contained' : 'outlined'} onClick={() => onSetBaStatus(r.id, 'accepted')}>
                      Accept
                    </Button>
                    <Button color="error" variant={r.baStatus === 'rejected' ? 'contained' : 'outlined'} onClick={() => onSetBaStatus(r.id, 'rejected')}>
                      Reject
                    </Button>
                    <Button color="warning" variant={r.baStatus === 'flagged' ? 'contained' : 'outlined'} onClick={() => onSetBaStatus(r.id, 'flagged')}>
                      Flag
                    </Button>
                  </ButtonGroup>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Stack>
  );
}

export default BusinessAnalystTab;
