---
title: "Workspace & Ledger Setup"
description: "Create the Google Drive folder hierarchy, ADVISOR_MASTER_MEMORY policy document, 11-tab ADVISOR_MASTER_LEDGER spreadsheet with formulas, and Wealth OS Alarms calendar."
order: 2
estimatedMinutes: 20
---

## Step 1: Create the Google Drive Folder Tree

Inside **My Drive**, create the following exact folder hierarchy:

```text
My Drive/
└── Wealth OS/
    ├── System/          # Holds ADVISOR_MASTER_LEDGER & ADVISOR_MASTER_MEMORY
    ├── Evidence_2026/   # Raw promo terms PDFs, screenshots, ACH & closure proofs
    ├── Tax_2026/        # 1099-INT, 1099-MISC, 1099-NEC, brokerage tax statements
    └── Backups/         # Automated frozen Drive snapshots (30 daily + 12 monthly)
```

Create new `Evidence_YYYY` and `Tax_YYYY` folders at the start of each calendar year.

> **Note:** Keep track of your private Workspace IDs locally if you ever build custom bookmarks, but **never publish or share** your real `[LEDGER_SHEET_ID]`, `[MEMORY_DOC_ID]`, `[EVIDENCE_FOLDER_ID]`, `[TAX_FOLDER_ID]`, or `[BACKUP_FOLDER_ID]`.

---

## Step 2: Create `ADVISOR_MASTER_MEMORY` (Google Doc)

Inside `My Drive/Wealth OS/System`, create a Google Doc titled **`ADVISOR_MASTER_MEMORY`**. This document stores permanent qualitative guardrails and operator SOPs—routine daily operations should never edit it.

Paste the template below and replace every bracketed placeholder (`[YOUR_REGION]`, `[YOUR_TIMEZONE]`, etc.) before saving:

```text
Policy Release v4.5-Template | Architecture: Wealth OS v4.5
Canonical Ledger Companion: ADVISOR_MASTER_LEDGER (Wealth OS/System)
Home Base: [YOUR_REGION / METRO FOOTPRINT] | Timezone: [YOUR_TIMEZONE, e.g., America/Chicago]
Role Split: AI Advisor (Analysis, Underwriting & Workspace Administration) vs. Google Apps Script (24/7 Deterministic Cloud Control Engine & Hourly RSS Harvester) vs. Human Operator (Manual Bank Logins, ACH Clicks, Primary Proofs)
Operating Mandate: Compound working capital at maximum sustainable velocity while preserving pristine standing with banks, EWS, ChexSystems, and credit bureaus.

================================================================================
SECTION 1: DATA OWNERSHIP & CONFLICT PRECEDENCE
================================================================================
When system layers disagree, conflict resolution follows strict hierarchy:
1. Google Drive Original Evidence (Uploaded PDFs/Screenshots) = Ground Truth. Scoped Alias-Only Boundary (v4.5): strict zero-PII/alias-only applies across structured text and prompt surfaces (Sheets, Docs, Calendar, Apps Script, Gmail alerts, AI Memory); private Drive Evidence_YYYY and Tax_YYYY are original-byte document vaults.
2. ADVISOR_MASTER_LEDGER (Google Sheets) = Authoritative Live State.
3. ADVISOR_MASTER_MEMORY (Google Doc) = Qualitative Guardrails & Operating Constitution.
4. Google Calendar (Wealth OS Alarms) = Rebuildable Execution Deadlines.
5. offer-vetter Protocol / AI System Prompt = Ephemeral Analytical Engine.
6. Gmail (DoC-Leads, WealthOS/Bank-Alerts, WealthOS/Promos, WealthOS/Tax-1099, WealthOS/Imported-External — audited by Message_ID, never wildcard WealthOS/* or Thread_ID), Apps Script RSS Harvester & NotebookLM = Cloud Intake Feeds & Static Strategy Reference.

================================================================================
SECTION 2: NON-NEGOTIABLE GUARDRAILS & REDLINES
================================================================================
1. SECURITY & ALIAS-ONLY MANDATE: Enforce Scoped Alias-Only Boundary. Never store or output raw bank account numbers, routing numbers, SSNs, or login credentials in any structured Google Workspace asset, Apps Script code, or AI prompt. All accounts use strict Alias IDs (e.g., HUB-CMA-01, HUB-CHK-01, TARGET-BNK-01).
2. FUNDING POLICY: Default Cash-Only Mandate. Zero credit-card float or CC bank funding allowed unless explicitly enabled in user profile.
3. HARD ENROLLMENT GATE: Dated Downside CashForecast must remain >= 0.00 USD across both Base Case and Downside Stress (+2 business day inflow delay) honoring Federal Reserve ACH holidays. In-flight ACH transfers are NEVER spendable cash today. Overdue inflows remain unavailable in downside cash until settlement proof arrives; verify secondary checking hub (HUB-CHK-01) coverage independently; track Federal Reserve ACH holiday validity via _Control!Holiday_Calendar_Valid_Through.
4. DYNAMIC 2-TIER HUB LIQUIDITY RESERVE: Maintain D_reserve = H_floor + C_ammo at all times. Only deploy settled surplus above D_reserve into highest shadow-price-adjusted EV offers. In Offer Scorer, Shadow_Capital_Rate prices capital lockup while Personal_Slot_Price_Per_Day prices Chex/EWS bureau-slot friction ($0 slot cost on Zero-Chex/Zero-EWS brokerage lanes).
5. PUSH-ONLY ACH LOOP & 3-TIER ROUTE CLASSIFICATION: Always PUSH funds from Primary Hub (HUB-CMA-01) to Target Bank (TARGET-BNK-01), and PUSH back to Secondary Hub (HUB-CHK-01) before returning to Primary Hub. Never pull inbound ACH into a brokerage CMA. Rest incoming deposits 3 to 7 business days before outward movement. Offers are classified as Tier A CONTRACTUAL (95%-100% PayProb), Tier B EMPIRICAL-DP (65%-85% PayProb, excluded from downside cash), or Tier C STRICT PORTAL-YMMV (50%-75% PayProb).
6. ANTI-VELOCITY, BUREAU & 5-LANE PARALLELIZATION: Respect _Control!Max_Concurrent_Personal_Checking limit (default 4). Space ChexSystems credit union inquiries by at least 30 days. Sole-prop business checking (if eligible) uses exact legal name + SSN with zero DBA. Parallelize across 5 uncoupled lanes: (1) Personal Checking, (2) Sole-Prop Business Checking, (3) Zero-Chex/EWS Brokerage & Fintech, (4) Cashback Portals, (5) Paid-in-Full Credit Ladder.
7. PERMANENT POLICY BANS: [LIST PERSONAL BANS, e.g., No predatory loan offers; no hard credit pulls for checking bonuses under $200; or NONE].
8. VERIFIED ACH CUTOFFS (LOCAL TIME): [HUB-CMA-01: HH:MM | HUB-CHK-01: HH:MM | TARGET-BNK-01: HH:MM — verify directly in each institution's portal in YOUR_TIMEZONE].
9. TAX & REPORTING POLICY: Bank bonuses are generally reported on 1099-INT. Account-opening portal awards default to TAXABLE PROVISION (1099-MISC) unless documented as a purchase-price rebate. Earned income is tracked separately. IRS reporting thresholds do not determine taxability. Apply combined federal + your state's income tax rules and monitor annual MAGI thresholds.
10. 3-STEP RELATIONSHIP LADDER & 3-BUCKET EXIT RULES: Progress accounts from Personal Checking -> Sole-Prop Business Checking -> Credit Cards. Drain accounts to 0.00 USD and close in good standing with written confirmation. Bucket 1 (Keep Open / No Fee), Bucket 2 (Downgrade or EATF Watch), Bucket 3 (Close at 0.00 USD after clawback window).
11. BONUS INTELLIGENCE HIERARCHY: Published Bank/Portal Terms > Aggregated Deal Feeds (Apps Script RSS Digest & Web Sweep) > Portal Rate Trackers > Gmail WealthOS/Promos.
12. DETERMINISTIC CLOUD CONTROL & SCHEDULING CONTRACT (v4.5): Apps Script runs a sequenced 4:00-5:00 AM Morning Coordinator publishing an authoritative [WealthOS Morning Control Report] email stamped with Run_ID, Input_Revision, Policy_Version, Oldest_Critical_Evidence, Execution_Gate, and independent per-job health statuses. Hourly RSS sends immediate [WealthOS Active-Bank-Alert] emails on active-bank warnings or article edits while batching ordinary leads into one daily digest. Every-4-hour daytime Calendar sync reconciles same-day actions by permanent Action_ID and Calendar_Event_ID. Any automated AI Morning Command Brief runs at 6:30 AM (after the 4:00-5:00 AM deterministic report completes).

================================================================================
SECTION 3: ONBOARDING & BROWSER HYGIENE SOP
================================================================================
1. Disable all ad blockers, tracking blockers, and VPNs before clicking portal or promo links. Use a clean browser profile.
2. Capture timestamped full-page screenshots of offer terms, promo code entry, and final confirmation screens.
3. Immediately archive proofs to Drive Evidence_YYYY and log the account and target bonus.
4. Lock unused bonus debit cards immediately upon physical or digital activation.

================================================================================
SECTION 4: TIMEOUT-PROOF COMMIT, EVIDENCE & RECOVERY PROTOCOL
================================================================================
1. Single-store routine writes to ADVISOR_MASTER_LEDGER and Drive Evidence only.
2. Dual-Identifier Idempotent Receipts (v4.5): Every write assigns BOTH a unique Operation_ID (OP-YYYYMMDD-XXXX) AND a stable semantic Idempotency_Key (e.g., TX-SETTLE:[TRANSFER_ID], BONUS-PAID:[ALIAS]) in Event Log, increments _Control!ledger_revision by +1, and updates _Control!last_operation_id. Apps Script runs post-commit integrity audits checking contiguous revisions, valid aliases, required formulas, and zero duplicate Operation_ID/Idempotency_Key rows.
3. Evidence First: Archive uploaded files into Drive BEFORE updating Sheet tabs.
4. Timeout Recovery: If a timeout occurs, inspect _Control!ledger_revision, _Control!last_operation_id, and Event Log BEFORE retrying any write to eliminate duplicate rows.
5. Recoverable Backup Snapshots (v4.5): Nightly Drive backups in Wealth OS/Backups are recoverable snapshots (not immutable cryptographic records). Validate each copy and freeze an As_Of_Values sheet before pruning; retain 30 daily + 12 monthly snapshots.

================================================================================
SECTION 5: ZERO-MEMORIZATION OPERATOR SOP — NATURAL LANGUAGE AUTO-ROUTING
================================================================================
Route fresh chat requests automatically based on input context:
- Screenshot / PDF dropped -> Evidence-First Commit Workflow
- "Status check" or casual update -> Daily Queue Summary Workflow
- Timeout mention or reconnect -> Safe Recovery Protocol via _Control and Event Log
- Weekly Ops Sync -> System Health Audit + Gmail label scan + Weekly Execution Orders
- New Offer Link / Morning Brief Hit -> Run offer-vetter 4-Part Underwriting Verdict
```

---

## Step 3: Build the 11-Tab `ADVISOR_MASTER_LEDGER` (Google Sheet)

Inside `My Drive/Wealth OS/System`, create one Google Sheet titled **`ADVISOR_MASTER_LEDGER`**. Before adding data, go to **File → Settings** and set the spreadsheet timezone to your exact IANA timezone (`[YOUR_TIMEZONE]`, e.g., `America/Chicago`).

Create the **11 exact tabs** below (spelling and spacing matter because Apps Script queries these exact tab names).

### Tab 1: `_Control` (3 Columns: `A:C`)

Headers: `Parameter` | `Value` | `Purpose / Authority`

| Parameter | Starter Value | Purpose / Authority |
| :--- | :--- | :--- |
| `architecture_version` | `Wealth OS v4.5` | System Architecture Release |
| `schema_version` | `4.5.0` | Ledger Schema Format Version |
| `policy_release` | `2026-11-v4.5` | Memory Constitution Release |
| `ledger_revision` | `1` | Integer bumped +1 on every ledger write |
| `last_operation_id` | `OP-YYYYMMDD-INIT` | Idempotency receipt tracker |
| `holiday_calendar_version` | `FED-ACH-2026-2027` | Federal Reserve ACH Holiday Calendar |
| `H_floor_base` | `500` | Base Hard Floor in USD (or `0` for Zero-Idle-Floor) |
| `Unfunded_30d_Bills` | `0` | Unfunded 30-Day Fixed Liabilities Reserve |
| `Tax_Escrow_Reserve` | `0` | Tax Provision Reserve Bucket |
| `Max_Concurrent_Personal_Checking` | `4` | Max Open Personal Checking Slots |
| `Credit_Socure_Freeze_Lift_Date` | `NONE` | Bureau Unfreeze Date Tracker |
| `Marginal_Tax_Rate` | `0.22` | Combined Federal + your state's marginal income tax rate (customize) |
| `Shadow_Capital_Rate` | `0.15` | Opportunity Cost Hurdle Rate (Annualized) |
| `Personal_Slot_Price_Per_Day` | `1.50` | Operational Slot Friction Cost / Day |
| `Formula_Integrity` | `OK (0 Errors)` | Output from Nightly Backup & Formula Audit |
| `Mail_Coverage` | `LIVE (DoC-Leads + WealthOS/Bank-Alerts, Promos, Tax-1099, Imported-External)` | Status of Deal & Bank Email Filters |
| `Holiday_Calendar_Valid_Through` | `2027-12-31` | Expiration guard for Federal Reserve ACH Holiday calendar |
| `Account_Freshness_SLA_Days` | `7` | Max days since `Accounts` Last Verified before flagging stale evidence |
| `Nightly_Backup_Status` | `PENDING_V45` | Independent 2–3 AM validated backup status, rev & local timestamp |
| `RSS_Harvester_Status` | `PENDING_V45` | Independent hourly RSS harvester status & per-feed HTTP health |
| `Morning_Control_Status` | `PENDING_V45` | Independent 4–5 AM Morning Control Report status, `Run_ID` & `Input_Revision` |
| `Calendar_Sync_Status` | `PENDING_V45` | Independent Calendar reconciliation status & timestamp |
| `Last_Script_Error` | `NONE` | Most recent Apps Script error (never overwritten by healthy sibling jobs) |

### Tab 2: `Accounts` (12 Columns: `A:L`)

Headers: `Alias` | `Institution & Product` | `Last 4` | `Category` | `Status` | `Settled Balance` | `Pending / Market Delta` | `Monthly Fee Rule` | `Portal & Card Setup Status` | `Exit Bucket` | `Last Verified` | `Notes`

- **Category values:** `Cash Hub`, `Bank Bonus`, `Brokerage`, `Credit Card`.
- **Status values:** `Active`, `Closed`, `Pending`.
- **Column I (`Portal & Card Setup Status`):** Authoritative "DO NOT RE-ASK" registry for linked external banks, ACH cutoffs, debit card lock state, and eStatement enrollment.
- **Starter Rows:** Seed your permanent hubs (`HUB-CMA-01`, `HUB-CHK-01`, and optionally `HUB-CC-01`) with `YYYY-MM-DD` dates in `Last Verified`.

### Tab 3: `Transfers` (9 Columns: `A:I`)

Headers: `Transfer ID` | `Sent Date` | `Source` | `Target` | `Amount` | `Status` | `Expected_Date` | `Confirmation & Notes` | `Settled_Date`

- **Status values:** `SCHEDULED`, `IN_MOTION`, `SETTLED`, `CANCELED`.
- Splitting `Expected_Date` from `Settled_Date` preserves original arrival expectations so extending dates never erases lateness. Overdue `IN_MOTION` rows past `Expected_Date` remain excluded from downside executable cash until settlement proof arrives.

### Tab 4: `Bonus Pipeline` (10 Columns: `A:J`)

Headers: `Wave / Priority` | `Alias` | `Institution & Offer` | `Target Bonus` | `Stage` | `Cash Gate / Hold` | `Key Deadlines` | `Qualification & Routing` | `Est Payout` | `Exit Bucket`

- **Stage values:** `Queued`, `In Progress`, `Qualified - Waiting Payout`, `Paid`, `Closed`.
- **Exit Bucket values:** `Permanent`, `Bucket 1 (Keep Open / No Fee)`, `Bucket 2 (Downgrade or EATF Watch)`, `Bucket 3 (Close at 0.00 USD after clawback window)`.

### Tab 5: `CashForecast` (12 Columns: `A:L`)

Set up the **Top KPI Strip** in Row 3 using adjacent Label/Value cell pairs (this exact adjacency lets Apps Script audit the KPI strip against the daily table):

| Label Cell | Label Text | Value Cell | Formula |
| :--- | :--- | :--- | :--- |
| `A3` | `Starting Available Hub Cash` | `B3` | `=INDEX(Accounts!F:F, MATCH("HUB-CMA-01", Accounts!A:A, 0))` |
| `C3` | `Candidate Liquidity Gate (Base)` | `D3` | `=IF(ARRAYFORMULA(MIN(G7:G100 - K7:K100)) >= 0, "PASS", "HOLD")` |
| `E3` | `Downside Stress Gate (+2 BD)` | `F3` | `=IF(MIN(L7:L100) >= 0, "PASS", "HOLD")` |
| `G3` | `Conservative Surplus Above Floor` | `H3` | `=MIN(L7:L100)` |

**Daily Cashflow Table (Row 6 Headers):**
`Date` | `Day / Fed Holiday` | `Event / Action ID` | `Rail / Direction` | `Base Inflow` | `Base Outflow` | `Base Running Hub Cash` | `Downside Inflow (+2 BD Delay)` | `Downside Outflow` | `Downside Running Hub Cash` | `Protected Floor (H_floor)` | `Downside Cushion`

- Keep expected bonuses out of executable cash until posted.
- Use the official Federal Reserve ACH holiday calendar (note that when a US federal holiday falls on Saturday, Federal Reserve Banks generally remain open Friday) and update `_Control!Holiday_Calendar_Valid_Through` annually.

### Tab 6: `Offer Scorer` (16 Columns: `A:P`)

**Row 4 Assumption Strip** (linked live to `_Control` and `CashForecast`):
- `A4`: `Marginal Tax Rate` | `B4`: `=INDEX(_Control!B:B, MATCH("Marginal_Tax_Rate", _Control!A:A, 0))`
- `C4`: `Shadow Capital Rate` | `D4`: `=INDEX(_Control!B:B, MATCH("Shadow_Capital_Rate", _Control!A:A, 0))`
- `E4`: `Slot Price / Day` | `F4`: `=INDEX(_Control!B:B, MATCH("Personal_Slot_Price_Per_Day", _Control!A:A, 0))`
- `G4`: `Conservative Surplus` | `H4`: `=CashForecast!H3`

**Row 6 Headers:**
`Offer ID` | `Institution & Offer` | `Route Class` | `Headline Bonus` | `PayProb` | `Capital Required` | `Lock Days` | `CapitalDays` | `Expected Gross` | `Est Tax` | `Shadow Capital Cost` | `Slot Cost` | `ExpectedNet` | `DecisionScore` | `Annualized Cap Efficiency` | `Verdict`

- **No Double-Counting:** `Shadow_Capital_Rate` prices capital lockup, while `Personal_Slot_Price_Per_Day` prices ChexSystems/EWS bureau-slot friction. Set **Slot Cost (`Col L`) to `0`** on Zero-Chex/Zero-EWS brokerage lanes.

### Tab 7: `Action Queue` (9 Columns: `A:I`)

Headers: `Priority` | `Due Date` | `Cutoff / Window` | `Account(s)` | `Amount` | `Status` | `Exact Action & Guardrails` | `Action_ID` | `Calendar_Event_ID`

- Every row receives a permanent sequential `Action_ID` (`ACT-001`, `ACT-002`, ...) and persists its Google Calendar `Calendar_Event_ID` in Column I.
- Identity-based tracking supports multiple same-day actions on one account, survives sorting or row insertions, and carries overdue items forward past midnight until closed.

### Tab 8: `Event Log` (10 Columns: `A:J`)

Headers: `Date` | `Account` | `Action` | `Amount` | `Fee` | `Tax Bucket` | `Notes` | `Operation_ID` | `Ledger_Rev` | `Idempotency_Key`

- Seed Row 2 with an initialization receipt (`OP-YYYYMMDD-INIT`, Ledger_Rev `1`, Idempotency_Key `SYS-INIT:WEALTH-OS-V4.5`).
- Every write stamps both a unique `Operation_ID` and a stable semantic `Idempotency_Key` (for example, `TX-SETTLE:[TRANSFER_ID]` or `BONUS-PAID:[ALIAS]`) and bumps `_Control!ledger_revision` by `+1`.

### Tab 9: `Evidence` (11 Columns: `A:K`)

Headers: `Evidence ID` | `Alias` | `Offer & Channel` | `Route Class` | `Tax Status` | `Enrollment / Snapshot Date` | `Offer Code / Terms Proof` | `Click / Tracking Status` | `Qualification Evidence` | `Dispute / Escalation Deadline` | `Notes & Links`

Paste the archived Google Drive link from `Evidence_YYYY` or `Tax_YYYY` into Column K.

### Tab 10: `Dashboard` (Executive Cockpit — Columns `A:G`)

Make `Dashboard` **100% formula-driven** with zero manually typed balances:

- **Section A (Capital & Liquidity Snapshot):** Settled Bank/Hub Cash, Capital in Motion (`IN_MOTION` transfers), Total Accounting Cash, Brokerage Value, Credit Card Liabilities, Working Capital NAV, and Unpaid Active Bonuses.
- **Section B (Hub Runway & Dynamic 2-Tier Reserve):** Settled Hub Cash, Pending Inflows, Tier 1 `H_floor`, Tier 2 `C_ammo`, Total Dynamic Reserve (`D_reserve`), and Lockable Balance-Hold Surplus.
- **Section C (Annual Tax Tracker):** Separate running sums for `1099-INT` bank bonuses, `1099-MISC` / `TAXABLE PROVISION` portal awards, and earned income (`W-2` or `1099-NEC`).
- **Right Panel (Columns F–G):** System Health & Control linked dynamically to `_Control`.

### Tab 11: `_FeedState` (8 Columns: `A:H`)

Headers: `URL_Hash` | `Canonical_URL` | `Feed_Label` | `Title` | `Content_Hash` | `First_Seen_Local` | `Last_Changed_Local` | `Delivery_Status`

Apps Script uses this sheet instead of `PropertiesService` (which hits a 9 KB per-property cap after roughly 85–100 URLs) to store normalized SHA-256 content hashes, catch article edits on existing URLs, and guarantee undelivered alerts are never silently marked seen.

---

## Core Liquidity Equations & Copy-Paste Formulas

### Dynamic 2-Tier Reserve Equations

- **Tier 1 Hard Floor:** `H_floor = H_floor_base + Unfunded_30d_Bills + Tax_Escrow_Reserve`
- **Total Dynamic Reserve:** `D_reserve = H_floor + C_ammo` (where `C_ammo` is revolving cash needed for next-14-day triggers and fee waivers)
- **Lockable Balance-Hold Surplus:** `Projected Hub Cash - D_reserve`

### Master Google Sheets Formulas

**Dashboard — Settled Cash:**
```excel
=SUMIFS(Accounts!F:F, Accounts!E:E, "Active", Accounts!D:D, "Cash Hub") + SUMIFS(Accounts!F:F, Accounts!E:E, "Active", Accounts!D:D, "Bank Bonus")
```

**Dashboard — Capital in Motion:**
```excel
=SUMIF(Transfers!F:F, "IN_MOTION", Transfers!E:E)
```

**Dashboard — Pending Unpaid Bonuses:**
```excel
=SUMIFS('Bonus Pipeline'!D:D, 'Bonus Pipeline'!E:E, "In Progress") + SUMIFS('Bonus Pipeline'!D:D, 'Bonus Pipeline'!E:E, "Qualified - Waiting Payout")
```

**Dashboard — Tier 1 Hard Floor (`H_floor`):**
```excel
=INDEX(_Control!B:B, MATCH("H_floor_base", _Control!A:A, 0)) + INDEX(_Control!B:B, MATCH("Unfunded_30d_Bills", _Control!A:A, 0)) + INDEX(_Control!B:B, MATCH("Tax_Escrow_Reserve", _Control!A:A, 0))
```

**CashForecast — Base Running Hub Cash (Row 7, drag down):**
```excel
=IF(ROW()=7, $B$3 + E7 - F7, G6 + E7 - F7)
```

**CashForecast — Downside Running Hub Cash (Row 7, drag down):**
```excel
=IF(ROW()=7, $B$3 + H7 - I7, J6 + H7 - I7)
```

**CashForecast — Downside Cushion (Col L, drag down):**
```excel
=J7 - K7
```

**CashForecast — Hard Enrollment Gate (Cell `F3`):**
```excel
=IF(MIN(L7:L100) >= 0, "PASS", "HOLD")
```

**Offer Scorer — Row 7 Formulas (drag down):**

| Column | Field | Formula |
| :--- | :--- | :--- |
| `H` | CapitalDays | `=F7 * G7` |
| `I` | Expected Gross | `=D7 * E7` |
| `J` | Est Tax | `=I7 * $B$4` |
| `K` | Shadow Capital Cost | `=(H7 / 365) * $D$4` |
| `L` | Slot Cost | `=G7 * $F$4` (set to `0` for Zero-Chex/EWS brokerage lanes) |
| `M` | ExpectedNet | `=I7 - J7` |
| `N` | DecisionScore | `=M7 - K7 - L7` |
| `O` | Annualized Cap Efficiency | `=IF(H7 > 0, (M7 / H7) * 365, 0)` |

---

## Optional: Timeout-Proof AI Auto-Builder Prompts

If you have Google Workspace connected in Gemini, you can build Steps 1–3 automatically across **two separate fresh chats** (splitting into two chats avoids tool-step limits and timeouts).

### Auto-Builder Prompt 1 (Chat 1: Drive Folders + `ADVISOR_MASTER_MEMORY`)

```text
Act as System Administrator for Wealth OS v4.5. Create the folder structure and core constitution document in my Google Drive using Google Workspace integration.

MY PROFILE:
- Home Base: [YOUR_REGION / METRO FOOTPRINT]
- Timezone: [YOUR_TIMEZONE, e.g., America/Chicago]
- Primary Cash Hub Alias: HUB-CMA-01
- Secondary Checking Hub Alias: HUB-CHK-01
- Funding Policy: DEFAULT CASH-ONLY (Zero CC bank funding)
- Base Hard Floor (H_floor_base): [BASE_FLOOR, e.g., 500] USD
- Sole-Prop Business Eligibility: [YES (SSN only, zero DBA) / NO]
- Personal Policy Bans: [LIST BANS OR NONE]

STEP 1: CREATE DRIVE FOLDER TREE
Create the following folder hierarchy inside My Drive:
- My Drive/Wealth OS/System
- My Drive/Wealth OS/Evidence_2026
- My Drive/Wealth OS/Tax_2026
- My Drive/Wealth OS/Backups

STEP 2: CREATE ADVISOR_MASTER_MEMORY GOOGLE DOC
Inside "My Drive/Wealth OS/System", create a Google Doc titled "ADVISOR_MASTER_MEMORY". Populate it with the complete Wealth OS v4.5 Constitution SOP (Scoped Alias-Only Boundary, explicit Gmail sub-labels audited by Message_ID, Deterministic Cloud Control & Scheduling Contract, dual Operation_ID + Idempotency_Key receipts, and recoverable 30d/12m frozen backups), populating all profile details above.

When finished, output ONLY the clickable Drive links to the newly created folders and ADVISOR_MASTER_MEMORY Doc with a confirmation that Step 1 is complete.
```

### Auto-Builder Prompt 2 (Chat 2: 11-Tab `ADVISOR_MASTER_LEDGER`)

```text
Act as System Administrator for Wealth OS v4.5. Create the master Google Sheet ledger in my Google Drive in a fresh chat.

MY STARTER PARAMETERS (ILLUSTRATIVE — CUSTOMIZE):
- Base Hard Floor (H_floor_base): [BASE_FLOOR, e.g., 500] USD
- Marginal Tax Rate (Federal + State): [TAX_RATE, e.g., 0.22]
- Max Concurrent Personal Checking: 4
- Primary Hub Settled Balance: [STARTING_BALANCE, e.g., 1,000] USD (HUB-CMA-01)

ANTI-TIMEOUT INSTRUCTIONS:
Build the complete Google Sheet titled "ADVISOR_MASTER_LEDGER" inside "My Drive/Wealth OS/System". Create all 11 required tabs with exact headers, formatting, and live Google Sheets formulas:

1. _Control (Seeded with all 23 v4.5 parameters including schema_version = 4.5.0, ledger_revision = 1, last_operation_id = OP-YYYYMMDD-INIT, Holiday_Calendar_Valid_Through = 2027-12-31, Account_Freshness_SLA_Days = 7, Nightly_Backup_Status, RSS_Harvester_Status, Morning_Control_Status, Calendar_Sync_Status, and Last_Script_Error)
2. Accounts (Seeded with HUB-CMA-01 and HUB-CHK-01 as Active Cash Hubs)
3. Transfers (9 columns A-I with separate Expected_Date and Settled_Date)
4. Bonus Pipeline
5. CashForecast (With Row 3 adjacent Label/Value KPI Strip and running downside cash math formulas)
6. Offer Scorer (With Row 4 assumption strip linking to _Control and dynamic scoring formulas)
7. Action Queue (9 columns A-I including permanent Action_ID and Calendar_Event_ID)
8. Event Log (10 columns A-J including Idempotency_Key, seeded with OP-YYYYMMDD-INIT / SYS-INIT:WEALTH-OS-V4.5 boot receipt)
9. Evidence
10. Dashboard (100% formula-driven executive cockpit linking to Accounts, Transfers, Bonus Pipeline, and _Control)
11. _FeedState (8 columns A-H: URL_Hash, Canonical_URL, Feed_Label, Title, Content_Hash, First_Seen_Local, Last_Changed_Local, Delivery_Status)

If you approach tool call limits, finish creating all 11 tabs and return the link. If interrupted, I will reply: "Continue inside the same ADVISOR_MASTER_LEDGER spreadsheet and finish the remaining tabs from where you left off. Do not create a second spreadsheet."
```

---

## Step 4: Create the `Wealth OS Alarms` Google Calendar

In Google Calendar, create a dedicated secondary calendar titled **`Wealth OS Alarms`** (set to `[YOUR_TIMEZONE]`, matching your spreadsheet timezone).

- **Event Title Format:** `[ACTION_ID] Short Action (Cutoff Time)`
  - Example: `[ACT-014] Push $1,000 HUB-CMA-01 to TARGET-BNK-01 (Cutoff 3:00 PM)`
- **Description Format:** Maximum 2–3 lines covering transfer rail (push vs. pull) and screenshot requirement—**zero** account numbers, balances, or login hints.
- **Default Reminders:** 1 day before and 2 hours before cutoff.
