---
title: "Overview & Prerequisites"
description: "Understand the 100% Google-native Wealth OS v4.5 architecture, core financial guardrails, alias-only privacy model, and required tools."
order: 1
estimatedMinutes: 8
---

## What Is Wealth OS?

Wealth OS (v4.5) is a 100% Google-native, closed-loop personal financial tracking and bank/brokerage bonus optimization engine that runs 24/7 in Google's cloud—even while your computer is powered off.

Instead of relying on local desktop software or fragile browser scripts, Wealth OS separates deterministic cloud bookkeeping from AI-assisted analysis:

- **Google Apps Script (Deterministic Cloud Control Engine):** Runs unattended on fixed schedules to validate formulas, create frozen Drive snapshots, harvest deal RSS feeds, reconcile Google Calendar alarms by permanent ID, and email an authoritative `[WealthOS Morning Control Report]` every morning.
- **AI Financial Advisor (Analysis & Underwriting):** Interprets the morning report, runs quantitative underwriting math, evaluates offer terms, archives primary-source proofs, and drafts or commits dual-keyed ledger updates.
- **Human Operator (Sole Execution Layer):** Remains the only party that logs into financial portals, initiates manual ACH transfers, and uploads primary-source confirmations.

> **Note:** This guide is educational and non-commercial. It provides an organizational framework and does not constitute financial, tax, or legal advice. Always verify current bank terms and consult a qualified tax professional for federal and state reporting rules in your jurisdiction.

---

## The 6-Layer Source-of-Truth Hierarchy

When information across tools conflicts, Wealth OS resolves discrepancies strictly from Layer 1 down to Layer 6:

| Layer | Google Tool | Role in Wealth OS | What NEVER Goes Here |
| :--- | :--- | :--- | :--- |
| **Layer 1 (Raw Proof)** | Google Drive (`Evidence_YYYY` / `Tax_YYYY`) | Ground truth for uploaded bank PDFs, offer-terms screenshots, transfer confirmations, and tax forms. | Unverified summaries |
| **Layer 2 (Live State)** | Google Sheets (`ADVISOR_MASTER_LEDGER`) | Sole authority for live balances, in-flight ACH transfers, `CashForecast`, `Bonus Pipeline`, `Offer Scorer`, `Action Queue`, `Event Log`, `_Control`, and `_FeedState`. | Raw account numbers, routing numbers, or passwords |
| **Layer 3 (Permanent Rules)** | Google Docs (`ADVISOR_MASTER_MEMORY`) | Qualitative guardrails, banking loop rules, bureau velocity caps, tax rules, and operator SOPs. | Live balances, open deadlines, or daily tasks |
| **Layer 4 (Alarms)** | Google Calendar (`Wealth OS Alarms`) | Rebuildable deadline and cutoff alarms reconciled by permanent `Action_ID` and `Calendar_Event_ID`, with overdue carry-forward. | Account balances, login info, or long notes |
| **Layer 5 (Brain & Underwriter)** | AI Advisor (Gemini + `offer-vetter` protocol + optional cloud schedules) | Reads Drive live (or via sanitized context), runs math checks, scores offers, updates Sheets/Calendar, archives proofs, and generates daily/weekly/monthly briefings. | Hardcoded balances, static dates, or blind automated ledger overwrites |
| **Layer 6 (Intake & Scouting)** | Gmail explicit sub-labels, Apps Script RSS Harvester & optional NotebookLM | Automated RSS deal digests, active-bank warning alerts, live bank notifications, targeted promo capture, and static reference guides. | Authoritative completion status, raw credentials, or third-party bank logins |

---

## Core Financial & Privacy Guardrails

Every formula, script check, and workflow in this guide enforces five foundational rules.

### 1. Scoped Alias-Only Privacy Boundary

Wealth OS draws a strict line between structured text surfaces and private document vaults:

- **Structured Text & Prompt Surfaces (Zero-PII / Alias-Only):** `ADVISOR_MASTER_LEDGER`, `ADVISOR_MASTER_MEMORY`, Google Calendar events, Apps Script code, Gmail alert emails, and AI memory **never** contain raw account numbers, routing numbers, SSNs, or passwords. Every account is referenced solely by an alias such as `HUB-CMA-01`, `HUB-CHK-01`, `HUB-CC-01`, or `TARGET-BNK-01`.
- **Private Document Vaults (Original-Byte Storage):** Private Google Drive folders (`Wealth OS/Evidence_YYYY` and `Wealth OS/Tax_YYYY`) act as restricted document archives. Crop or redact sensitive digits on screenshots when convenient, without blocking official bank statements or tax PDFs you need for recordkeeping.

### 2. Default Cash-Only Mandate

The baseline policy forbids credit-card float and credit-card bank funding unless explicitly enabled in your personal constitution. Every bonus move is backed by settled cash sitting above your protected floor.

### 3. Push-Only ACH Discipline & Hub Loop

To minimize fraud flags, returned-transfer risk, and brokerage holds, funds follow a strict push-only loop:

1. **Outbound:** **Push** funds from your Primary Cash Hub (`HUB-CMA-01`) to the target bonus account (`TARGET-BNK-01`).
2. **Rest Period:** Let incoming deposits rest **3 to 7 business days** before initiating outward movement.
3. **Return:** **Push** funds from the target account to your Secondary Checking Hub (`HUB-CHK-01`), then **push** back to `HUB-CMA-01`.
4. **Hard Rule:** Never initiate an inbound ACH pull directly into a brokerage Cash Management Account (CMA), and verify `HUB-CHK-01` settled cash independently covers any linked credit-card AutoPay (`HUB-CC-01`).

### 4. Dynamic 2-Tier Reserve & Downside Stress Gate

In-flight (`IN_MOTION`) ACH transfers count toward total accounting cash, **never** spendable cash today. Before enrolling in any new balance-hold offer, your dated `CashForecast` must pass both:

- **Base Case:** Running hub cash stays above your protected floor (`H_floor`).
- **Downside Stress Case:** Running hub cash stays above `H_floor` even if every expected inflow is delayed by **+2 business days** across Federal Reserve ACH holidays, with overdue inflows excluded until settlement proof arrives.

Only settled cash above your Total Dynamic Reserve (`D_reserve = H_floor + C_ammo`) is eligible to lock into balance-hold promotions.

### 5. Bureau Hygiene, 3-Tier Routes & 3-Bucket Exits

- **Route Classification:** Offers are scored conservatively as **Tier A `CONTRACTUAL`** (95%–100% payout probability), **Tier B `EMPIRICAL-DP`** (65%–85%), or **Tier C `STRICT PORTAL-YMMV`** (50%–75%).
- **5-Lane Parallelization:** Manage bureau velocity across five uncoupled lanes—(1) Personal Checking (capped by `_Control!Max_Concurrent_Personal_Checking`, default `4`), (2) Sole-Prop Business Checking, (3) Zero-Chex/Zero-EWS Brokerage & Fintech, (4) Cashback Portals, and (5) Paid-in-Full Credit Ladder. Space ChexSystems credit union inquiries by at least 30 days.
- **3-Bucket Exit Rules:** Assign every account an exit path at onboarding—**Bucket 1** (Keep Open / No Fee), **Bucket 2** (Downgrade or Early Account Termination Fee watch), or **Bucket 3** (Drain to `$0.00` and close in good standing with written confirmation after the clawback window ends).

---

## Prerequisites: What You Need

### Free Core Stack (100% Free)

Every deterministic component of Wealth OS runs on a **free personal Google Account (18+)**:

- **Google Drive:** Folder tree for system files, evidence vaults, tax vaults, and validated backups.
- **Google Sheets:** Houses the 11-tab `ADVISOR_MASTER_LEDGER`.
- **Google Docs:** Houses the `ADVISOR_MASTER_MEMORY` operating constitution.
- **Google Apps Script:** Runs the 24/7 Cloud Control Engine directly inside your spreadsheet at zero cost.
- **Gmail:** Hosts explicit intake labels, automated filters, and Apps Script control reports.
- **Google Calendar:** Hosts the `Wealth OS Alarms` secondary calendar.

### AI Advisor Layer (Free Manual Path vs. Optional Paid Automation)

You can operate Layer 5 in two ways:

| Capability | Free Personal Google Account | Optional Paid Google AI Pro Plan |
| :--- | :--- | :--- |
| **Deterministic 24/7 Cloud Engine** (Backups, RSS, Morning Control Report, Calendar Sync) | Fully included (free via Apps Script) | Fully included (free via Apps Script) |
| **Interactive Offer Underwriting & Math Checks** | Paste sanitized ledger excerpts/links into any AI chat | Direct live read/write via Connected Google Workspace Apps |
| **Persistent Personal Intelligence Memory & Scheduled Cloud Briefings** | Run prompts manually in fresh chats | Automated via Personal Intelligence Memory & Gemini Scheduled Actions |

> **Tip:** Even if you use a paid AI plan for convenience, the Apps Script layer is designed to remain 100% independent. If AI automation is ever paused or disabled, your backups, active-bank RSS warnings, calendar alarms, and morning control email continue running without interruption.

### Google Account Settings Checklist (Before Starting)

If you plan to connect Gemini directly to Google Workspace:

1. Use a **personal Google Account (18+)**—not a work, school, or supervised account.
2. Confirm **Keep Activity** is turned **ON** at `https://myactivity.google.com/product/gemini`.
3. Inside **Gmail → Settings → General**, turn **ON** both **Smart features in Gmail, Chat, and Meet** and **Smart features in other Google products**.

---

## End-to-End Setup Roadmap

Follow the remaining four sections of this guide in order:

1. **Workspace & Ledger Setup:** Build your Drive folder tree, `ADVISOR_MASTER_MEMORY` constitution Doc, 11-tab `ADVISOR_MASTER_LEDGER` Sheet, and `Wealth OS Alarms` Calendar.
2. **Apps Script Automation:** Install the `Code.gs` deterministic cloud engine and enable its four time-driven triggers.
3. **Intake & AI Workflow:** Configure Gmail labels/filters, RSS deal harvesting, the `offer-vetter` underwriting protocol, and optional cloud scheduled briefings.
4. **Daily Operations & Safety:** Run the 5-test verification suite and 7-test reliability stress suite, then adopt the daily/monthly hygiene cadence.
