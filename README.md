# Payment Message Transformer

ISO 20022 Migration Accelerator for BFSI Mid-Market Banking — internal InfoBeans accelerator.

## What this is

Payments Canada is migrating ACSS/AFT batch retail and payroll payments off the legacy Standard 005 ("1464-byte") format onto ISO 20022, and mid-market Canadian banks are in the coexistence phase now. Business Analysts, Developers, and QA staff executing that migration each independently re-derive the same field-by-field mapping from dense usage-guideline and XSD documentation, once per use case, with no shared, reusable, or auditable record of the mapping decisions they make.

This accelerator pairs a **deterministic, auditable mapping-and-transformation engine** for the 9 identified Canadian ACSS/AFT use cases with (eventually) an agent-assisted authoring layer that drafts new field rules from usage guidelines, XSDs, and sample messages, citing its reasoning and a confidence score for a human to accept. One shared mapping engine is exposed through three role-based workspaces — **Business Analyst**, **Developer**, and **QA** — so the mapping is done once and consumed three ways.

## Status

Prototype. 2 of 9 use cases are live (parsed and transformed for real); the remaining 7 have a reviewed, static reference mapping pending a live parser.

| Use case | Direction | Status |
|---|---|---|
| 1.1 | Standard 005 → pain.001 (Direct Deposit Initiation) | **Live** |
| 1.2 | Standard 005 PAD → pain.008 (Direct Debit Initiation) | Illustrative |
| 2.1 | pain.001 → Standard 005 (Outbound Credit Conversion) | Illustrative |
| 2.2 | pain.001 → pacs.008 (Clearing File Assembly) | **Live** |
| 3.1 | Legacy Return Code → pacs.004 (Structured Payment Return) | Illustrative |
| 3.2 | pacs.004 → pain.002 (Status & Execution Reporting) | Illustrative |
| 3.3 | Standard 005 Reversal → pacs.007 (Batch Reversal) | Illustrative |
| 4.1 | Internal Ledger → camt.053 / camt.054 (Statements) | Illustrative |
| 4.2 | Identification Modification Advice (acmt.022) | Illustrative |

"Illustrative" use cases render through the same mapping table, badges, and output components as the live ones, so BA and QA can work the field logic ahead of development — they just aren't wired to a live parser yet.

## Features

- **Deterministic mapping & transformation engine** — parses Standard 005 fixed-width and ISO 20022 XML messages, applies versioned field rules with a confidence score and cited rationale, and generates the target message. Same input always produces the same output — no runtime model calls, which is what makes it explainable to an auditor.
- **Business Analyst workspace** — source-to-target mapping table with accept/reject/flag markup and a plain-language rationale per field.
- **Developer workspace** — rule list with transform logic and the generated target message, copyable with one click. Enrichment fields (no source in the legacy message) are visually distinguished from direct mappings.
- **QA workspace** — before/after side-by-side comparison with a pass/fail checklist; medium-confidence and enrichment fields are flagged "needs verification" by default.
- **Migration-readiness dashboard** — use cases in scope / live / illustrative, coverage by use-case group, and first-pass confidence distribution.

All three workspaces read from the same mapping run, so switching tabs never re-runs the mapping.

### Not yet built

These are in the product roadmap but not in this codebase yet:

- Agent-assisted rule drafting (propose new field rules from a usage guideline/XSD for BA review)
- Exception routing for unmapped/ambiguous fields on a live run
- Rule library versioning & audit trail (who approved a rule, when, what it superseded)

## Tech stack

- [React 19](https://react.dev/) + [Vite](https://vite.dev/)
- [MUI](https://mui.com/) (`@mui/material`, `@mui/icons-material`) with a custom theme, styled via Emotion
- [oxlint](https://oxc.rs/) for linting

## Getting started

```bash
npm install
npm run dev       # start the dev server
npm run build     # production build
npm run lint      # run oxlint
npm run preview   # preview a production build locally
```

## Project structure

```
src/
  main.jsx                       # app entry, ThemeProvider + CssBaseline
  theme.js                       # MUI theme + brand color tokens
  App.jsx
  paymentTransformer/
    data.js                      # parsers, field-mapping rules, and the 9 use-case scenarios
    PaymentTransformer.jsx        # page shell: header, readiness dashboard, workspace
    BusinessAnalystTab.jsx
    DeveloperTab.jsx
    QaTab.jsx
    ConfidenceBadge.jsx
```

## Scope

**In scope (this phase):** the 9 Canadian ACSS/AFT use cases above, the three role-based workspaces, and the deterministic mapping engine.

**Out of scope (this phase):** runtime agentic decisioning on production payments (the deterministic engine — not a live model call — decides every field mapping once a rule is promoted), US payment rail use cases, non-Canadian/non-US corridors, and direct integration with a bank's core banking or payment processing systems. This tool produces reviewed mappings and transformed messages; it is not itself a payment processor.

## Known caveat

Standard 005 field positions beyond byte 190 are reconstructed from a reverse-engineered source, not confirmed against Payments Canada's own documentation. Treat current samples as demo-only until validated against a real, anonymized production Standard 005 file.

## Team

| Role | Name |
|---|---|
| Product / Program Lead | Denise Cheung |
| Payments SME / Business Analyst | Akshay Fulzade |
| Developer / Design | Harrshit Varma |

Delivery organization: InfoBeans.
