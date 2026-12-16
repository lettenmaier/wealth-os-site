---
title: "Daily Operations, Verification & Safety"
description: "Run the Day-1 verification and reliability stress suites, follow pre-upload redaction rules, recover safely from timeouts, and maintain long-term ledger integrity."
order: 5
estimatedMinutes: 12
---

## Daily & Weekly Operator Routine

Wealth OS is designed for **fresh standalone chats** so transcripts never bloat. Because live state lives in Google Sheets and permanent rules live in Google Docs, every interaction routes cleanly by context:

| What You Do | Automated / Expected Workflow |
| :--- | :--- |
| **Check your morning email (`[WealthOS Morning Control Report]`)** | Confirm `Execution_Gate: PASS`, `Last_Script_Error: NONE`, overdue items, and same-day ACH cutoffs. |
| **Drop a transfer confirmation, balance screenshot, or 1099 PDF** | **Evidence-First Commit:** Archive original file to `Evidence_YYYY` (or `Tax_YYYY`), log Drive URL in `Evidence`, commit dual-keyed row to `Event Log`, bump `ledger_revision` +1. |
| **Ask `"Status check"` in a fresh chat** | **Daily Queue Summary:** Reads `Action Queue`, `Transfers`, `CashForecast`, and today's control report. |
| **Share a new promo link or offer terms screenshot** | **Underwriting Verdict:** Executes the 4-part `offer-vetter` protocol against live `_Control`, `CashForecast`, and `Offer Scorer`. |
| **Monday morning review** | **Weekly Ops Sync:** Audits all `_Control` health statuses, 14-day deadlines, explicit Gmail sub-labels, and external inbox reminders. |
| **1st of every month** | **Monthly Hygiene:** Reviews 30-day `CloseEligibleDate`/`ClawbackEnd` windows, YTD tax buckets, and prunes any stale AI memory entries. |

---

## Pre-Upload Redaction & Browser Hygiene Checklist

### Before Enrolling in Any Offer (Browser Hygiene)

- [ ] Use a clean browser profile with **ad blockers, tracking blockers, and VPNs disabled** before clicking promo or cashback portal links.
- [ ] Capture timestamped full-page screenshots of the offer terms, promo code entry, and final enrollment confirmation.
- [ ] Lock any unused bonus debit card immediately upon physical or digital activation.

### Before Dropping Any File or Prompt Into Chat (Privacy Audit)

- [ ] **Structured Text Rule:** Verify you are pasting **zero** raw bank account numbers, routing numbers, SSNs, or passwords into chat prompts, Sheets, Docs, or Calendar events. Use alias IDs (`HUB-CMA-01`, `TARGET-BNK-01`) only.
- [ ] **Screenshot Cropping:** When taking confirmation screenshots (balances, ACH receipts, bonus postings), crop out full account/routing numbers and street addresses before uploading when practical—only the last 4 digits, date, amount, and confirmation ID are needed.
- [ ] **Official PDFs (Scoped Vault Exception):** Official bank statements and 1099 PDFs can be archived directly into your private `My Drive/Wealth OS/Evidence_YYYY` or `Tax_YYYY` vaults without altering original bytes; when summarizing them into `ADVISOR_MASTER_LEDGER`, transcribe only alias-safe figures and the private Drive URL.

---

## Idempotency, Commit Safety & Timeout Recovery

### Dual-Identifier Idempotency

Every write to `ADVISOR_MASTER_LEDGER` must stamp **both**:

1. **Unique `Operation_ID`:** `OP-YYYYMMDD-XXXX` (also written to `_Control!last_operation_id`).
2. **Stable Semantic `Idempotency_Key`:** Deterministic business key such as `TX-SETTLE:[TRANSFER_ID]` or `BONUS-PAID:[ALIAS]`.
3. **Revision Bump:** Increment `_Control!ledger_revision` by `+1` and record the new integer in `Event Log!Ledger_Rev`.

Apps Script's `auditEventLog_` checks every morning for duplicate `Operation_ID` values, duplicate `Idempotency_Key` values, or mismatched revisions—automatically tripping an `UNKNOWN/HOLD` execution gate if anything drifts.

### Safe Timeout Recovery Protocol

If an AI chat or Workspace tool call times out mid-write:

1. **Do NOT immediately retry the write.**
2. Open a fresh chat (or inspect the spreadsheet directly) and read `_Control!ledger_revision`, `_Control!last_operation_id`, and the bottom rows of `Event Log`.
3. If the target `Idempotency_Key` is already present, the commit succeeded—do not write a duplicate row. If absent, complete only the missing steps cleanly.

---

## Verification & Reliability Test Suites

Complete both test suites before relying on Wealth OS for live cash movements.

### 5-Test Day-1 Verification Suite

1. **Test 1 — Memory & Context Check (Fresh Chat):**
   Ask: *"What is my Wealth OS setup and where do my master files live?"* Confirm your advisor cites `Wealth OS/System`, `ADVISOR_MASTER_LEDGER`, and `ADVISOR_MASTER_MEMORY` without prompting.
2. **Test 2 — Live Workspace Boot Test (Fresh Chat):**
   Ask: *"Boot Wealth OS v4.5. Read `ADVISOR_MASTER_MEMORY` and `ADVISOR_MASTER_LEDGER` from Drive, verify all 11 tabs and `_Control` parameters, check my Gmail `DoC-Leads` and explicit `WealthOS` sub-labels, and give me a concise System Health & Liquidity Readiness summary."*
3. **Test 3 — `offer-vetter` Dry Run:**
   Share a sample public bank offer link or terms screenshot and ask: *"Vet this offer for my pipeline and tell me if it clears my `CashForecast` Downside Gate."* Confirm the exact 4-part output format.
4. **Test 4 — Evidence-First Commit:**
   Drop a redacted sample balance screenshot with *"Log this"*. Confirm the file archives to `Evidence_YYYY`, `EV-001` logs in `Evidence`, both `Operation_ID` and `Idempotency_Key` appear in `Event Log`, and `_Control!ledger_revision` bumps from `1` to `2`.
5. **Test 5 — Cloud Closed-Loop Dry Run:**
   Run `runNightlyBackupAndAudit` and `runMorningControlCoordinator` manually inside Apps Script (verifying zero errors, frozen `As_Of_Values` snapshot, and `[WealthOS Morning Control Report]` email), verify any configured Gemini Scheduled Actions show **Active**, and run a live dry run of the Morning Command Brief prompt.

### 7-Test Reliability Stress Suite

1. **Same-Account Collision Test:** Add two open `Action Queue` items for the same account alias due the same day, then run `runDaytimeCalendarSync`. Confirm both receive distinct Calendar events with unique `Action_ID` values.
2. **Row-Sort Stability Test:** Sort or insert a row in `Action Queue` and re-run `runDaytimeCalendarSync`. Confirm `Created=0` and zero duplicate Calendar events.
3. **Malformed Date Alert Test:** Enter an invalid date (e.g., `2026-02-30`) on an open test row and run `runMorningControlCoordinator`. Confirm `[WealthOS Morning Control Report]` explicitly flags the malformed date instead of silently skipping it.
4. **Replayed Event Idempotency Test:** Temporarily duplicate an `Idempotency_Key` in `Event Log` and run `runMorningControlCoordinator`. Confirm it raises a ledger integrity flag and flips `Execution_Gate` to `UNKNOWN/HOLD` (then clean up the test row).
5. **Same-URL Content Edit Test:** Alter the stored `Content_Hash` on an active-bank row in `_FeedState` and run `runDoCRssHarvester`. Confirm the updated post surfaces as an alert rather than being suppressed by URL-only deduplication.
6. **Overdue Carry-Forward Test:** Set an open test action's `Due Date` to yesterday and run `runDaytimeCalendarSync`. Confirm it survives midnight, carries forward onto today's Calendar with an `[OVERDUE]` tag, and appears in the Morning Control Report.
7. **AI-Off Independence Test:** Pause all AI Scheduled Actions (if used). Confirm nightly frozen backups, hourly active-bank RSS alerts, 4-hour daytime Calendar sync, and the 4:00–5:00 AM `[WealthOS Morning Control Report]` email remain 100% operational.

---

## 25-Step End-to-End Setup Checklist

### Phase 1: Prerequisites & Privacy
- [ ] **Step 1:** Confirm personal Google Account (18+), Keep Activity ON (if using Gemini Personal Intelligence), and Gmail Smart Features enabled.
- [ ] **Step 2:** Review the Scoped Alias-Only Boundary (zero raw account numbers, routing numbers, SSNs, or passwords in structured surfaces).

### Phase 2: AI Configuration & Underwriting Protocol
- [ ] **Step 3:** Toggle Memory ON in Personal Intelligence settings (if using Gemini Pro).
- [ ] **Step 4:** Enable **Google Workspace** under Connected Apps and leave unneeded connectors (Photos, YouTube, Wallet, Contacts) OFF.
- [ ] **Step 5:** Save the customized Wealth OS v4.5 Master Admin Prompt in Instructions for Gemini (or keep ready for manual chats).
- [ ] **Step 6:** Seed static permanent anchors only in Memory summary (zero live balances or temporary dates).
- [ ] **Step 7:** Enable Daily brief connected to Google Calendar and Tasks (optional).
- [ ] **Step 8:** Save the `offer-vetter` Skill (or create the `OFFER_VETTER_PROTOCOL` fallback Doc in `Wealth OS/System`).

### Phase 3: Drive Tree & Master Files
- [ ] **Step 9:** Create `My Drive/Wealth OS/System`, `Evidence_2026`, `Tax_2026`, and `Backups`.
- [ ] **Step 10:** Create and customize `ADVISOR_MASTER_MEMORY` inside `Wealth OS/System`.
- [ ] **Step 11:** Create `ADVISOR_MASTER_LEDGER` inside `Wealth OS/System` with all 11 tabs (`_Control` through `_FeedState`) and matching spreadsheet timezone.
- [ ] **Step 12:** Verify `Expected_Date`/`Settled_Date`, `Action_ID`/`Calendar_Event_ID`, `Idempotency_Key`, and adjacent `CashForecast` KPI cells calculate with `0` formula errors.

### Phase 4: Apps Script Cloud Engine
- [ ] **Step 13:** Open `ADVISOR_MASTER_LEDGER` → **Extensions → Apps Script**.
- [ ] **Step 14:** Paste `Code.gs` v4.5.1, customize `CONFIG.TZ`, `CONFIG.ACTIVE_BANKS`, `CONFIG.SECONDARY_HUB_ALIAS`, and `CONFIG.PRIMARY_CARD_ALIAS`, align Script Project timezone, and save.
- [ ] **Step 15:** Manually run `runNightlyBackupAndAudit` and `runMorningControlCoordinator` to authorize permissions, then create the exact **4 time-driven triggers** (`2–3 AM`, `Hourly`, `4–5 AM`, `Every 4 hours`).

### Phase 5: Gmail, RSS & Calendar
- [ ] **Step 16:** Confirm native hourly RSS harvesting runs cleanly into `_FeedState` (and optionally add a backup email digest subscription).
- [ ] **Step 17:** Create `DoC-Leads` and `WealthOS` with all four sub-labels (`Bank-Alerts`, `Promos`, `Tax-1099`, `Imported-External`).
- [ ] **Step 18:** Create all **5 Gmail filters** using explicit sub-labels (capturing `[WealthOS Morning Control Report]`, `[WealthOS Active-Bank-Alert]`, `[WealthOS Script-Error]`, and `from:noreply-apps-scripts-notifications@google.com`).
- [ ] **Step 19:** Create the dedicated **`Wealth OS Alarms`** secondary Google Calendar in `[YOUR_TIMEZONE]` with default 1-day and 2-hour reminders.

### Phase 6: Cloud Scheduled Briefings *(Optional Paid AI Feature)*
- [ ] **Step 20:** Schedule the Daily 6:30 AM Morning Command & Offer Sweep (after the 4:00–5:00 AM Apps Script coordinator).
- [ ] **Step 21:** Schedule the Weekly Monday 6:30 AM Ops Sync and Monthly 1st-of-Month 7:00 AM Audit.
- [ ] **Step 22:** Verify all 3 schedules show **Active** under **Scheduled** (staying under the 10-schedule cap) with notifications enabled.

### Phase 7: Verification & Stress Testing
- [ ] **Step 23:** Pass Verification Tests 1 and 2 (Memory Check + Live Workspace Boot).
- [ ] **Step 24:** Pass Verification Tests 3 and 4 (`offer-vetter` Dry Run + Evidence-First Commit bumping `ledger_revision` to `2`).
- [ ] **Step 25:** Pass Verification Test 5 and all 7 Reliability Stress Suite tests.

---

## Ongoing Maintenance Schedule

- **Monthly (2 Minutes — 1st of Every Month):** Inspect your AI Memory summary and delete any auto-saved balances, temporary transfer dates, or expired promo deadlines so `ADVISOR_MASTER_LEDGER` remains sole live truth.
- **Quarterly:** Open the **Scheduled** sidebar (if using cloud AI schedules) and confirm none of the 3 schedules auto-paused due to inactivity.
- **Annually (Instruction Refresh):** Before Google's 18-month retention window expires, open Instructions for Gemini and re-save your Master Admin Prompt.
- **Annually (Restore Rehearsal & Holiday Calendar):** Open a recent snapshot in `Wealth OS/Backups`, confirm `As_Of_Values`, formulas, and `Evidence` links restore cleanly into a separate test spreadsheet, create new `Evidence_YYYY`/`Tax_YYYY` folders, and update `_Control!Holiday_Calendar_Valid_Through` before it expires.

---

## Troubleshooting Quick Reference

| Symptom | Likely Cause | Fix |
| :--- | :--- | :--- |
| **`Timezone mismatch` in Morning Control Report** | Sheet, Apps Script project, Calendar, or `CONFIG.TZ` disagree. | Set all four to the exact same IANA timezone (`[YOUR_TIMEZONE]`), then re-run `runMorningControlCoordinator`. |
| **`Execution_Gate: UNKNOWN/HOLD` with formula issue** | A formula shows `#REF!`, `#N/A`, `#DIV/0!`, `#NULL!`, or `Loading...`, or a tab has fewer than 5 formulas. | Inspect the exact cell reported in `[WealthOS Morning Control Report]`, repair the formula, and re-run `runNightlyBackupAndAudit`. |
| **`CashForecast KPI surplus differs from table min`** | `CashForecast!H3` doesn't cover all dated rows in `L7:L100` or KPI labels aren't adjacent to value cells. | Expand the `MIN(L7:L...)` range to cover every dated forecast row and keep KPI labels directly left of values. |
| **`unknown source/target alias` in Transfers audit** | Transfer references an alias not listed in `Accounts` or `validAliases`. | Add the account row to `Accounts`, or add a permanent external source alias (e.g., `PAYROLL`, `MERCHANT`) to `validAliases` in `Code.gs`. |
| **`Stale active accounts` warning** | An `Active` account's `Last Verified` date exceeds `_Control!Account_Freshness_SLA_Days` (default `7`). | Verify current balance in the bank portal, update `Accounts!K` (`YYYY-MM-DD`), and log any change. |
| **AI cannot read Drive or Gmail** | `Keep Activity` is OFF, Gmail Smart Features are OFF, or Google Workspace Connected App is toggled OFF. | Re-enable all three prerequisites in account settings, then start a fresh chat. |
| **Scheduled AI briefing stopped arriving** | Inactivity auto-pause on cloud schedules. | Re-enable under **Scheduled**; meanwhile rely on your 4:00–5:00 AM `[WealthOS Morning Control Report]` email, which runs independently. |
