import { useState } from 'react';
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
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ConfidenceBadge from './ConfidenceBadge.jsx';
import { brand } from '../theme.js';

function rowSx(r) {
  if (r.kind === 'enrich') return { borderLeft: 3, borderColor: 'secondary.main', bgcolor: '#f8f6fd' };
  return { bgcolor: r.conf === 'high' ? '#f4faf8' : '#fffaf0' };
}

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
    <Stack spacing={2}>
      {run.live ? (
        <Alert severity="info" sx={{ bgcolor: 'primary.light', color: '#0a4a44' }}>Rule list generated from the live mapping run. Each row is ready to translate into transformation code.</Alert>
      ) : (
        <Alert severity="warning">Illustrative use case — rule list is a fixed reference sample pending a live parser.</Alert>
      )}
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: '#f1f5f5' }}>
              <TableCell sx={{ fontWeight: 700, fontSize: 10.5, textTransform: 'uppercase', color: 'text.secondary' }}>Rule ID</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: 10.5, textTransform: 'uppercase', color: 'text.secondary' }}>Source</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: 10.5, textTransform: 'uppercase', color: 'text.secondary' }}>Target</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: 10.5, textTransform: 'uppercase', color: 'text.secondary' }}>Confidence</TableCell>
              <TableCell sx={{ fontWeight: 700, fontSize: 10.5, textTransform: 'uppercase', color: 'text.secondary' }}>Transform logic</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {run.rows.map((r) => {
              const logic = r.kind === 'enrich' ? `derive(target: "${r.tgt}") // no source field — ${r.reason}` : `map(source: "${r.src}", target: "${r.tgt}")`;
              return (
                <TableRow key={r.id} sx={rowSx(r)}>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">{r.rule}</Typography>
                  </TableCell>
                  <TableCell>
                    {r.src === '(none)' ? (
                      <Typography variant="body2" color="text.disabled">—</Typography>
                    ) : (
                      <Typography variant="body2" fontFamily="monospace" fontWeight={700} sx={{ color: '#0a5f75' }}>{r.src}</Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontFamily="monospace" color="text.secondary">{r.tgt}</Typography>
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <ConfidenceBadge row={r} />
                      <Typography variant="body2" fontWeight={800} color={r.conf === 'high' ? 'success.main' : 'warning.main'}>{r.score}%</Typography>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Box component="code" sx={{ fontFamily: 'monospace', fontSize: 10.5, color: 'text.secondary', bgcolor: '#f4f7f7', px: 0.75, py: 0.5, borderRadius: 1, display: 'block' }}>
                      {logic}
                    </Box>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
      <Stack direction="row" alignItems="center" spacing={2}>
        <Typography variant="subtitle2" textTransform="uppercase">Generated {run.tgtFmt} output</Typography>
        <Button
          size="small"
          variant="outlined"
          onClick={handleCopy}
          sx={{
            ml: 'auto',
            bgcolor: brand.copyBtnBg,
            color: copied ? brand.copiedColor : brand.copyBtnText,
            borderColor: copied ? brand.copiedColor : brand.copyBtnBorder,
            '&:hover': { bgcolor: brand.copyBtnBg, borderColor: copied ? brand.copiedColor : brand.copyBtnBorder },
          }}
        >
          {copied ? 'Copied' : 'Copy'}
        </Button>
      </Stack>
      <Box component="pre" sx={{ bgcolor: brand.codeBg, color: brand.codeText, p: 2, borderRadius: 1, fontSize: 11, lineHeight: 1.65, overflowX: 'auto', whiteSpace: 'pre' }}>
        {run.output}
      </Box>
    </Stack>
  );
}

export default DeveloperTab;
