// ═══ Helpers ════════════════════════════════════════════════════════════
export function esc(s) {
  return (s == null ? '' : String(s))
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function fmtAmountFromCents(centsStr) {
  const n = parseInt(centsStr, 10) || 0;
  return (n / 100).toFixed(2);
}

function std005DateToISO(d6) {
  if (!d6 || d6.trim().length < 6) return '';
  const yy = parseInt(d6.slice(1, 3), 10),
    ddd = parseInt(d6.slice(3, 6), 10);
  if (isNaN(yy) || isNaN(ddd)) return '';
  const dt = new Date(Date.UTC(2000 + yy, 0, 1));
  dt.setUTCDate(dt.getUTCDate() + ddd);
  return dt.toISOString().slice(0, 10);
}

function genUETR() {
  const h = '0123456789abcdef';
  let s = '';
  for (let i = 0; i < 8; i++) s += h[Math.floor(Math.random() * 16)];
  return s + '-1a2b-4c3d-8e4f-000000000000';
}

function mkRow(kind, src, tgt, value, conf, score, rule, reason, note, libSrc) {
  return { kind, src, tgt, value: value || '', conf, score, rule, reason: reason || '', note: note || '', libSrc: libSrc || 'reuse' };
}

function routing8(inst, branch) {
  return (inst || '').slice(-3) + (branch || '');
}

// ═══ Standard 005 parser ════════════════════════════════════════════════
export function parseStd005(raw) {
  const lines = raw.split(/\r?\n/);
  const aLine = lines.find((l) => l[0] === 'A');
  const dLine = lines.find((l) => l[0] === 'C' || l[0] === 'D');
  const f = { clientNumber: '', fcn: '', fileDate6: '', creDtTm: '' };
  if (aLine) {
    const a = aLine.padEnd(1464, ' ');
    f.clientNumber = a.slice(10, 20).trim();
    f.fcn = a.slice(20, 24).trim();
    f.fileDate6 = a.slice(24, 30);
    f.creDtTm = std005DateToISO(f.fileDate6) + 'T00:00:00';
  }
  if (dLine) {
    const d = dLine.padEnd(1464, ' ');
    f.recordType = d[0];
    const seg = d.slice(24, 264);
    f.txnCode = seg.slice(0, 3).trim();
    f.amountCents = seg.slice(3, 13);
    f.amount = fmtAmountFromCents(f.amountCents);
    f.dueDate6 = seg.slice(13, 19);
    f.dueDate = std005DateToISO(f.dueDate6);
    f.cpInst = seg.slice(19, 23).trim();
    f.cpBranch = seg.slice(23, 28).trim();
    f.cpAcct = seg.slice(28, 40).trim();
    f.itemTrace = seg.slice(40, 59).trim();
    f.cpShortName = seg.slice(59, 74).trim();
    f.cpLongName = seg.slice(74, 104).trim();
    f.sundry = seg.slice(104, 119).trim();
    f.originatorId = seg.slice(119, 129).trim();
    f.origShortName = seg.slice(129, 144).trim();
    f.origLongName = seg.slice(144, 174).trim();
    f.crossRef = seg.slice(174, 193).trim();
  }
  return f;
}

// ═══ pain.001 parser (reused pattern for the outbound-conversion direction) ══
export function parsePain001(xml) {
  const f = {};
  const g = (re) => {
    const m = xml.match(re);
    return m ? m[1].trim() : '';
  };
  const block = (tag) => {
    const m = xml.match(new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`));
    return m ? m[1] : '';
  };
  const agent = (blk) => {
    const bic = blk.match(/<BICFI>([^<]+)<\/BICFI>/);
    if (bic) return { type: 'BICFI', id: bic[1].trim() };
    const mmb = blk.match(/<MmbId>([^<]+)<\/MmbId>/);
    if (mmb) return { type: 'ClrSysMmbId', id: mmb[1].trim() };
    return { type: 'BICFI', id: '' };
  };
  const acct = (blk) => {
    const iban = blk.match(/<IBAN>([^<]+)<\/IBAN>/);
    if (iban) return { type: 'IBAN', id: iban[1].trim() };
    const othr = blk.match(/<Othr>\s*<Id>([^<]+)<\/Id>/);
    if (othr) return { type: 'Othr', id: othr[1].trim() };
    return { type: 'Othr', id: '' };
  };
  f.msgId = g(/<MsgId>([^<]+)<\/MsgId>/);
  f.creDtTm = g(/<CreDtTm>([^<]+)<\/CreDtTm>/);
  f.nbOfTxs = g(/<NbOfTxs>([^<]+)<\/NbOfTxs>/) || '1';
  f.initgPty = (block('InitgPty').match(/<Nm>([^<]+)<\/Nm>/) || [])[1] || '';
  f.reqdExctnDt = g(/<ReqdExctnDt>\s*<Dt>([^<]+)<\/Dt>/);
  const dbtrBlk = block('Dbtr');
  f.dbtrName = (dbtrBlk.match(/<Nm>([^<]+)<\/Nm>/) || [])[1] || '';
  f.dbtrAcct = acct(block('DbtrAcct'));
  f.dbtrAgt = agent(block('DbtrAgt'));
  const m = xml.match(/<InstdAmt Ccy="([^"]+)">([^<]+)<\/InstdAmt>/);
  if (m) {
    f.ccy = m[1];
    f.amt = m[2].trim();
  }
  f.e2e = g(/<EndToEndId>([^<]+)<\/EndToEndId>/);
  f.cdtrName = (block('Cdtr').match(/<Nm>([^<]+)<\/Nm>/) || [])[1] || '';
  f.cdtrAcct = acct(block('CdtrAcct'));
  f.cdtrAgt = agent(block('CdtrAgt'));
  f.remit = g(/<Ustrd>([^<]+)<\/Ustrd>/);
  return f;
}

// ═══ Use case 1.1 — Standard 005 → pain.001 (LIVE) ═══════════════════════
export const STD005_SAMPLE = `A0000000010004417200000702618300920                    CAD
C000000003000441720000072000000187345026185000900461778821904   PAY-2026-071902    A NG           ANITA NG                      PAYROLL-JUL-B1 0004417200DEMOBANKCU     DEMO BANK CREDIT UNION LTD    ACSS-XREF-000513`;

export function rows_1_1(f) {
  return [
    mkRow('map', 'A record, Client Number (pos 11-20)', 'GrpHdr/InitgPty/Id/OrgId/Othr/Id', f.clientNumber, 'high', 92, 'Std005→pain.001 Rule H.1', 'Originator client number carried through as the initiating party identifier'),
    mkRow('map', 'A record, File Creation Date (pos 25-30)', 'GrpHdr/CreDtTm', f.creDtTm, 'high', 90, 'Std005→pain.001 Rule H.2', '0YYDDD Julian date decoded to ISO 8601 date-time'),
    mkRow('map', 'Originator Long Name (seg, pos 145-174)', 'InitgPty/Nm, Dbtr/Nm', f.origLongName, 'high', 94, 'Std005→pain.001 Rule 1.1', 'The file originator is the paying (debtor) party for a credit record'),
    mkRow('map', 'Transaction Code (seg, pos 1-3)', 'PmtTpInf/CtgyPurp/Cd', f.txnCode, 'medium', 72, 'Std005→pain.001 Rule 1.2', 'CPA transaction code translated via lookup table (e.g. 200 = payroll → SALA)', 'Code lookup table is not exhaustive', 'new'),
    mkRow('map', 'Amount (seg, pos 4-13)', 'CdtTrfTxInf/Amt/InstdAmt', f.amount, 'high', 97, 'Std005→pain.001 Rule 3.1', 'Implied 2-decimal cents converted to a decimal amount'),
    mkRow('map', 'Due Date (seg, pos 14-19)', 'ReqdExctnDt/Dt', f.dueDate, 'high', 93, 'Std005→pain.001 Rule 3.2', '0YYDDD Julian date decoded to an ISO calendar date'),
    mkRow('map', 'Counterparty Institution + Branch (seg, pos 20-28)', 'CdtrAgt/FinInstnId/ClrSysMmbId/MmbId', routing8(f.cpInst, f.cpBranch), 'medium', 75, 'Std005→pain.001 Rule 5.1', 'Institution and branch combined into an 8-digit Canadian routing number', 'Uses the ACSS/CACPA clearing code convention', 'new'),
    mkRow('map', 'Counterparty Account (seg, pos 29-40)', 'CdtrAcct/Id/Othr/Id', f.cpAcct, 'high', 90, 'Std005→pain.001 Rule 5.2', 'Fixed-width account field, space-trimmed'),
    mkRow('map', 'Counterparty Long Name (seg, pos 75-104)', 'Cdtr/Nm', f.cpLongName, 'high', 94, 'Std005→pain.001 Rule 5.3', 'Recipient long name carried through as-is'),
    mkRow('map', 'Sundry Information (seg, pos 105-119)', 'RmtInf/Ustrd', f.sundry, 'medium', 70, 'Std005→pain.001 Rule 9.1', '15-character free-text field mapped to unstructured remittance', '15-char legacy field vs. 140-char ISO limit — low truncation risk here, high in general', 'reuse'),
    mkRow('map', 'Item Trace Number (seg, pos 41-59)', 'PmtId/EndToEndId', f.itemTrace, 'high', 88, 'Std005→pain.001 Rule 1.3', 'Originator trace number reused as the end-to-end identifier'),
    mkRow('enrich', '(none)', 'GrpHdr/NbOfTxs', '1', 'high', 90, 'Std005→pain.001 Rule H.3', 'Derived: one detail record shown in this sample'),
    mkRow('enrich', '(none)', 'PmtInf/PmtMtd', 'TRF', 'high', 95, 'Std005→pain.001 Rule 2.1', 'Fixed value for a credit transfer initiation'),
  ];
}

export function output_1_1(f) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pain.001.001.09">
  <CstmrCdtTrfInitn>
    <GrpHdr>
      <MsgId>STD005-${esc(f.clientNumber)}-${esc(f.fcn)}</MsgId>
      <CreDtTm>${esc(f.creDtTm)}</CreDtTm>
      <NbOfTxs>1</NbOfTxs>   <!-- enriched -->
      <InitgPty><Id><OrgId><Othr><Id>${esc(f.clientNumber)}</Id></Othr></OrgId></Id></InitgPty>
    </GrpHdr>
    <PmtInf>
      <PmtInfId>${esc(f.itemTrace)}</PmtInfId>
      <PmtMtd>TRF</PmtMtd>   <!-- enriched -->
      <ReqdExctnDt><Dt>${esc(f.dueDate)}</Dt></ReqdExctnDt>
      <Dbtr><Nm>${esc(f.origLongName)}</Nm></Dbtr>
      <CdtTrfTxInf>
        <PmtId><EndToEndId>${esc(f.itemTrace)}</EndToEndId></PmtId>
        <PmtTpInf><CtgyPurp><Cd>${esc(f.txnCode)}</Cd></CtgyPurp></PmtTpInf>
        <Amt><InstdAmt Ccy="CAD">${esc(f.amount)}</InstdAmt></Amt>
        <CdtrAgt><FinInstnId><ClrSysMmbId><ClrSysId><Cd>CACPA</Cd></ClrSysId><MmbId>${esc(routing8(f.cpInst, f.cpBranch))}</MmbId></ClrSysMmbId></FinInstnId></CdtrAgt>
        <Cdtr><Nm>${esc(f.cpLongName)}</Nm></Cdtr>
        <CdtrAcct><Id><Othr><Id>${esc(f.cpAcct)}</Id></Othr></Id></CdtrAcct>
        <RmtInf><Ustrd>${esc(f.sundry)}</Ustrd></RmtInf>
      </CdtTrfTxInf>
    </PmtInf>
  </CstmrCdtTrfInitn>
</Document>`;
}

// ═══ Use case 2.2 — pain.001 → pacs.008 clearing file assembly (LIVE) ═════
export const PAIN001_SAMPLE = `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pain.001.001.09">
  <CstmrCdtTrfInitn>
    <GrpHdr>
      <MsgId>PAIN-2026-3391</MsgId>
      <CreDtTm>2026-07-02T08:15:00</CreDtTm>
      <NbOfTxs>1</NbOfTxs>
      <InitgPty><Nm>NORTHLINE FREIGHT LTD</Nm></InitgPty>
    </GrpHdr>
    <PmtInf>
      <PmtInfId>PMT-3391</PmtInfId>
      <PmtMtd>TRF</PmtMtd>
      <ReqdExctnDt><Dt>2026-07-03</Dt></ReqdExctnDt>
      <Dbtr><Nm>NORTHLINE FREIGHT LTD</Nm></Dbtr>
      <DbtrAcct><Id><Othr><Id>0044172004</Id></Othr></Id></DbtrAcct>
      <DbtrAgt><FinInstnId><ClrSysMmbId><MmbId>00920004</MmbId></ClrSysMmbId></FinInstnId></DbtrAgt>
      <CdtTrfTxInf>
        <PmtId><EndToEndId>INV-88213</EndToEndId></PmtId>
        <Amt><InstdAmt Ccy="CAD">6120.00</InstdAmt></Amt>
        <CdtrAgt><FinInstnId><ClrSysMmbId><MmbId>02090031</MmbId></ClrSysMmbId></FinInstnId></CdtrAgt>
        <Cdtr><Nm>HARBOUR SUPPLY CO</Nm></Cdtr>
        <CdtrAcct><Id><Othr><Id>778821904</Id></Othr></Id></CdtrAcct>
        <RmtInf><Ustrd>INVOICE 88213 JUN SUPPLIES</Ustrd></RmtInf>
      </CdtTrfTxInf>
    </PmtInf>
  </CstmrCdtTrfInitn>
</Document>`;

export function rows_2_2(f) {
  return [
    mkRow('map', 'GrpHdr/MsgId', 'GrpHdr/MsgId', f.msgId, 'high', 97, 'ACSS Rule 1.1', 'Carried through from initiation'),
    mkRow('map', 'GrpHdr/CreDtTm', 'GrpHdr/CreDtTm', f.creDtTm, 'high', 96, 'ACSS Rule 1.3', 'Creation timestamp carried through'),
    mkRow('map', 'Dbtr/Nm', 'Dbtr/Nm', f.dbtrName, 'high', 96, 'ACSS Rule 5.2', 'Debtor name carried through'),
    mkRow('map', 'DbtrAcct/Id', 'DbtrAcct/Id', f.dbtrAcct ? f.dbtrAcct.id : '', 'high', 95, 'ACSS Rule 5.1', 'Debtor account carried through'),
    mkRow('map', 'DbtrAgt/FinInstnId', 'DbtrAgt/FinInstnId/ClrSysMmbId (CACPA)', f.dbtrAgt ? f.dbtrAgt.id : '', 'high', 94, 'ACSS Rule 6.1', 'Debtor agent routing carried through, tagged with the ACSS clearing code'),
    mkRow('map', 'Amt/InstdAmt', 'CdtTrfTxInf/Amt/InstdAmt', f.amt, 'high', 97, 'ACSS Rule 3.2', 'Instructed amount carried through'),
    mkRow('map', 'Cdtr/Nm', 'Cdtr/Nm', f.cdtrName, 'high', 96, 'ACSS Rule 8.2', 'Creditor name carried through'),
    mkRow('map', 'CdtrAcct/Id', 'CdtrAcct/Id', f.cdtrAcct ? f.cdtrAcct.id : '', 'high', 95, 'ACSS Rule 8.1', 'Creditor account carried through'),
    mkRow('map', 'CdtrAgt/FinInstnId', 'CdtrAgt/FinInstnId/ClrSysMmbId (CACPA)', f.cdtrAgt ? f.cdtrAgt.id : '', 'high', 94, 'ACSS Rule 7.1', 'Creditor agent routing carried through, tagged with the ACSS clearing code'),
    mkRow('map', 'RmtInf/Ustrd', 'RmtInf/Ustrd', f.remit, 'high', 90, 'ACSS Rule 9.1', 'Remittance carried through'),
    mkRow('map', 'PmtId/EndToEndId', 'CdtTrfTxInf/PmtId/EndToEndId', f.e2e, 'high', 97, 'ACSS Rule 1.8', 'End-to-end ID carried through'),
    mkRow('enrich', '(none)', 'CdtTrfTxInf/IntrBkSttlmAmt', f.amt, 'medium', 74, 'ACSS enrich S.1', 'Interbank settlement amount derived from the instructed amount; charges/FX are not present in pain.001', '', 'new'),
    mkRow('enrich', '(none)', 'GrpHdr/SttlmInf/SttlmMtd', 'CLRG', 'medium', 70, 'ACSS enrich S.2', 'Settlement method absent from the initiation message — set to clearing per the ACSS arrangement', '', 'new'),
    mkRow('enrich', '(none)', 'CdtTrfTxInf/ChrgBr', 'SLEV', 'medium', 72, 'ACSS enrich S.3', 'Charge bearer defaulted per scheme rules where pain.001 omits it', '', 'new'),
    mkRow('enrich', '(none)', 'CdtTrfTxInf/PmtId/UETR', genUETR(), 'high', 86, 'ACSS enrich S.4', 'Generated UETR for the interbank leg', '', 'new'),
    mkRow('enrich', '(none)', 'GrpHdr/NbOfTxs', f.nbOfTxs || '1', 'high', 90, 'ACSS enrich S.5', 'Transaction count for the interbank batch'),
  ];
}

export function output_2_2(f) {
  const dbtrAgtId = f.dbtrAgt ? f.dbtrAgt.id : '',
    cdtrAgtId = f.cdtrAgt ? f.cdtrAgt.id : '';
  return `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pacs.008.001.08">
  <FIToFICstmrCdtTrf>
    <GrpHdr>
      <MsgId>${esc(f.msgId)}</MsgId>
      <CreDtTm>${esc(f.creDtTm)}</CreDtTm>
      <NbOfTxs>${esc(f.nbOfTxs || '1')}</NbOfTxs>
      <SttlmInf><SttlmMtd>CLRG</SttlmMtd></SttlmInf>   <!-- enriched -->
    </GrpHdr>
    <CdtTrfTxInf>
      <PmtId>
        <EndToEndId>${esc(f.e2e)}</EndToEndId>
        <UETR>${genUETR()}</UETR>   <!-- enriched -->
      </PmtId>
      <IntrBkSttlmAmt Ccy="${esc(f.ccy || 'CAD')}">${esc(f.amt)}</IntrBkSttlmAmt>   <!-- enriched -->
      <ChrgBr>SLEV</ChrgBr>   <!-- enriched -->
      <DbtrAgt><FinInstnId><ClrSysMmbId><ClrSysId><Cd>CACPA</Cd></ClrSysId><MmbId>${esc(dbtrAgtId)}</MmbId></ClrSysMmbId></FinInstnId></DbtrAgt>
      <Dbtr><Nm>${esc(f.dbtrName)}</Nm></Dbtr>
      <DbtrAcct><Id><Othr><Id>${esc(f.dbtrAcct ? f.dbtrAcct.id : '')}</Id></Othr></Id></DbtrAcct>
      <CdtrAgt><FinInstnId><ClrSysMmbId><ClrSysId><Cd>CACPA</Cd></ClrSysId><MmbId>${esc(cdtrAgtId)}</MmbId></ClrSysMmbId></FinInstnId></CdtrAgt>
      <Cdtr><Nm>${esc(f.cdtrName)}</Nm></Cdtr>
      <CdtrAcct><Id><Othr><Id>${esc(f.cdtrAcct ? f.cdtrAcct.id : '')}</Id></Othr></Id></CdtrAcct>
      <RmtInf><Ustrd>${esc(f.remit)}</Ustrd></RmtInf>
    </CdtTrfTxInf>
  </FIToFICstmrCdtTrf>
</Document>`;
}

// ═══ Illustrative use cases (1.2, 2.1, 3.1, 3.2, 3.3, 4.1, 4.2) ══════════
export const ILLUS = {
  '1.2': {
    srcFmt: 'Standard 005',
    tgtFmt: 'pain.008',
    src: `D000000004000441720000075100004275000026185000900920203981455501PAD-2026-071902    J HARRIS       JAMES R HARRIS                UTILITY-PAD-JUL0004417200DEMOBANKCU     DEMO BANK CREDIT UNION LTD`,
    rows: [
      mkRow('map', 'Transaction Code (seg, pos 1-3), "451"', 'PmtTpInf/CtgyPurp/Cd', '451', 'medium', 70, 'Std005→pain.008 Rule 1.1', 'PAD/utility debit code translated via lookup table'),
      mkRow('map', 'Amount (seg, pos 4-13)', 'DrctDbtTxInf/InstdAmt', '42750.00', 'high', 95, 'Std005→pain.008 Rule 3.1', 'Implied 2-decimal cents converted to a decimal amount'),
      mkRow('map', 'Due Date (seg, pos 14-19)', 'ReqdColltnDt/Dt', '2026-07-04', 'high', 92, 'Std005→pain.008 Rule 3.2', 'Julian date decoded to an ISO calendar date'),
      mkRow('map', 'Counterparty Institution/Branch/Account (debtor)', 'DbtrAgt/ClrSysMmbId, DbtrAcct/Id', '0920 / 1445920', 'medium', 74, 'Std005→pain.008 Rule 5.1', 'D-record counterparty is the debtor being collected from'),
      mkRow('map', 'Counterparty Long Name (seg, pos 75-104)', 'Dbtr/Nm', 'JAMES R HARRIS', 'high', 93, 'Std005→pain.008 Rule 5.2', 'Debtor long name carried through'),
      mkRow('map', 'Originator Long Name (seg, pos 145-174)', 'Cdtr/Nm', 'DEMO BANK CREDIT UNION LTD', 'high', 94, 'Std005→pain.008 Rule 8.1', 'File originator is the creditor collecting the PAD'),
      mkRow('enrich', '(none)', 'MndtRltdInf/MndtId', 'MNDT-2024-00512', 'medium', 60, 'Std005→pain.008 Rule 6.1', 'PAD mandate reference — not present in Standard 005, sourced from the mandate register'),
    ],
    out: `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pain.008.001.08">
  <CstmrDrctDbtInitn>
    <PmtInf>
      <ReqdColltnDt>2026-07-04</ReqdColltnDt>
      <Cdtr><Nm>DEMO BANK CREDIT UNION LTD</Nm></Cdtr>
      <DrctDbtTxInf>
        <PmtId><EndToEndId>PAD-2026-071902</EndToEndId></PmtId>
        <InstdAmt Ccy="CAD">42750.00</InstdAmt>
        <MndtRltdInf><MndtId>MNDT-2024-00512</MndtId></MndtRltdInf>   <!-- enriched -->
        <DbtrAgt><FinInstnId><ClrSysMmbId><MmbId>0920</MmbId></ClrSysMmbId></FinInstnId></DbtrAgt>
        <Dbtr><Nm>JAMES R HARRIS</Nm></Dbtr>
        <DbtrAcct><Id><Othr><Id>1445920</Id></Othr></Id></DbtrAcct>
      </DrctDbtTxInf>
    </PmtInf>
  </CstmrDrctDbtInitn>
</Document>`,
  },
  '2.1': {
    srcFmt: 'pain.001',
    tgtFmt: 'Standard 005',
    src: `<CdtTrfTxInf><Dbtr><Nm>NORTHLINE FREIGHT LTD</Nm></Dbtr><Amt><InstdAmt Ccy="CAD">6120.00</InstdAmt></Amt><Cdtr><Nm>HARBOUR SUPPLY CO</Nm></Cdtr><CdtrAcct><Id><Othr><Id>778821904</Id></Othr></Id></CdtrAcct><RmtInf><Ustrd>INVOICE 88213</Ustrd></RmtInf></CdtTrfTxInf>`,
    rows: [
      mkRow('map', 'Dbtr/Nm', 'Originator Long Name (seg, pos 145-174)', 'NORTHLINE FREIGHT LTD', 'high', 92, 'pain.001→Std005 Rule 1.1', 'Debtor becomes the file originator for an outbound credit'),
      mkRow('map', 'Amt/InstdAmt', 'Amount (seg, pos 4-13)', '0000612000', 'high', 96, 'pain.001→Std005 Rule 3.1', 'Decimal amount converted to implied-2-decimal cents, zero-padded to 10 digits'),
      mkRow('map', 'Cdtr/Nm', 'Counterparty Long Name (seg, pos 75-104)', 'HARBOUR SUPPLY CO', 'high', 93, 'pain.001→Std005 Rule 5.1', 'Creditor becomes the counterparty on the credit record'),
      mkRow('map', 'CdtrAcct/Id', 'Counterparty Account (seg, pos 29-40)', '778821904', 'high', 90, 'pain.001→Std005 Rule 5.2', 'Account number space-filled to the fixed 12-character field'),
      mkRow('map', 'RmtInf/Ustrd', 'Sundry Information (seg, pos 105-119)', 'INVOICE 88213', 'medium', 68, 'pain.001→Std005 Rule 9.1', 'Unstructured remittance truncated to the 15-character legacy field', '140-char ISO field truncated hard to 15 chars', 'reuse'),
      mkRow('enrich', '(none)', 'Transaction Code (seg, pos 1-3)', '200', 'medium', 65, 'pain.001→Std005 Rule 1.2', 'Transaction code inferred from payment purpose; no direct ISO source field maps 1:1'),
    ],
    out: `C000000005000441720000072000000612000026185... [Standard 005 detail record, 1464 chars, fields per the reverse mapping above]`,
  },
  '3.1': {
    srcFmt: 'Standard 005 return code',
    tgtFmt: 'pacs.004',
    src: `Legacy return code: "NSF" · Original Item Trace Number: PAY-2026-071812 · Original Amount: 000000187345 · Return Date: 026187`,
    rows: [
      mkRow('map', 'Legacy return reason code, "NSF"', 'RtrRsnInf/Rsn/Cd', 'AC04', 'high', 88, 'Std005→pacs.004 Rule R.1', 'Legacy return code translated via CPA-to-ISO return reason code table (NSF → AC04, closed account, etc.)'),
      mkRow('map', 'Original Item Trace Number', 'OrgnlEndToEndId', 'PAY-2026-071812', 'high', 92, 'Std005→pacs.004 Rule R.2', 'Original trace number links the return to the original credit'),
      mkRow('map', 'Original Amount', 'RtrdInstdAmt', '1873.45', 'high', 95, 'Std005→pacs.004 Rule R.3', 'Original amount converted from implied-decimal cents'),
      mkRow('map', 'Return Date', 'SttlmDt', '2026-07-06', 'high', 90, 'Std005→pacs.004 Rule R.4', 'Julian date decoded to an ISO calendar date'),
      mkRow('enrich', '(none)', 'OrgnlGrpInf/OrgnlMsgNmId', 'pacs.008.001.08', 'medium', 60, 'Std005→pacs.004 Rule R.5', 'Original message type inferred from the migrated clearing flow, not present in the legacy return record'),
    ],
    out: `<PmtRtr><TxInf><RtrId>RTR-2026-000091</RtrId><OrgnlEndToEndId>PAY-2026-071812</OrgnlEndToEndId><RtrdInstdAmt Ccy="CAD">1873.45</RtrdInstdAmt><RtrRsnInf><Rsn><Cd>AC04</Cd></Rsn></RtrRsnInf></TxInf></PmtRtr>`,
  },
  '3.2': {
    srcFmt: 'pacs.004',
    tgtFmt: 'pain.002',
    src: `<PmtRtr><TxInf><OrgnlEndToEndId>PAY-2026-071812</OrgnlEndToEndId><RtrRsnInf><Rsn><Cd>AC04</Cd></Rsn></RtrRsnInf></TxInf></PmtRtr>`,
    rows: [
      mkRow('map', 'OrgnlEndToEndId', 'OrgnlPmtInfAndSts/TxInfAndSts/OrgnlEndToEndId', 'PAY-2026-071812', 'high', 94, 'pacs.004→pain.002 Rule S.1', 'Original end-to-end ID carried through to the status report'),
      mkRow('map', 'RtrRsnInf/Rsn/Cd', 'TxInfAndSts/StsRsnInf/Rsn/Cd', 'AC04', 'high', 90, 'pacs.004→pain.002 Rule S.2', 'Return reason carried through to the corporate status message'),
      mkRow('enrich', '(none)', 'TxInfAndSts/TxSts', 'RJCT', 'high', 92, 'pacs.004→pain.002 Rule S.3', 'A returned payment is reported as rejected in the corporate status message'),
      mkRow('enrich', '(none)', 'GrpHdr/GrpSts', '', 'medium', 55, 'pacs.004→pain.002 Rule S.4', 'Group-level status derived from the mix of transaction statuses in the batch'),
    ],
    out: `<CstmrPmtStsRpt><OrgnlPmtInfAndSts><TxInfAndSts><OrgnlEndToEndId>PAY-2026-071812</OrgnlEndToEndId><TxSts>RJCT</TxSts><StsRsnInf><Rsn><Cd>AC04</Cd></Rsn></StsRsnInf></TxInfAndSts></OrgnlPmtInfAndSts></CstmrPmtStsRpt>`,
  },
  '3.3': {
    srcFmt: 'Standard 005 reversal',
    tgtFmt: 'pacs.007',
    src: `Reversal of Item Trace Number PAY-2026-071902 · Amount 000000187345 · Original Due Date 026185 · Reason: duplicate submission`,
    rows: [
      mkRow('map', 'Original Item Trace Number', 'OrgnlGrpInf/OrgnlEndToEndId', 'PAY-2026-071902', 'high', 90, 'Std005→pacs.007 Rule V.1', 'Reversal references the original trace number'),
      mkRow('map', 'Amount', 'RvsdInstdAmt', '1873.45', 'high', 94, 'Std005→pacs.007 Rule V.2', 'Amount converted from implied-decimal cents'),
      mkRow('map', 'Original Due Date', 'OrgnlIntrBkSttlmDt', '2026-07-04', 'high', 88, 'Std005→pacs.007 Rule V.3', 'Original settlement date carried through for the reversal'),
      mkRow('enrich', '(none)', 'RvslRsnInf/Rsn/Cd', 'DUPL', 'medium', 62, 'Std005→pacs.007 Rule V.4', 'Business reason for reversal (duplicate submission) mapped to the closest ISO reason code — not a literal field in Standard 005'),
    ],
    out: `<FIToFIPmtRvsl><TxInf><RvslId>RVSL-2026-000044</RvslId><OrgnlGrpInf><OrgnlEndToEndId>PAY-2026-071902</OrgnlEndToEndId></OrgnlGrpInf><RvsdInstdAmt Ccy="CAD">1873.45</RvsdInstdAmt><RvslRsnInf><Rsn><Cd>DUPL</Cd></Rsn></RvslRsnInf></TxInf></FIToFIPmtRvsl>`,
  },
  '4.1': {
    srcFmt: 'Internal ACSS posting ledger',
    tgtFmt: 'camt.053 / camt.054',
    src: `Ledger Account: 1445920 · Posting Date: 2026-07-02 · Entries: [+1873.45 CR payroll credit, -42750.00 DR utility PAD] · Opening Balance: 118400.20`,
    rows: [
      mkRow('map', 'Ledger account number', 'Stmt/Acct/Id/Othr/Id', '1445920', 'high', 93, 'Ledger→camt.053 Rule L.1', 'Internal account identifier carried through to the statement'),
      mkRow('map', 'Posting date', 'Stmt/FrToDt/FrDtTm', '2026-07-02T00:00:00', 'high', 90, 'Ledger→camt.053 Rule L.2', 'Posting date sets the statement period'),
      mkRow('map', 'Entry amount + Dr/Cr indicator', 'Ntry/Amt, Ntry/CdtDbtInd', '1873.45 / CRDT', 'high', 91, 'Ledger→camt.053 Rule L.3', 'Each ledger entry becomes one statement entry with its credit/debit indicator'),
      mkRow('enrich', '(none)', 'Stmt/LglSeqNb', '000182', 'medium', 58, 'Ledger→camt.053 Rule L.4', 'System-generated legal sequence number, not present in the ledger extract'),
      mkRow('enrich', '(none)', 'Bal/Amt (opening/closing)', '118400.20 / 119523.65', 'medium', 66, "Ledger→camt.053 Rule L.5", "Opening and closing balances computed by applying the day's entries to the ledger's opening balance"),
    ],
    out: `<BkToCstmrStmt><Stmt><Acct><Id><Othr><Id>1445920</Id></Othr></Id></Acct><Bal><Amt Ccy="CAD">118400.20</Amt><CdtDbtInd>CRDT</CdtDbtInd></Bal><Ntry><Amt Ccy="CAD">1873.45</Amt><CdtDbtInd>CRDT</CdtDbtInd></Ntry></Stmt></BkToCstmrStmt>`,
  },
  '4.2': {
    srcFmt: 'Internal identification change request',
    tgtFmt: 'acmt.022',
    src: `Party: JAMES R HARRIS · Old Account Id: 1445920 · New Account Id: 1445921 · Effective Date: 2026-07-15 · Reason: account migration`,
    rows: [
      mkRow('map', 'Party name', 'Party/Nm', 'JAMES R HARRIS', 'high', 90, 'IdChange→acmt.022 Rule I.1', 'Account holder name carried through'),
      mkRow('map', 'Old account identification', 'OrgnlId', '1445920', 'high', 92, 'IdChange→acmt.022 Rule I.2', 'Prior identifier recorded for reconciliation'),
      mkRow('map', 'New account identification', 'NewId', '1445921', 'high', 92, 'IdChange→acmt.022 Rule I.3', 'Replacement identifier issued under the new numbering scheme'),
      mkRow('map', 'Effective date', 'EffDt', '2026-07-15', 'high', 89, 'IdChange→acmt.022 Rule I.4', 'Date the new identifier becomes active'),
      mkRow('enrich', '(none)', 'ModRsn/Cd', 'ACMG', 'medium', 58, 'IdChange→acmt.022 Rule I.5', 'Business reason code for the identification change — a bank-side classification, not present in the source request'),
    ],
    out: `<AcctIdModAdvc><ModId><OrgnlId>1445920</OrgnlId><NewId>1445921</NewId></ModId><EffDt>2026-07-15</EffDt><ModRsn><Cd>ACMG</Cd></ModRsn></AcctIdModAdvc>`,
  },
};

// ═══ Scenario registry ═════════════════════════════════════════════════
export const SCENARIOS = [
  { id: '1.1', label: '1.1 — Standard 005 → pain.001 (Direct Deposit Initiation)', live: true, srcFmt: 'Standard 005', tgtFmt: 'pain.001', defaultSrc: STD005_SAMPLE, parser: parseStd005, rowsFn: rows_1_1, outFn: output_1_1 },
  { id: '1.2', label: '1.2 — Standard 005 PAD → pain.008 (Direct Debit Initiation)', live: false },
  { id: '2.1', label: '2.1 — pain.001 → Standard 005 (Outbound Credit Conversion)', live: false },
  { id: '2.2', label: '2.2 — pain.001 → pacs.008 (Clearing File Assembly)', live: true, srcFmt: 'pain.001', tgtFmt: 'pacs.008', defaultSrc: PAIN001_SAMPLE, parser: parsePain001, rowsFn: rows_2_2, outFn: output_2_2 },
  { id: '3.1', label: '3.1 — Legacy Return Code → pacs.004 (Structured Payment Return)', live: false },
  { id: '3.2', label: '3.2 — pacs.004 → pain.002 (Status & Execution Reporting)', live: false },
  { id: '3.3', label: '3.3 — Standard 005 Reversal → pacs.007 (Batch Reversal)', live: false },
  { id: '4.1', label: '4.1 — Internal Ledger → camt.053 / camt.054 (Statements)', live: false },
  { id: '4.2', label: '4.2 — Identification Modification Advice (acmt.022)', live: false },
];
