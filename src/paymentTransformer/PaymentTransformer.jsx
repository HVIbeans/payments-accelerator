import { useState } from 'react';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import LinearProgress from '@mui/material/LinearProgress';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import { brand } from '../theme.js';
import { ILLUS, SCENARIOS } from './data.js';
import BusinessAnalystTab from './BusinessAnalystTab.jsx';
import DeveloperTab from './DeveloperTab.jsx';
import QaTab from './QaTab.jsx';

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

const KPIS = [
  { val: '9', label: 'Use cases in scope', sub: 'Payments Scope review, Canada ACSS/AFT', color: 'primary.main' },
  { val: '2', label: 'Live in this build', sub: '1.1 and 2.2 — full parse & transform', color: 'primary.main' },
  { val: '7', label: 'Mapped, illustrative', sub: 'Sample mapping shown, parser not yet wired', color: 'warning.main' },
  { val: '4', label: 'Use-case groups', sub: 'Inbound · Outbound · Returns · Reporting', color: 'text.primary' },
  { val: '78%', label: 'Auto-mapped, first pass', sub: 'Across the two live use cases', color: 'primary.main' },
  { val: 'Coexistence', label: 'Program phase', sub: 'Standard 005 + ISO 20022 run in parallel', color: 'text.primary' },
];

const COVERAGE_BARS = [
  { name: 'Inbound file processing', tag: '1.1, 1.2', pct: 75, partial: false, label: '1 of 2 live' },
  { name: 'Outbound conversion', tag: '2.1, 2.2', pct: 75, partial: false, label: '1 of 2 live' },
  { name: 'Returns & reversals', tag: '3.1, 3.2, 3.3', pct: 40, partial: true, label: 'mapped only' },
  { name: 'Reporting & maintenance', tag: '4.1, 4.2', pct: 40, partial: true, label: 'mapped only' },
];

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
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="static" elevation={2} sx={{ bgcolor: brand.headerBg, color: brand.headerText }}>
        <Toolbar sx={{ gap: 2, flexWrap: 'wrap', py: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, letterSpacing: '-0.3px' }}>
            Payment Message{' '}
            <Box component="span" sx={{ color: brand.logoAccent }}>
              Transformer
            </Box>
          </Typography>
          <Chip label="INTERNAL ACCELERATOR" size="small" sx={{ bgcolor: brand.internalBadgeBg, color: brand.internalBadgeText, fontWeight: 700, letterSpacing: '0.5px' }} />
          <Chip label="Standard 005 ⇄ ISO 20022" size="small" sx={{ bgcolor: brand.standardBadgeBg, color: brand.standardBadgeText, fontWeight: 600, letterSpacing: '0.5px' }} />
          <Typography variant="caption" sx={{ ml: 'auto', textAlign: 'right', color: brand.subtitleText }}>
            ISO 20022 migration workspace for ACSS / AFT &nbsp;|&nbsp; Business Analyst · Developer · QA
          </Typography>
        </Toolbar>
      </AppBar>

      <Box sx={{ bgcolor: brand.narrativeBg, color: brand.narrativeText, px: 4, py: 1.5 }}>
        <Typography variant="body2">
          Standard 005 is being phased out under Payments Canada's ISO 20022 migration for ACSS / AFT (Coexistence phase — no confirmed full retirement date yet). This accelerator turns each of the{' '}
          <Box component="b" sx={{ color: '#ffffff' }}>9 in-scope use cases</Box> from the payments scope review into a confidence-scored mapping that Business Analysts, Developers, and QA can work from directly, without re-deriving the field logic three separate times.
        </Typography>
      </Box>

      <Container maxWidth="xl" sx={{ py: 3 }}>
        {/* ── MIGRATION READINESS DASHBOARD ───────────────────────────────── */}
        <Typography variant="overline" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
          Migration readiness — ACSS / AFT program
        </Typography>

        <Grid container spacing={1.5} sx={{ mb: 1.5 }}>
          {KPIS.map((k) => (
            <Grid key={k.label} size={{ xs: 6, md: 2 }} sx={{ display: 'flex' }}>
              <Card variant="outlined" sx={{ boxShadow: '0 1px 3px rgba(15, 45, 50, 0.08)', display: 'flex', flexDirection: 'column', width: '100%' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h5" fontWeight={800} color={k.color}>{k.val}</Typography>
                  <Typography variant="body2" fontWeight={600} color="text.secondary">{k.label}</Typography>
                  <Typography variant="caption" color="text.disabled">{k.sub}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Grid container spacing={1.5} sx={{ mb: 3 }}>
          <Grid size={{ xs: 12, md: 7 }}>
            <Card variant="outlined" sx={{ height: '100%', boxShadow: '0 1px 3px rgba(15, 45, 50, 0.08)' }}>
              <CardContent>
                <Typography variant="subtitle2" textTransform="uppercase" sx={{ mb: 2 }}>Use case coverage by group</Typography>
                <Stack spacing={1.5}>
                  {COVERAGE_BARS.map((b) => (
                    <Stack key={b.name} direction="row" spacing={1.5} alignItems="center">
                      <Box sx={{ width: 210, flexShrink: 0 }}>
                        <Typography variant="body2" fontWeight={600} noWrap>{b.name}</Typography>
                        <Typography variant="caption" color="text.disabled" display="block">{b.tag}</Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={b.pct}
                        sx={{
                          flex: 1,
                          height: 14,
                          borderRadius: 5,
                          bgcolor: '#edf2f2',
                          '& .MuiLinearProgress-bar': {
                            borderRadius: 5,
                            background: b.partial ? 'linear-gradient(90deg, #d1a13a, #b8842a)' : 'linear-gradient(90deg, #1a8f84, #0d6b62)',
                          },
                        }}
                      />
                      <Typography variant="caption" fontWeight={700} sx={{ width: 90, textAlign: 'right' }}>{b.label}</Typography>
                    </Stack>
                  ))}
                </Stack>
                <Typography variant="caption" color="text.disabled" display="block" sx={{ mt: 1.5 }}>
                  "Mapped only" use cases have a reviewed field-mapping table and a representative target sample, but no live parser wired into this build yet. They are shown so BA and QA can work the mapping now, ahead of development.
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 5 }}>
            <Card variant="outlined" sx={{ height: '100%', boxShadow: '0 1px 3px rgba(15, 45, 50, 0.08)' }}>
              <CardContent>
                <Typography variant="subtitle2" textTransform="uppercase" sx={{ mb: 2 }}>First-pass confidence (live use cases)</Typography>
                <Grid container spacing={1.5}>
                  <Grid size={6}>
                    <Paper variant="outlined" sx={{ bgcolor: 'success.light', border: 'none', p: 1.5, textAlign: 'center' }}>
                      <Typography variant="h5" fontWeight={800} color="success.dark">78%</Typography>
                      <Typography variant="caption" fontWeight={600} color="text.secondary">Auto-mapped<br />(BA reviews)</Typography>
                    </Paper>
                  </Grid>
                  <Grid size={6}>
                    <Paper variant="outlined" sx={{ bgcolor: 'warning.light', border: 'none', p: 1.5, textAlign: 'center' }}>
                      <Typography variant="h5" fontWeight={800} color="warning.dark">22%</Typography>
                      <Typography variant="caption" fontWeight={600} color="text.secondary">Needs review<br />(enrichment / medium confidence)</Typography>
                    </Paper>
                  </Grid>
                </Grid>
                <Typography variant="caption" color="text.disabled" display="block" sx={{ mt: 1.5 }}>
                  Share of fields drafted with a high-confidence, cited rule versus fields that need a BA or SME decision — mostly legacy free-text fields and values with no Standard 005 source. Demonstration figure, not a program SLA.
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* ── WORKSPACE ────────────────────────────────────────────────────── */}
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1.5 }}>
          <Typography variant="overline" color="text.secondary">Mapping workspace</Typography>
          <Chip label="One engine, three role-based views" size="small" sx={{ bgcolor: 'warning.light', color: 'warning.dark', fontWeight: 600 }} />
        </Stack>

        <Paper variant="outlined" sx={{ boxShadow: '0 1px 3px rgba(15, 45, 50, 0.08)' }}>
          <Stack direction="row" alignItems="center" spacing={2} flexWrap="wrap" sx={{ p: 2, bgcolor: '#f7fafa', borderBottom: 1, borderColor: 'divider' }}>
            <FormControl size="small" sx={{ minWidth: 320 }}>
              <InputLabel id="scenarioSelectLabel">Use case</InputLabel>
              <Select labelId="scenarioSelectLabel" label="Use case" id="scenarioSelect" value={scenarioId} onChange={handleScenarioChange}>
                {SCENARIOS.map((s) => (
                  <MenuItem key={s.id} value={s.id}>
                    {s.label}
                    {s.live ? '' : '  (illustrative)'}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Chip
              label={cfg.live ? 'LIVE' : 'ILLUSTRATIVE'}
              size="small"
              sx={cfg.live ? { bgcolor: 'success.light', color: 'success.dark', fontWeight: 700 } : { bgcolor: 'warning.light', color: 'warning.dark', fontWeight: 700 }}
            />
            <Button variant="contained" color="primary" endIcon={<PlayArrowIcon />} onClick={runMapping} sx={{ ml: 'auto' }}>
              Run Mapping
            </Button>
          </Stack>
          <Typography variant="caption" color="text.disabled" sx={{ display: 'block', px: 2, pt: 1 }}>
            {cfg.live
              ? 'This use case is fully live — edit the source sample and re-run to see the mapping and output update.'
              : 'This use case is mapped but not yet wired to a live parser. The sample source, mapping table, and output below are fixed reference examples for BA and QA to work from.'}
          </Typography>

          <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
            <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
              <Typography variant="subtitle2" textTransform="uppercase">Source message</Typography>
              <Chip label={getSrcFmt(cfg)} size="small" sx={{ bgcolor: 'primary.light', color: 'primary.dark', fontWeight: 600 }} />
            </Stack>
            <TextField
              id="srcInput"
              value={srcText}
              onChange={(e) => setSrcText(e.target.value)}
              fullWidth
              multiline
              minRows={6}
              maxRows={12}
              spellCheck={false}
              slotProps={{ input: { sx: { fontFamily: 'monospace', fontSize: 12, bgcolor: '#fbfdfd' } } }}
            />
          </Box>

          <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)} sx={{ px: 2, borderBottom: 1, borderColor: 'divider' }}>
            <Tab label="Business Analyst" value="ba" sx={{ fontWeight: 700 }} />
            <Tab label="Developer" value="dev" sx={{ fontWeight: 700 }} />
            <Tab label="QA" value="qa" sx={{ fontWeight: 700 }} />
          </Tabs>

          <Box sx={{ p: 2.5 }}>
            {!run ? (
              <Stack alignItems="center" justifyContent="center" spacing={1.5} sx={{ py: 8, color: 'text.disabled', textAlign: 'center' }}>
                <InsertDriveFileOutlinedIcon sx={{ fontSize: 44 }} />
                <Typography variant="body2">Run the mapping to see the Business Analyst, Developer, and QA views.</Typography>
              </Stack>
            ) : activeTab === 'ba' ? (
              <BusinessAnalystTab run={run} onSetBaStatus={handleSetBaStatus} />
            ) : activeTab === 'dev' ? (
              <DeveloperTab run={run} />
            ) : (
              <QaTab run={run} srcText={srcText} onSetQaStatus={handleSetQaStatus} />
            )}
          </Box>
        </Paper>
      </Container>

      <Typography variant="caption" color="text.disabled" align="center" sx={{ display: 'block', py: 3 }}>
        Payment Message Transformer — internal ISO 20022 migration accelerator. Built by InfoBeans.
      </Typography>
    </Box>
  );
}

export default PaymentTransformer;
