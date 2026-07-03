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
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import ButtonGroup from '@mui/material/ButtonGroup';
import Button from '@mui/material/Button';
import ConfidenceBadge from './ConfidenceBadge.jsx';

function rowSx(r) {
  if (r.kind === 'enrich') return { borderLeft: 3, borderColor: 'secondary.main', bgcolor: '#f8f6fd' };
  return { bgcolor: r.conf === 'high' ? '#f4faf8' : '#fffaf0' };
}

function QaTab({ run, srcText, onSetQaStatus }) {
  const needsReview = run.rows.filter((r) => r.kind === 'enrich' || r.conf === 'medium');
  const passCount = run.rows.filter((r) => r.qaStatus === 'pass').length;
  const failCount = run.rows.filter((r) => r.qaStatus === 'fail').length;

  return (
    <Stack spacing={2}>
      {run.live ? (
        <Alert severity="info" sx={{ bgcolor: 'primary.light', color: '#0a4a44' }}>Before/after comparison for the live run. Medium-confidence and enrichment fields need manual verification.</Alert>
      ) : (
        <Alert severity="warning">Illustrative use case — use this checklist to plan QA coverage ahead of a live parser.</Alert>
      )}
      <Stack direction="row" spacing={3} sx={{ bgcolor: '#f1f5f5', borderRadius: 1, px: 2, py: 1 }}>
        <Typography variant="body2" fontWeight={600}>{run.rows.length} fields</Typography>
        <Typography variant="body2" fontWeight={600} color="warning.main">{needsReview.length} need manual verification</Typography>
        <Typography variant="body2" fontWeight={600} color="success.main">{passCount} passed</Typography>
        <Typography variant="body2" fontWeight={600} color="error.main">{failCount} failed</Typography>
      </Stack>
      <Grid container spacing={2}>
        <Grid size={6}>
          <Typography variant="overline" color="text.secondary">Source message</Typography>
          <Box component="pre" sx={{ border: 1, borderColor: 'divider', borderRadius: 1, p: 1.25, fontSize: 10.5, lineHeight: 1.5, maxHeight: 220, overflow: 'auto', whiteSpace: 'pre-wrap', wordBreak: 'break-all', m: 0, bgcolor: '#fbfdfd' }}>
            {srcText}
          </Box>
        </Grid>
        <Grid size={6}>
          <Typography variant="overline" color="text.secondary">Transformed output</Typography>
          <Box component="pre" sx={{ border: 1, borderColor: 'divider', borderRadius: 1, p: 1.25, fontSize: 10.5, lineHeight: 1.5, maxHeight: 220, overflow: 'auto', whiteSpace: 'pre-wrap', wordBreak: 'break-all', m: 0, bgcolor: '#fbfdfd' }}>
            {run.output}
          </Box>
        </Grid>
      </Grid>
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: '#f1f5f5' }}>
              <TableCell sx={{ fontWeight: 700, fontSize: 10.5, textTransform: 'uppercase', color: 'text.secondary' }}>Target field</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: 10.5, textTransform: 'uppercase', color: 'text.secondary' }}>Expected value</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: 10.5, textTransform: 'uppercase', color: 'text.secondary' }}>Confidence</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: 10.5, textTransform: 'uppercase', color: 'text.secondary' }}>Verification</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: 10.5, textTransform: 'uppercase', color: 'text.secondary' }}>Result</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {run.rows.map((r) => {
              const needsVerify = r.kind === 'enrich' || r.conf === 'medium';
              return (
                <TableRow key={r.id} sx={rowSx(r)}>
                  <TableCell>
                    <Typography variant="body2" fontFamily="monospace" color="text.secondary">{r.tgt}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontFamily="monospace">{r.value}</Typography>
                  </TableCell>
                  <TableCell>
                    <ConfidenceBadge row={r} />
                  </TableCell>
                  <TableCell>
                    {needsVerify ? (
                      <Chip label="VERIFY" size="small" sx={{ fontWeight: 700, bgcolor: 'warning.light', color: 'warning.dark' }} />
                    ) : (
                      <Chip label="OK" size="small" sx={{ fontWeight: 700, bgcolor: 'success.light', color: 'success.dark' }} />
                    )}
                  </TableCell>
                  <TableCell>
                    <ButtonGroup size="small" variant="outlined">
                      <Button color="success" variant={r.qaStatus === 'pass' ? 'contained' : 'outlined'} onClick={() => onSetQaStatus(r.id, 'pass')}>
                        Pass
                      </Button>
                      <Button color="error" variant={r.qaStatus === 'fail' ? 'contained' : 'outlined'} onClick={() => onSetQaStatus(r.id, 'fail')}>
                        Fail
                      </Button>
                    </ButtonGroup>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Stack>
  );
}

export default QaTab;
