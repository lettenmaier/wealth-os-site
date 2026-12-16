export interface ArchitectureNode {
  id: 'ledger' | 'policy-memory' | 'committer' | 'evidence';
  stepLabel: string;
  title: string;
  platform: string;
  shortRole: string;
  statusTone: 'emerald' | 'amber';
  statusTag: string;
  inputs: string[];
  action: string;
  output: string;
  syntheticExample: {
    label: string;
    snippet: string;
  };
}

export interface TruthLayer {
  layer: number;
  name: string;
  tool: string;
  authority: string;
  updateRule: string;
}

export const ARCHITECTURE_NODES: ArchitectureNode[] = [
  {
    id: 'ledger',
    stepLabel: '01 · STATE',
    title: 'Ledger',
    platform: 'Google Sheets',
    shortRole:
      'Single source of live account balances, active bank-bonus milestones, and dated cash movements.',
    statusTone: 'emerald',
    statusTag: 'SOURCE OF STATE',
    inputs: [
      'Manual transaction entries and confirmed settlement dates',
      'Sanitized account aliases mapped offline by you (e.g. HUB-CMA-01)',
      'Bank offer terms: required deposit, hold days, and payout window',
    ],
    action:
      'Stores one normalized row per event and calculates remaining hold days, balance floors, and bonus yield deterministically using explicit sheet formulas.',
    output:
      'Reconciled alias-only balances, active offer tracker rows, and nightly frozen snapshot tabs for point-in-time recovery.',
    syntheticExample: {
      label: 'Synthetic Ledger Row (Alias-Only)',
      snippet:
        'ROW-0418 | 2026-10-02 | HUB-CMA-01 -> TARGET-BNK-01 | PUSH_ACH | $2,000.00 | HOLD_90D | EXP_BONUS: $300.00 | PROOF: DRV-2026-0418',
    },
  },
  {
    id: 'policy-memory',
    stepLabel: '02 · RULES',
    title: 'Policy Memory',
    platform: 'Google Docs',
    shortRole:
      'Human-readable operating rules, cash-only mandates, push-ACH guardrails, and offer checklists.',
    statusTone: 'emerald',
    statusTag: 'SOURCE OF POLICY',
    inputs: [
      'Your written cash-only constraints and reserve floor thresholds',
      'Institution-specific direct-deposit and early-termination clawback notes',
      'Sanitized system prompt conventions for optional AI plan review',
    ],
    action:
      'Defines the explicit invariants that override convenience—including zero credit-card float and strict prohibition of inbound ACH pulls into cash hubs.',
    output:
      'Versioned rule blocks referenced during daily review and pasted (without raw numbers) when asking an AI to audit a proposed transfer sequence.',
    syntheticExample: {
      label: 'Policy Invariant Excerpt',
      snippet:
        'RULE-ACH-01: Outbound PUSH only from HUB-CMA-01 or HUB-CHK-01. Any instruction requiring inbound PULL authorization against a cash hub returns BLOCKED.',
    },
  },
  {
    id: 'committer',
    stepLabel: '03 · VERIFY',
    title: 'Deterministic Committer',
    platform: 'Apps Script',
    shortRole:
      'Morning scheduled checks that flag due dates, hold expirations, and rule breaches without AI guesswork.',
    statusTone: 'amber',
    statusTag: 'MORNING SCANNER',
    inputs: [
      'Daily time-driven trigger reading normalized Ledger tabs',
      'Static threshold constants and hold-period deadlines',
      'Pending transfer queue awaiting human sign-off',
    ],
    action:
      'Executes the exact same deterministic validation pass every morning: checks minimum balance floors, upcoming bonus deadlines, and illegal pull flags.',
    output:
      'Amber attention flags in the digest, Google Calendar deadline reminders, and a read-only status summary. Never initiates money movement.',
    syntheticExample: {
      label: 'Daily Digest Check Output',
      snippet:
        '[06:00] SCAN OK | 1 AMBER FLAG: TARGET-BNK-01 hold completes in 5 days (2026-12-31). Verify bonus credit before outbound return push.',
    },
  },
  {
    id: 'evidence',
    stepLabel: '04 · PROOF',
    title: 'Evidence Vault',
    platform: 'Google Drive',
    shortRole:
      'Immutable PDF statements, offer-terms screenshots, and confirmation receipts linked to ledger IDs.',
    statusTone: 'emerald',
    statusTag: 'RAW PROOF',
    inputs: [
      'Offer landing page PDFs captured at application time',
      'ACH confirmation PDFs and monthly bank statements',
      'Bonus payout screenshots and account-closure confirmations',
    ],
    action:
      'Files every artifact in a dated folder hierarchy by alias and links the Drive file ID back to its corresponding row in the Master Ledger.',
    output:
      'Complete audit trail if a bank disputes qualifying criteria, plus zero ambiguity when reconciling balances months later.',
    syntheticExample: {
      label: 'Drive Vault Naming Convention',
      snippet:
        '/Wealth-OS/Evidence/2026/TARGET-BNK-01/2026-10-02_offer-terms-300usd-90d_DRV-2026-0418.pdf',
    },
  },
];

export const TRUTH_LAYERS: TruthLayer[] = [
  {
    layer: 1,
    name: 'Drive Raw Proof',
    tool: 'Google Drive',
    authority: 'Highest — primary evidence (PDF terms, statements, confirmations)',
    updateRule: 'Append-only by human; never overwritten or edited in place',
  },
  {
    layer: 2,
    name: 'Sheets Live State',
    tool: 'Google Sheets',
    authority: 'Authoritative operational state & deterministic balance math',
    updateRule: 'Updated per settled event; nightly frozen snapshot for recovery',
  },
  {
    layer: 3,
    name: 'Docs Policy Memory',
    tool: 'Google Docs',
    authority: 'Governing rules, risk limits, and cash-only / push-ACH mandates',
    updateRule: 'Edited deliberately with dated changelog entries',
  },
  {
    layer: 4,
    name: 'Calendar Alarms',
    tool: 'Google Calendar',
    authority: 'Time-bound reminders for hold expirations and closing windows',
    updateRule: 'Generated from committed Ledger dates via Apps Script',
  },
  {
    layer: 5,
    name: 'AI Underwriter',
    tool: 'Optional LLM (Alias-Only)',
    authority: 'Advisory only — critiques plans and checks rules against aliases',
    updateRule: 'Receives zero credentials, zero raw account numbers, zero write access',
  },
  {
    layer: 6,
    name: 'Gmail / RSS Intake',
    tool: 'Gmail Filters & Feeds',
    authority: 'Lowest — unverified external alerts and offer announcements',
    updateRule: 'Treated as untrusted intake until terms PDF is archived in Layer 1',
  },
];
