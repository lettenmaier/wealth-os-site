---
title: "Apps Script Cloud Automation"
description: "Install the deterministic Google Apps Script v4.5.1 Cloud Control Engine for validated frozen backups, hourly RSS harvesting, morning control reports, and identity-based calendar sync."
order: 3
estimatedMinutes: 15
---

## Why Deterministic Cloud Control Belongs in Apps Script

LLMs excel at reading complex offer terms and reasoning about tradeoffs, but they should never be the sole guardian of spreadsheet integrity, backups, or deadline alarms.

Wealth OS puts every repeatable safety check into a single-file Google Apps Script (`Code.gs`) attached directly to `ADVISOR_MASTER_LEDGER`. It runs 24/7 inside Google's cloud—even when your computer is off or AI scheduling is paused—using four time-driven functions:

1. **`runNightlyBackupAndAudit` (2:00–3:00 AM):** Acquires a script lock, scans all 11 tabs for formula errors (including `#NULL!` and `Loading...`) and suspiciously low formula counts, creates a recoverable Drive snapshot in `Wealth OS/Backups` with a frozen `As_Of_Values` tab, validates the copy before pruning (`30` daily + `12` monthly retention), and updates `Formula_Integrity` and `Nightly_Backup_Status`.
2. **`runDoCRssHarvester` (Every hour):** Polls your configured bank and brokerage RSS feeds into `_FeedState`, hashes normalized post content (SHA-256) to detect edits to existing articles, sends immediate `[WealthOS Active-Bank-Alert]` emails on active-bank warnings or updates, queues ordinary leads for a single daily digest, tracks per-feed HTTP status, and marks items delivered only after email send succeeds.
3. **`runMorningControlCoordinator` (4:00–5:00 AM):** Runs as one sequenced coordinator before your morning briefing—flushes queued RSS leads into one daily `[DoC-RSS Digest]`, reconciles overdue and upcoming 48-hour `Action Queue` items into `Wealth OS Alarms`, checks Sheet/Script/Calendar timezone alignment, audits account freshness SLA, secondary hub coverage, overdue `IN_MOTION` transfers, dual-keyed `Event Log` integrity, integer-cent `CashForecast` downside cushions, Federal Reserve holiday expiration, and active `Bonus Pipeline` deadlines, then emails one authoritative `[WealthOS Morning Control Report]`.
4. **`runDaytimeCalendarSync` (Every 4 hours):** Reconciles newly added, edited, or closed `Action Queue` rows into Google Calendar in place during the day so afternoon additions receive same-day alarms.

---

## Configuration Checklist Before Pasting

Customize these fields inside the `CONFIG` object at the top of `Code.gs`:

| Config Key | What to Put Here |
| :--- | :--- |
| `TZ` | Your exact IANA timezone (e.g., `'America/Chicago'`, `'America/New_York'`, `'America/Los_Angeles'`). Must match your Google Sheet, Apps Script project settings, and Calendar timezone. |
| `CALENDAR_NAME` | `'Wealth OS Alarms'` (falls back to your default calendar if not found). |
| `SECONDARY_HUB_ALIAS` | Alias of your checking hub that pays credit-card AutoPay (default `'HUB-CHK-01'`). |
| `PRIMARY_CARD_ALIAS` | Alias of your primary credit card liability tracker (default `'HUB-CC-01'`). |
| `ACTIVE_BANKS` | Lowercase names of institutions where you currently hold open accounts so edits or early-pull warnings trigger immediate alerts. |
| `FEEDS` | RSS feed URLs to monitor. Pre-populated with public bank/brokerage bonus RSS feeds; add or replace URLs as needed. |
| `ORDINARY_EXCLUDES` | Lowercase keywords to filter noise out of the daily digest (active-bank warnings bypass this filter). |

> **Warning:** Before running any function, confirm your Apps Script project timezone matches `CONFIG.TZ` by opening **Project Settings (gear icon) → General settings → Time zone** (or verify `appsscript.json`). The morning coordinator actively flags any mismatch between Sheet, Script, and Calendar timezones.

---

## Deterministic Cloud Control Engine (`Code.gs` v4.5.1)

Open `ADVISOR_MASTER_LEDGER`, click **Extensions → Apps Script**, delete any placeholder code in `Code.gs`, and paste the script below:

```javascript
/**
 * Wealth OS v4.5.1 — Deterministic Cloud Control Engine (Code.gs)
 *
 * REQUIRED BEFORE FIRST RUN:
 *   Customize CONFIG.TZ, CONFIG.ACTIVE_BANKS, CONFIG.SECONDARY_HUB_ALIAS,
 *   and CONFIG.PRIMARY_CARD_ALIAS below.
 *
 * OPTIONAL:
 *   Add Script Property HEARTBEAT_PING_URL for independent dead-man's-switch alerts.
 *
 * Time-Driven Triggers (configure in your local timezone):
 *   1) runNightlyBackupAndAudit     — Day timer: 2:00 AM to 3:00 AM
 *   2) runDoCRssHarvester           — Hour timer: Every hour
 *   3) runMorningControlCoordinator — Day timer: 4:00 AM to 5:00 AM
 *   4) runDaytimeCalendarSync       — Hour timer: Every 4 hours
 */

const CONFIG = {
  TZ: '[YOUR_TIMEZONE]', // Replace with valid IANA timezone, e.g., 'America/Chicago'
  CALENDAR_NAME: 'Wealth OS Alarms',
  ROOT_FOLDER: 'Wealth OS',
  BACKUP_FOLDER: 'Backups',
  SECONDARY_HUB_ALIAS: 'HUB-CHK-01',
  PRIMARY_CARD_ALIAS: 'HUB-CC-01',
  DAILY_RETENTION_DAYS: 30,
  MONTHLY_RETENTION_DAYS: 365,
  FEED_STATE_MAX_ROWS: 600,
  ACTION_HORIZON_DAYS: 2,
  ERROR_TOKENS: ['#REF!', '#DIV/0!', '#VALUE!', '#NAME?', '#N/A', '#NUM!', '#ERROR!', '#NULL!', 'Loading...'],
  FEEDS: [
    // Public bank/brokerage bonus RSS feed examples — replace or extend as desired
    { label: 'Bank Bonuses', url: 'https://www.doctorofcredit.com/category/bank-account-bonuses/feed/' },
    { label: 'Brokerage Bonuses', url: 'https://www.doctorofcredit.com/category/brokerage-bonuses/feed/' }
  ],
  ACTIVE_BANKS: [
    // Replace with lowercase names of financial institutions where you hold active accounts
    'example-bank-a', 'example-bank-b', 'example-brokerage-a'
  ],
  WARNING_TERMS: [
    'pulled', 'expired', 'dead', 'ended', 'clawback', 'no longer', 'direct deposit',
    'fee', 'shut down', 'shutdown', 'changed', 'update', 'early', 'warning'
  ],
  ORDINARY_EXCLUDES: [
    // Add lowercase keywords for non-bank promo categories you want to skip in daily digests
    'credit card', 'merchant offer', 'shopping portal', 'gift card'
  ],
  CLOSED_ACTION_STATUSES: ['DONE', 'COMPLETED', 'CANCELED', 'CANCELLED', 'SKIPPED'],
  REQUIRED_SHEETS: [
    '_Control', 'Accounts', 'Transfers', 'Bonus Pipeline', 'CashForecast',
    'Offer Scorer', 'Action Queue', 'Event Log', 'Evidence', 'Dashboard', '_FeedState'
  ]
};

function assertConfigured_() {
  if (!CONFIG.TZ || CONFIG.TZ.indexOf('[') !== -1) {
    throw new Error('Set CONFIG.TZ to a valid IANA timezone (e.g., America/Chicago) before running.');
  }
}

function runNightlyBackupAndAudit() {
  assertConfigured_();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) throw new Error('Could not acquire script lock for runNightlyBackupAndAudit.');
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  try {
    const now = new Date();
    const tz = CONFIG.TZ;
    const stamp = Utilities.formatDate(now, tz, 'yyyy-MM-dd_HHmm');
    const displayTime = Utilities.formatDate(now, tz, 'yyyy-MM-dd HH:mm');
    const isFirstOfMonth = Utilities.formatDate(now, tz, 'dd') === '01';
    const controlMap = readControlMap_(ss);
    const rev = controlMap['ledger_revision'] || '0';

    const formulaAudit = auditFormulas_(ss);
    const formulaStatus = formulaAudit.issues.length === 0
      ? 'OK (0 Errors)'
      : `ALERT (${formulaAudit.issues.length} Formula Issue(s))`;

    const rootFolder = getOrCreateSubfolder_(DriveApp.getRootFolder(), CONFIG.ROOT_FOLDER);
    const backupFolder = getOrCreateSubfolder_(rootFolder, CONFIG.BACKUP_FOLDER);
    const prefix = isFirstOfMonth ? 'MONTHLY_ADVISOR_MASTER_LEDGER_Rev' : 'ADVISOR_MASTER_LEDGER_Rev';
    const backupName = `${prefix}${rev}_${stamp}`;

    const copiedFile = DriveApp.getFileById(ss.getId()).makeCopy(backupName, backupFolder);
    if (!copiedFile || !copiedFile.getId()) throw new Error('Backup creation failed.');
    freezeBackupSnapshotValues_(copiedFile.getId(), displayTime, rev);

    const verifiedCopy = DriveApp.getFileById(copiedFile.getId());
    if (!verifiedCopy || verifiedCopy.isTrashed()) throw new Error('Backup validation failed before pruning.');

    const dailyCutoffMs = now.getTime() - (CONFIG.DAILY_RETENTION_DAYS * 86400000);
    const monthlyCutoffMs = now.getTime() - (CONFIG.MONTHLY_RETENTION_DAYS * 86400000);
    let prunedCount = 0;
    const files = backupFolder.getFiles();
    while (files.hasNext()) {
      const f = files.next();
      if (f.getId() === verifiedCopy.getId()) continue;
      const name = f.getName();
      const createdMs = f.getDateCreated().getTime();
      if (name.indexOf('MONTHLY_ADVISOR_MASTER_LEDGER_Rev') === 0) {
        if (createdMs < monthlyCutoffMs) { f.setTrashed(true); prunedCount++; }
      } else if (name.indexOf('ADVISOR_MASTER_LEDGER_Rev') === 0) {
        if (createdMs < dailyCutoffMs) { f.setTrashed(true); prunedCount++; }
      }
    }

    writeControlValue_(ss, 'Formula_Integrity', formulaStatus);
    writeControlValue_(ss, 'Nightly_Backup_Status', `OK (Rev ${rev} - ${displayTime} | Frozen | Pruned ${prunedCount})`);

    if (formulaAudit.issues.length > 0) {
      sendAlertEmail_(
        `[WealthOS Bank-Alert] Nightly Formula Audit Flagged ${formulaAudit.issues.length} Issue(s)`,
        `Evaluated: ${displayTime}\nLedger Revision: ${rev}\n\nIssues:\n- ${formulaAudit.issues.join('\n- ')}`
      );
    }
  } catch (err) {
    recordScriptError_(ss, 'Nightly_Backup_Status', 'runNightlyBackupAndAudit', err);
    throw err;
  } finally {
    lock.releaseLock();
  }
}

function runDoCRssHarvester() {
  assertConfigured_();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) throw new Error('Could not acquire script lock for runDoCRssHarvester.');
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  try {
    harvestFeedsCore_(ss);
  } catch (err) {
    recordScriptError_(ss, 'RSS_Harvester_Status', 'runDoCRssHarvester', err);
    throw err;
  } finally {
    lock.releaseLock();
  }
}

function harvestFeedsCore_(ss) {
  const now = new Date();
  const displayTime = Utilities.formatDate(now, CONFIG.TZ, 'yyyy-MM-dd HH:mm');
  const feedSheet = getOrCreateFeedStateSheet_(ss);
  const existingData = feedSheet.getDataRange().getValues();
  const stateByUrlHash = {};
  for (let r = 1; r < existingData.length; r++) {
    const hash = String(existingData[r][0] || '').trim();
    if (!hash) continue;
    stateByUrlHash[hash] = {
      rowIdx: r + 1,
      urlHash: hash,
      canonicalUrl: String(existingData[r][1] || ''),
      feedLabel: String(existingData[r][2] || ''),
      title: String(existingData[r][3] || ''),
      contentHash: String(existingData[r][4] || ''),
      firstSeen: String(existingData[r][5] || ''),
      lastChanged: String(existingData[r][6] || ''),
      deliveryStatus: String(existingData[r][7] || '')
    };
  }

  const feedStatuses = [], immediateAlerts = [], queuedRecords = [], pendingUpdates = [], pendingAppends = [];
  CONFIG.FEEDS.forEach(feed => {
    try {
      const resp = UrlFetchApp.fetch(feed.url, { muteHttpExceptions: true });
      const code = resp.getResponseCode();
      feedStatuses.push(`${feed.label}:${code}`);
      if (code !== 200) return;

      const doc = XmlService.parse(resp.getContentText());
      const channel = doc.getRootElement().getChild('channel');
      if (!channel) { feedStatuses.push(`${feed.label}:NO_CHANNEL`); return; }

      channel.getChildren('item').forEach(item => {
        const title = (item.getChildText('title') || '').trim();
        const rawLink = (item.getChildText('link') || '').trim();
        const desc = stripHtml_(item.getChildText('description') || '');
        const pubDateStr = (item.getChildText('pubDate') || '').trim();
        if (!rawLink) return;

        const canonicalUrl = canonicalizeUrl_(rawLink);
        const urlHash = shortSha256_(canonicalUrl);
        const contentHash = shortSha256_(`${title.toLowerCase()}|${desc.toLowerCase().slice(0, 800)}`);
        const prev = stateByUrlHash[urlHash];
        const isNew = !prev;
        const isChanged = !isNew && prev.contentHash !== contentHash;
        if (!isNew && !isChanged) return;

        const lowerCombined = `${title} ${desc.slice(0, 400)}`.toLowerCase();
        const matchedBank = CONFIG.ACTIVE_BANKS.find(b => lowerCombined.indexOf(b) !== -1);
        const hasWarningTerm = CONFIG.WARNING_TERMS.some(w => lowerCombined.indexOf(w) !== -1);
        const isActiveBankAlert = Boolean(matchedBank && (isChanged || hasWarningTerm));
        const isOrdinaryExcluded = CONFIG.ORDINARY_EXCLUDES.some(k => title.toLowerCase().indexOf(k) !== -1);

        let targetStatus = 'FILTERED_OUT';
        if (isActiveBankAlert) {
          targetStatus = 'PENDING_IMMEDIATE';
          immediateAlerts.push({
            tag: isChanged ? 'UPDATED' : 'NEW',
            bank: matchedBank.toUpperCase(),
            feed: feed.label,
            title,
            url: canonicalUrl,
            pubDate: pubDateStr,
            urlHash
          });
        } else if (!isOrdinaryExcluded) {
          targetStatus = 'QUEUED_DIGEST';
          queuedRecords.push({ tag: isChanged ? 'UPDATED' : 'NEW', feed: feed.label, title, url: canonicalUrl });
        }

        const record = {
          urlHash,
          canonicalUrl,
          feedLabel: feed.label,
          title,
          contentHash,
          firstSeen: isNew ? displayTime : prev.firstSeen,
          lastChanged: displayTime,
          deliveryStatus: targetStatus
        };
        if (isNew) pendingAppends.push(record);
        else pendingUpdates.push({ rowIdx: prev.rowIdx, record });
        stateByUrlHash[urlHash] = record;
      });
    } catch (feedErr) {
      feedStatuses.push(`${feed.label}:ERR(${String(feedErr).slice(0, 40)})`);
    }
  });

  if (immediateAlerts.length > 0) {
    const subj = `[WealthOS Active-Bank-Alert] ${immediateAlerts.length} Active-Bank Update(s) / Warning(s)`;
    const lines = [`Wealth OS v4.5.1 Active-Bank Alert — ${displayTime}`, ''];
    immediateAlerts.forEach((a, i) => {
      lines.push(`${i + 1}. [${a.tag} | ${a.bank} | ${a.feed}] ${a.title}`);
      lines.push(`   URL: ${a.url}`);
      lines.push(`   Published: ${a.pubDate}`);
      lines.push('');
    });
    sendAlertEmail_(subj, lines.join('\n'));
    const sentHashes = new Set(immediateAlerts.map(a => a.urlHash));
    pendingAppends.forEach(r => { if (sentHashes.has(r.urlHash)) r.deliveryStatus = 'SENT_IMMEDIATE'; });
    pendingUpdates.forEach(u => { if (sentHashes.has(u.record.urlHash)) u.record.deliveryStatus = 'SENT_IMMEDIATE'; });
  }

  pendingUpdates.forEach(u => {
    const rec = u.record;
    feedSheet.getRange(u.rowIdx, 1, 1, 8).setValues([[
      rec.urlHash, rec.canonicalUrl, rec.feedLabel, rec.title,
      rec.contentHash, rec.firstSeen, rec.lastChanged, rec.deliveryStatus
    ]]);
  });
  if (pendingAppends.length > 0) {
    const rows = pendingAppends.map(rec => [
      rec.urlHash, rec.canonicalUrl, rec.feedLabel, rec.title,
      rec.contentHash, rec.firstSeen, rec.lastChanged, rec.deliveryStatus
    ]);
    feedSheet.getRange(feedSheet.getLastRow() + 1, 1, rows.length, 8).setValues(rows);
  }

  pruneFeedStateSheet_(feedSheet, CONFIG.FEED_STATE_MAX_ROWS);
  const hasFeedFailure = feedStatuses.some(s => s.indexOf(':200') === -1);
  writeControlValue_(
    ss,
    'RSS_Harvester_Status',
    `${hasFeedFailure ? 'WARN' : 'OK'} (${displayTime} | ${feedStatuses.join(', ')} | Alerts:${immediateAlerts.length} Queued:${queuedRecords.length})`
  );
  return { feedStatuses, immediateCount: immediateAlerts.length, queuedCount: queuedRecords.length, hasFeedFailure };
}

function runMorningControlCoordinator() {
  assertConfigured_();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) throw new Error('Could not acquire script lock for runMorningControlCoordinator.');
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  try {
    const now = new Date();
    const tz = CONFIG.TZ;
    const todayYmd = Utilities.formatDate(now, tz, 'yyyy-MM-dd');
    const displayTime = Utilities.formatDate(now, tz, 'yyyy-MM-dd HH:mm');
    const runId = `MCR-${Utilities.formatDate(now, tz, 'yyyyMMdd-HHmmss')}`;

    const rssResult = harvestFeedsCore_(ss);
    const digestCount = flushQueuedRssDigest_(ss, todayYmd, displayTime);
    const calResult = reconcileActionQueueCalendar_(ss, todayYmd, displayTime);

    const controlMap = readControlMap_(ss);
    const rev = controlMap['ledger_revision'] || '0';
    const policyVer = controlMap['policy_release'] || 'UNKNOWN';
    const slaDays = Number(controlMap['account_freshness_sla_days'] || controlMap['freshness_sla_days'] || 7);

    const reasons = [];
    let gate = 'PASS';

    const cal = getTargetCalendar_();
    if (ss.getSpreadsheetTimeZone() !== tz) reasons.push(`Timezone mismatch: Sheet=${ss.getSpreadsheetTimeZone()} vs ${tz}`);
    if (Session.getScriptTimeZone() !== tz) reasons.push(`Timezone mismatch: Script=${Session.getScriptTimeZone()} vs ${tz}`);
    if (cal.getTimeZone() !== tz) reasons.push(`Timezone mismatch: Calendar=${cal.getTimeZone()} vs ${tz}`);

    const formulaAudit = auditFormulas_(ss);
    if (formulaAudit.issues.length > 0) {
      gate = 'UNKNOWN/HOLD';
      reasons.push(`Formula/Schema errors (${formulaAudit.issues.length})`);
    }
    writeControlValue_(
      ss,
      'Formula_Integrity',
      formulaAudit.issues.length === 0 ? 'OK (0 Errors)' : `ALERT (${formulaAudit.issues.length} Issue(s))`
    );

    const acctAudit = auditAccounts_(ss, todayYmd, slaDays);
    if (acctAudit.staleAccounts.length > 0) {
      reasons.push(`Stale active accounts (> ${slaDays}d): ${acctAudit.staleAccounts.join(', ')}`);
    }
    if (acctAudit.hubCoverageGapCents > 0) {
      gate = 'HOLD';
      reasons.push(`${CONFIG.SECONDARY_HUB_ALIAS} shortfall vs ${CONFIG.PRIMARY_CARD_ALIAS}: $${(acctAudit.hubCoverageGapCents / 100).toFixed(2)}`);
    }

    const txAudit = auditTransfers_(ss, todayYmd, acctAudit.validAliases);
    if (txAudit.issues.length > 0) {
      reasons.push(`Transfer flags (${txAudit.issues.length}): ${txAudit.issues.slice(0, 4).join('; ')}`);
    }

    const logAudit = auditEventLog_(ss, rev);
    if (logAudit.issues.length > 0) {
      gate = 'UNKNOWN/HOLD';
      reasons.push(`Ledger integrity flags: ${logAudit.issues.join('; ')}`);
    }

    const cfAudit = auditCashForecastAndHolidays_(ss, controlMap, todayYmd);
    if (cfAudit.gateStatus !== 'PASS') {
      gate = cfAudit.gateStatus;
      reasons.push(`CashForecast Downside Gate is ${cfAudit.gateStatus} (${cfAudit.minCushionDisplay})`);
    }
    if (cfAudit.mismatchWarning) reasons.push(cfAudit.mismatchWarning);
    if (cfAudit.holidayWarning) reasons.push(cfAudit.holidayWarning);

    const bonusAlerts = auditBonusDeadlines_(ss, todayYmd);
    if (rssResult.hasFeedFailure) reasons.push(`RSS feed fetch issue: ${rssResult.feedStatuses.join(', ')}`);
    if (calResult.invalidRows.length > 0) reasons.push(`Action Queue malformed dates: ${calResult.invalidRows.join('; ')}`);

    const reportLines = [
      '========================================================================',
      'WEALTH OS v4.5.1 — AUTHORITATIVE MORNING CONTROL REPORT',
      '========================================================================',
      `Run_ID:                      ${runId}`,
      `Evaluated_At:                ${displayTime} (${tz})`,
      `Input_Revision:              Rev ${rev}`,
      `Policy_Version:              ${policyVer}`,
      `Oldest_Critical_Evidence:    ${acctAudit.oldestVerifiedYmd || 'UNKNOWN'}`,
      `Execution_Gate:              ${gate}`,
      `Reasons:                     ${reasons.length ? reasons.join(' | ') : 'ALL CHECKS CLEAR'}`,
      '',
      '--- 1. ACTION QUEUE (OVERDUE + NEXT 48H) ---',
      calResult.activeSummary.length ? calResult.activeSummary.join('\n') : 'No overdue or 48h actions.',
      `Calendar Sync: Created=${calResult.created}, Updated=${calResult.updated}, Closed=${calResult.closed}`,
      '',
      '--- 2. TRANSFERS (IN_MOTION / OVERDUE / DATA FLAGS) ---',
      txAudit.overdueList.length
        ? 'OVERDUE IN_MOTION (Excluded from Downside Cash):\n' + txAudit.overdueList.join('\n')
        : 'Zero overdue IN_MOTION transfers.',
      txAudit.inMotionSummary.length ? '\nActive IN_MOTION:\n' + txAudit.inMotionSummary.join('\n') : '',
      txAudit.issues.length ? '\nTransfer Data/Schema Flags:\n- ' + txAudit.issues.join('\n- ') : '',
      '',
      '--- 3. BONUS PIPELINE DEADLINES (<= 7 DAYS OR OVERDUE) ---',
      bonusAlerts.length ? bonusAlerts.join('\n') : 'No active bonus deadlines within 7 days.',
      '',
      '--- 4. LIQUIDITY & HUB CHECK ---',
      `CashForecast Downside Gate:  ${cfAudit.gateStatus} | Min Downside Cushion: ${cfAudit.minCushionDisplay}`,
      `${CONFIG.SECONDARY_HUB_ALIAS} Settled: $${(acctAudit.hubSettledCents / 100).toFixed(2)} | ${CONFIG.PRIMARY_CARD_ALIAS} Liability: $${(acctAudit.cardDebtCents / 100).toFixed(2)}`,
      `Fed Holiday Valid Through:   ${controlMap['holiday_calendar_valid_through'] || 'UNSET'}`,
      '',
      '--- 5. AUTOMATION & INTEGRITY HEALTH ---',
      `RSS Daily Digest Sent:       ${digestCount} lead(s) (${rssResult.feedStatuses.join(', ')})`,
      `Formula Audit:               ${formulaAudit.issues.length === 0 ? 'OK (0 Errors)' : formulaAudit.issues.join('; ')}`,
      `Nightly_Backup_Status:       ${controlMap['nightly_backup_status'] || 'UNKNOWN'}`,
      `Last_Script_Error:           ${controlMap['last_script_error'] || 'NONE'}`,
      '========================================================================'
    ];

    sendAlertEmail_(`[WealthOS Morning Control Report] ${todayYmd} | Gate: ${gate} | Rev ${rev}`, reportLines.join('\n'));
    writeControlValue_(ss, 'Morning_Control_Status', `OK (${runId} | Rev ${rev} | Gate:${gate} | ${displayTime})`);
    pingOptionalHeartbeat_();
  } catch (err) {
    recordScriptError_(ss, 'Morning_Control_Status', 'runMorningControlCoordinator', err);
    throw err;
  } finally {
    lock.releaseLock();
  }
}

function runDaytimeCalendarSync() {
  assertConfigured_();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error('Could not acquire script lock for runDaytimeCalendarSync.');
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  try {
    const now = new Date();
    reconcileActionQueueCalendar_(
      ss,
      Utilities.formatDate(now, CONFIG.TZ, 'yyyy-MM-dd'),
      Utilities.formatDate(now, CONFIG.TZ, 'yyyy-MM-dd HH:mm')
    );
  } catch (err) {
    recordScriptError_(ss, 'Calendar_Sync_Status', 'runDaytimeCalendarSync', err);
    throw err;
  } finally {
    lock.releaseLock();
  }
}

function reconcileActionQueueCalendar_(ss, todayYmd, displayTime) {
  const sheet = ss.getSheetByName('Action Queue');
  if (!sheet) throw new Error('Missing Action Queue tab.');
  const cal = getTargetCalendar_();
  const data = sheet.getDataRange().getValues();
  const headers = data[0].map(h => String(h || '').trim());
  let idCol = headers.indexOf('Action_ID'), evCol = headers.indexOf('Calendar_Event_ID');
  if (idCol === -1) { idCol = 7; sheet.getRange(1, idCol + 1).setValue('Action_ID'); }
  if (evCol === -1) { evCol = 8; sheet.getRange(1, evCol + 1).setValue('Calendar_Event_ID'); }

  let maxActNum = 0;
  for (let r = 1; r < data.length; r++) {
    const m = String(data[r][idCol] || '').match(/^ACT-(\d+)$/i);
    if (m) maxActNum = Math.max(maxActNum, parseInt(m[1], 10));
  }

  const horizonYmd = addDaysYmd_(todayYmd, CONFIG.ACTION_HORIZON_DAYS);
  let created = 0, updated = 0, closed = 0;
  const activeSummary = [], invalidRows = [];

  for (let r = 1; r < data.length; r++) {
    const row = data[r], rowNum = r + 1;
    const accts = String(row[3] || '').trim(), desc = String(row[6] || '').trim();
    if (!accts && !desc) continue;

    let actionId = String(row[idCol] || '').trim();
    if (!actionId) {
      maxActNum++;
      actionId = `ACT-${String(maxActNum).padStart(3, '0')}`;
      sheet.getRange(rowNum, idCol + 1).setValue(actionId);
    }

    const status = String(row[5] || '').trim().toUpperCase();
    const storedEventId = String(row[evCol] || '').trim();
    if (CONFIG.CLOSED_ACTION_STATUSES.indexOf(status) !== -1) {
      if (storedEventId) {
        try { const existingEv = cal.getEventById(storedEventId); if (existingEv) existingEv.deleteEvent(); } catch (ignore) {}
        sheet.getRange(rowNum, evCol + 1).setValue('');
        closed++;
      }
      continue;
    }

    const parsed = parseDateToLocalYmd_(row[1], CONFIG.TZ);
    if (!parsed.ok) { invalidRows.push(`${actionId} (Row ${rowNum}): ${parsed.reason}`); continue; }

    const isOverdue = parsed.ymd < todayYmd;
    if (!isOverdue && parsed.ymd > horizonYmd) continue;

    const cutoff = String(row[2] || '').trim();
    const amtFmt = formatMoneyStrict_(row[4]);
    const title = `[${actionId}] ${isOverdue ? 'OVERDUE ' : ''}${accts}${amtFmt ? ' (' + amtFmt + ')' : ''}${cutoff ? ' - ' + cutoff : ''}`.trim();
    const body = `${desc}\nDue: ${parsed.ymd}${isOverdue ? ' (CARRIED FORWARD OVERDUE)' : ''}\n(Synced by Action_ID from ADVISOR_MASTER_LEDGER. Zero raw account numbers.)`;
    const targetYmd = isOverdue ? todayYmd : parsed.ymd;
    const targetDate = ymdToLocalNoonDate_(targetYmd);

    activeSummary.push(`${isOverdue ? '[OVERDUE] ' : ''}[${actionId}] Due ${parsed.ymd} | ${accts} ${amtFmt} | ${cutoff || 'No cutoff'} | ${desc.slice(0, 90)}`);

    let ev = null;
    if (storedEventId) { try { ev = cal.getEventById(storedEventId); } catch (ignore) { ev = null; } }
    if (ev) {
      const currentEvYmd = Utilities.formatDate(ev.getAllDayStartDate(), CONFIG.TZ, 'yyyy-MM-dd');
      if (ev.getTitle() !== title || ev.getDescription() !== body || currentEvYmd !== targetYmd) {
        ev.setTitle(title); ev.setDescription(body); ev.setAllDayDate(targetDate); updated++;
      }
    } else {
      const newEv = cal.createAllDayEvent(title, targetDate, { description: body });
      sheet.getRange(rowNum, evCol + 1).setValue(newEv.getId());
      created++;
    }
  }
  writeControlValue_(ss, 'Calendar_Sync_Status', `OK (${displayTime} | +${created} / ~${updated} / -${closed} | OpenWindow:${activeSummary.length})`);
  return { created, updated, closed, activeSummary, invalidRows };
}

function flushQueuedRssDigest_(ss, todayYmd, displayTime) {
  const feedSheet = getOrCreateFeedStateSheet_(ss);
  const data = feedSheet.getDataRange().getValues();
  const queued = [];
  for (let r = 1; r < data.length; r++) {
    if (String(data[r][7] || '').trim() === 'QUEUED_DIGEST') {
      queued.push({
        rowIdx: r + 1,
        url: String(data[r][1] || ''),
        feed: String(data[r][2] || ''),
        title: String(data[r][3] || ''),
        changed: String(data[r][6] || '')
      });
    }
  }
  if (queued.length === 0) return 0;
  const lines = [`Wealth OS v4.5.1 Daily RSS Digest — ${displayTime}`, ''];
  queued.forEach((q, idx) => {
    lines.push(`${idx + 1}. [${q.feed}] ${q.title}`);
    lines.push(`   URL: ${q.url}`);
    lines.push(`   Detected: ${q.changed}`);
    lines.push('');
  });
  sendAlertEmail_(`[DoC-RSS Digest] ${todayYmd} — ${queued.length} New/Updated Deal Lead(s)`, lines.join('\n'));
  queued.forEach(q => feedSheet.getRange(q.rowIdx, 8).setValue('SENT_DIGEST'));
  return queued.length;
}

function auditFormulas_(ss) {
  const issues = [];
  CONFIG.REQUIRED_SHEETS.forEach(name => { if (!ss.getSheetByName(name)) issues.push(`Missing required tab: ${name}`); });
  ss.getSheets().forEach(sheet => {
    const vals = sheet.getDataRange().getDisplayValues();
    for (let r = 0; r < vals.length; r++) {
      for (let c = 0; c < vals[r].length; c++) {
        const v = String(vals[r][c] || '').trim();
        if (CONFIG.ERROR_TOKENS.indexOf(v) !== -1) issues.push(`${sheet.getName()}!R${r + 1}C${c + 1} has ${v}`);
      }
    }
  });
  ['Dashboard', 'CashForecast', 'Offer Scorer'].forEach(tabName => {
    const sh = ss.getSheetByName(tabName);
    if (!sh) return;
    let formulaCount = 0;
    sh.getDataRange().getFormulas().forEach(row => row.forEach(cell => { if (cell && cell.charAt(0) === '=') formulaCount++; }));
    if (formulaCount < 5) issues.push(`${tabName} has suspiciously few formulas (${formulaCount})`);
  });
  return { issues };
}

function auditAccounts_(ss, todayYmd, slaDays) {
  const sheet = ss.getSheetByName('Accounts');
  // Add external income/source aliases here if referenced in Transfers
  const validAliases = new Set(['SYSTEM', 'EXTERNAL', 'PAYROLL', 'MERCHANT']);
  const staleAccounts = [];
  let oldestVerifiedYmd = '', hubSettledCents = 0, cardDebtCents = 0;
  if (!sheet) return { validAliases, staleAccounts, oldestVerifiedYmd, hubSettledCents, cardDebtCents, hubCoverageGapCents: 0 };
  const rows = sheet.getDataRange().getValues();
  for (let r = 1; r < rows.length; r++) {
    const alias = String(rows[r][0] || '').trim().toUpperCase();
    const status = String(rows[r][4] || '').trim().toUpperCase();
    if (!alias) continue;
    validAliases.add(alias);
    const balCents = toCents_(rows[r][5]);
    if (alias === CONFIG.SECONDARY_HUB_ALIAS) hubSettledCents = balCents;
    if (alias === CONFIG.PRIMARY_CARD_ALIAS) cardDebtCents = Math.abs(balCents);
    if (status === 'ACTIVE') {
      const parsed = parseDateToLocalYmd_(rows[r][10], CONFIG.TZ);
      if (!parsed.ok) staleAccounts.push(`${alias}(unverified)`);
      else {
        if (!oldestVerifiedYmd || parsed.ymd < oldestVerifiedYmd) oldestVerifiedYmd = parsed.ymd;
        const ageDays = diffDaysYmd_(parsed.ymd, todayYmd);
        if (ageDays > slaDays) staleAccounts.push(`${alias}(${ageDays}d old)`);
      }
    }
  }
  return {
    validAliases,
    staleAccounts,
    oldestVerifiedYmd,
    hubSettledCents,
    cardDebtCents,
    hubCoverageGapCents: Math.max(0, cardDebtCents - hubSettledCents)
  };
}

function auditTransfers_(ss, todayYmd, validAliases) {
  const sheet = ss.getSheetByName('Transfers');
  const overdueList = [], inMotionSummary = [], issues = [];
  if (!sheet) return { overdueList, inMotionSummary, issues };
  const rows = sheet.getDataRange().getValues();
  for (let r = 1; r < rows.length; r++) {
    const txId = String(rows[r][0] || '').trim();
    if (!txId) continue;
    const src = String(rows[r][2] || '').trim().toUpperCase();
    const dst = String(rows[r][3] || '').trim().toUpperCase();
    const amtFmt = formatMoneyStrict_(rows[r][4]);
    const status = String(rows[r][5] || '').trim().toUpperCase();
    const expParsed = parseDateToLocalYmd_(rows[r][6], CONFIG.TZ);
    const settledParsed = rows[r].length > 8 ? parseDateToLocalYmd_(rows[r][8], CONFIG.TZ) : { ok: false };
    if (src && !validAliases.has(src)) issues.push(`${txId}: unknown source alias ${src}`);
    if (dst && !validAliases.has(dst)) issues.push(`${txId}: unknown target alias ${dst}`);
    if (status === 'IN_MOTION') {
      if (!expParsed.ok) issues.push(`${txId}: IN_MOTION missing/invalid Expected_Date (${expParsed.reason})`);
      else {
        const line = `${txId} | ${src} -> ${dst} | ${amtFmt} | Expected: ${expParsed.ymd}`;
        inMotionSummary.push(line);
        if (expParsed.ymd < todayYmd) overdueList.push(line);
      }
    } else if (status === 'SETTLED' && !settledParsed.ok) {
      issues.push(`${txId}: SETTLED missing Settled_Date`);
    }
  }
  return { overdueList, inMotionSummary, issues };
}

function auditEventLog_(ss, controlRevStr) {
  const sheet = ss.getSheetByName('Event Log');
  const issues = [];
  if (!sheet) return { issues: ['Missing Event Log tab'] };
  const rows = sheet.getDataRange().getValues();
  const seenOps = new Set(), seenKeys = new Set();
  let maxRev = 0;
  for (let r = 1; r < rows.length; r++) {
    const opId = String(rows[r][7] || '').trim();
    const revNum = Number(rows[r][8]);
    const idemKey = rows[r].length > 9 ? String(rows[r][9] || '').trim() : '';
    if (opId) { if (seenOps.has(opId)) issues.push(`Duplicate Operation_ID: ${opId}`); seenOps.add(opId); }
    if (idemKey) { if (seenKeys.has(idemKey)) issues.push(`Duplicate Idempotency_Key: ${idemKey}`); seenKeys.add(idemKey); }
    if (!isNaN(revNum) && revNum > maxRev) maxRev = revNum;
  }
  const controlRev = Number(controlRevStr);
  if (!isNaN(controlRev) && maxRev > 0 && maxRev !== controlRev) {
    issues.push(`Revision mismatch: _Control=${controlRev} vs Event Log max=${maxRev}`);
  }
  return { issues };
}

function auditCashForecastAndHolidays_(ss, controlMap, todayYmd) {
  const cf = ss.getSheetByName('CashForecast');
  let gateStatus = 'UNKNOWN', minCushionDisplay = 'UNKNOWN', mismatchWarning = '', holidayWarning = '';
  if (cf) {
    const raw = cf.getDataRange().getValues();
    let kpiSurplusCents = null, tableHeaderRow = -1, downsideCol = -1, floorCol = -1;
    for (let r = 0; r < raw.length; r++) {
      for (let c = 0; c < raw[r].length; c++) {
        const text = String(raw[r][c] || '').trim();
        if (/downside stress gate/i.test(text) && c + 1 < raw[r].length) {
          const adj = String(raw[r][c + 1] || '').trim().toUpperCase();
          if (adj === 'PASS' || adj === 'HOLD') gateStatus = adj;
        }
        if (/conservative surplus above floor/i.test(text) && c + 1 < raw[r].length && raw[r][c + 1] !== '') {
          if (!isNaN(Number(String(raw[r][c + 1]).replace(/[$,\s]/g, '')))) kpiSurplusCents = toCents_(raw[r][c + 1]);
        }
        if (/^downside (running hub cash|hub cash)/i.test(text)) { tableHeaderRow = r; downsideCol = c; }
        if (/^protected floor/i.test(text) && tableHeaderRow === r) floorCol = c;
      }
      if (tableHeaderRow === r && floorCol === -1) {
        for (let c = 0; c < raw[r].length; c++) {
          if (/^protected floor/i.test(String(raw[r][c] || '').trim())) floorCol = c;
        }
      }
    }
    let minCushionCents = null, minCushionDate = '';
    if (tableHeaderRow !== -1 && downsideCol !== -1) {
      for (let r = tableHeaderRow + 1; r < raw.length; r++) {
        const dParsed = parseDateToLocalYmd_(raw[r][0], CONFIG.TZ);
        if (!dParsed.ok) continue;
        const downVal = raw[r][downsideCol];
        if (downVal === '' || downVal === null || isNaN(Number(String(downVal).replace(/[$,\s]/g, '')))) continue;
        const cushionCents = toCents_(downVal) - (floorCol !== -1 ? toCents_(raw[r][floorCol]) : 0);
        if (minCushionCents === null || cushionCents < minCushionCents) {
          minCushionCents = cushionCents;
          minCushionDate = dParsed.ymd;
        }
      }
    }
    if (minCushionCents !== null) {
      minCushionDisplay = `$${(minCushionCents / 100).toFixed(2)} (trough ${minCushionDate})`;
      if (minCushionCents < 0) gateStatus = 'HOLD';
      if (kpiSurplusCents !== null && Math.abs(kpiSurplusCents - minCushionCents) > 1) {
        mismatchWarning = 'CashForecast KPI surplus differs from table min.';
      }
    } else if (kpiSurplusCents !== null) {
      minCushionDisplay = `$${(kpiSurplusCents / 100).toFixed(2)} (KPI)`;
      if (kpiSurplusCents < 0) gateStatus = 'HOLD';
    }
  }
  const parsed = parseDateToLocalYmd_(controlMap['holiday_calendar_valid_through'], CONFIG.TZ);
  if (!parsed.ok) holidayWarning = 'Holiday_Calendar_Valid_Through is missing/invalid in _Control.';
  else if (diffDaysYmd_(todayYmd, parsed.ymd) <= 30) {
    holidayWarning = `Federal Reserve ACH holiday calendar expires soon (${parsed.ymd}).`;
  }
  return { gateStatus, minCushionDisplay, mismatchWarning, holidayWarning };
}

function auditBonusDeadlines_(ss, todayYmd) {
  const sheet = ss.getSheetByName('Bonus Pipeline');
  const alerts = [];
  if (!sheet) return alerts;
  const rows = sheet.getDataRange().getValues();
  for (let r = 1; r < rows.length; r++) {
    const alias = String(rows[r][1] || '').trim();
    const offer = String(rows[r][2] || '').trim();
    const stage = String(rows[r][4] || '').trim();
    const lowerStage = stage.toLowerCase();
    if (!alias) continue;
    if (lowerStage.indexOf('in progress') === -1 && lowerStage.indexOf('awaiting payout') === -1 && lowerStage.indexOf('qualified') === -1) continue;
    const cleaned = String(rows[r][6] || '').replace(/\b(opened|checked|paid|settled|funded|verified|submitted|activated|posted)\s+\d{4}-\d{2}-\d{2}/gi, '');
    const dates = new Set(cleaned.match(/\d{4}-\d{2}-\d{2}/g) || []);
    const payoutStr = rows[r][8] instanceof Date ? Utilities.formatDate(rows[r][8], CONFIG.TZ, 'yyyy-MM-dd') : String(rows[r][8] || '');
    (payoutStr.match(/\d{4}-\d{2}-\d{2}/g) || []).forEach(d => dates.add(d));
    Array.from(dates).sort().forEach(dYmd => {
      const daysLeft = diffDaysYmd_(todayYmd, dYmd);
      if (daysLeft <= 7) {
        alerts.push(`[${daysLeft < 0 ? 'OVERDUE ' + Math.abs(daysLeft) + 'd' : 'T-' + daysLeft + 'd'}] ${alias} (${offer} | ${stage}) -> ${dYmd}`);
      }
    });
  }
  return alerts;
}

function freezeBackupSnapshotValues_(fileId, displayTime, rev) {
  const copySs = SpreadsheetApp.openById(fileId);
  const snapSheet = copySs.insertSheet('As_Of_Values');
  const rows = [['WEALTH OS RECOVERABLE SNAPSHOT — FROZEN AS-OF VALUES', `Rev ${rev}`, displayTime]];
  ['Dashboard', 'Accounts', 'Transfers', '_Control'].forEach(name => {
    const sh = copySs.getSheetByName(name);
    if (!sh) return;
    rows.push(['', '', ''], [`=== ${name} ===`, '', '']);
    sh.getDataRange().getDisplayValues().forEach(r => rows.push(r));
  });
  const maxCols = rows.reduce((m, r) => Math.max(m, r.length), 1);
  snapSheet.getRange(1, 1, rows.length, maxCols).setValues(
    rows.map(r => { const c = r.slice(); while (c.length < maxCols) c.push(''); return c; })
  );
}

function parseDateToLocalYmd_(val, tz) {
  if (val === '' || val === null || val === undefined) return { ok: false, reason: 'blank' };
  if (val instanceof Date) {
    return isNaN(val.getTime())
      ? { ok: false, reason: 'invalid Date' }
      : { ok: true, ymd: Utilities.formatDate(val, tz, 'yyyy-MM-dd') };
  }
  if (typeof val === 'number') return { ok: false, reason: `untyped numeric serial (${val})` };
  const str = String(val).trim();
  const iso = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) {
    const y = parseInt(iso[1], 10), m = parseInt(iso[2], 10), d = parseInt(iso[3], 10);
    const p = new Date(y, m - 1, d, 12, 0, 0);
    return (p.getFullYear() === y && p.getMonth() === m - 1 && p.getDate() === d)
      ? { ok: true, ymd: `${iso[1]}-${iso[2]}-${iso[3]}` }
      : { ok: false, reason: `invalid date (${str})` };
  }
  const us = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (us) {
    const m = parseInt(us[1], 10), d = parseInt(us[2], 10), y = parseInt(us[3], 10);
    const p = new Date(y, m - 1, d, 12, 0, 0);
    return (p.getFullYear() === y && p.getMonth() === m - 1 && p.getDate() === d)
      ? { ok: true, ymd: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}` }
      : { ok: false, reason: `invalid date (${str})` };
  }
  return { ok: false, reason: `unparseable date (${str})` };
}

function ymdToLocalNoonDate_(ymd) {
  const p = ymd.split('-');
  return new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10), 12, 0, 0);
}
function addDaysYmd_(ymd, days) {
  const d = ymdToLocalNoonDate_(ymd);
  d.setDate(d.getDate() + days);
  return Utilities.formatDate(d, CONFIG.TZ, 'yyyy-MM-dd');
}
function diffDaysYmd_(fromYmd, toYmd) {
  return Math.round((ymdToLocalNoonDate_(toYmd).getTime() - ymdToLocalNoonDate_(fromYmd).getTime()) / 86400000);
}
function toCents_(val) {
  if (val === '' || val === null || val === undefined) return 0;
  const n = Number(typeof val === 'string' ? val.replace(/[$,\s]/g, '') : val);
  return isNaN(n) ? 0 : Math.round(n * 100);
}
function formatMoneyStrict_(val) {
  if (val === '' || val === null || val === undefined) return '';
  const n = Number(typeof val === 'string' ? val.replace(/[$,\s]/g, '') : val);
  return isNaN(n) ? String(val).trim() : `$${n.toFixed(2)}`;
}
function canonicalizeUrl_(url) {
  return String(url || '').trim().split('?')[0].split('#')[0].replace(/\/+$/, '').toLowerCase();
}
function shortSha256_(text) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(text || ''), Utilities.Charset.UTF_8)
    .slice(0, 8)
    .map(b => ('0' + (b & 0xff).toString(16)).slice(-2))
    .join('');
}
function stripHtml_(html) {
  return String(html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}
function readControlMap_(ss) {
  const sh = ss.getSheetByName('_Control'), map = {};
  if (!sh) return map;
  sh.getDataRange().getValues().forEach(r => {
    const k = String(r[0] || '').trim().toLowerCase();
    if (!k) return;
    map[k] = (r[1] instanceof Date && !isNaN(r[1].getTime()))
      ? Utilities.formatDate(r[1], CONFIG.TZ, 'yyyy-MM-dd')
      : String(r[1] === null || r[1] === undefined ? '' : r[1]).trim();
  });
  return map;
}
function writeControlValue_(ss, paramName, value) {
  const sh = ss.getSheetByName('_Control');
  if (!sh) return;
  const data = sh.getDataRange().getValues(), target = paramName.toLowerCase();
  for (let i = 0; i < data.length; i++) {
    if (String(data[i][0] || '').trim().toLowerCase() === target) {
      sh.getRange(i + 1, 2).setValue(value);
      return;
    }
  }
  sh.appendRow([paramName, value, 'Auto-created by Wealth OS v4.5.1 Code.gs']);
}
function getOrCreateFeedStateSheet_(ss) {
  let sh = ss.getSheetByName('_FeedState');
  if (!sh) {
    sh = ss.insertSheet('_FeedState');
    sh.getRange(1, 1, 1, 8).setValues([[
      'URL_Hash', 'Canonical_URL', 'Feed_Label', 'Title',
      'Content_Hash', 'First_Seen_Local', 'Last_Changed_Local', 'Delivery_Status'
    ]]);
  }
  return sh;
}
function pruneFeedStateSheet_(sh, maxRows) {
  const lastRow = sh.getLastRow();
  if (lastRow > maxRows + 1) sh.deleteRows(2, lastRow - (maxRows + 1));
}
function getTargetCalendar_() {
  const cals = CalendarApp.getCalendarsByName(CONFIG.CALENDAR_NAME);
  return cals.length > 0 ? cals[0] : CalendarApp.getDefaultCalendar();
}
function getOrCreateSubfolder_(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}
function sendAlertEmail_(subject, body) {
  GmailApp.sendEmail(Session.getEffectiveUser().getEmail(), subject, body);
}
function recordScriptError_(ss, jobKey, fnName, err) {
  const displayTime = Utilities.formatDate(new Date(), CONFIG.TZ, 'yyyy-MM-dd HH:mm');
  const msg = `${fnName} failed (${displayTime}): ${err && err.message ? err.message : String(err)}`;
  try {
    writeControlValue_(ss, jobKey, `ERROR (${displayTime})`);
    writeControlValue_(ss, 'Last_Script_Error', msg);
    sendAlertEmail_(`[WealthOS Script-Error] ${fnName} Failed`, msg);
  } catch (ignore) {}
}
function pingOptionalHeartbeat_() {
  const url = PropertiesService.getScriptProperties().getProperty('HEARTBEAT_PING_URL');
  if (url) {
    try { UrlFetchApp.fetch(url, { muteHttpExceptions: true }); } catch (ignore) {}
  }
}
```

---

## Installation, Authorization & Trigger Setup

### Step 1: Save & Manually Authorize

1. Update `CONFIG.TZ`, `CONFIG.ACTIVE_BANKS`, `CONFIG.SECONDARY_HUB_ALIAS`, and `CONFIG.PRIMARY_CARD_ALIAS`, then click **Save**.
2. In the function dropdown at the top of the editor, select **`runNightlyBackupAndAudit`** and click **Run**.
3. Complete the Google OAuth consent prompt to grant your own script access to Drive, Sheets, External Requests, Gmail, and Calendar.
4. Select **`runMorningControlCoordinator`** and click **Run**.
5. Confirm that:
   - A frozen snapshot file appears in `My Drive/Wealth OS/Backups` containing an `As_Of_Values` sheet.
   - An email titled `[WealthOS Morning Control Report] ...` arrives in your Gmail inbox.
   - `_Control!Formula_Integrity` reads `OK (0 Errors)` and `_Control!Last_Script_Error` reads `NONE`.

### Step 2: Configure the Exact 4 Time-Driven Triggers

In the left sidebar of Apps Script, click **Triggers (clock icon) → Add Trigger** and add these four triggers in your local timezone:

| Function to Run | Event Source | Type of Time-Based Trigger | Interval / Window |
| :--- | :--- | :--- | :--- |
| `runNightlyBackupAndAudit` | Time-driven | Day timer | **2am to 3am** |
| `runDoCRssHarvester` | Time-driven | Hour timer | **Every hour** |
| `runMorningControlCoordinator` | Time-driven | Day timer | **4am to 5am** |
| `runDaytimeCalendarSync` | Time-driven | Hour timer | **Every 4 hours** |

Set **Failure notification settings** on each trigger to **Notify me immediately** so Google sends native error emails from `noreply-apps-scripts-notifications@google.com` if Google's scheduler ever hits a runtime error. Verify the Triggers page shows **4 active triggers**.

---

## Optional: Independent Dead-Man's-Switch Heartbeat

Apps Script cannot email you if Google's trigger runner itself fails to fire. To detect a silent scheduler outage:

1. Create a free daily dead-man's-switch check using any heartbeat monitoring service (for example, Healthchecks.io) with a 24-hour period plus grace window.
2. In Apps Script, open **Project Settings (gear icon) → Script Properties → Add script property**.
3. Set Property = `HEARTBEAT_PING_URL` and Value = your private ping URL.

Each morning after `runMorningControlCoordinator` sends its report, `pingOptionalHeartbeat_()` pings that endpoint automatically.
