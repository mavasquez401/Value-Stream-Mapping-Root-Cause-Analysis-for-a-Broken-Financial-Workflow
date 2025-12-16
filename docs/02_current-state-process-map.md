# Current-State Process Map

## Overview

This document maps the end-to-end process flow for advisor portal data, from upstream data changes through to portal display and exception handling. The process is visualized using swimlane diagrams showing interactions between systems, teams, and manual steps.

## Process Swimlanes

The process involves four primary swimlanes:

1. **Upstream Systems** - Source systems generating data changes
2. **Data Engineering** - ETL, transformation, and data quality processes
3. **Portal Infrastructure** - API, caching, and entitlement services
4. **Operations/Support** - Manual reconciliation and exception handling

## Current-State Process Flow

### High-Level Process Map

```mermaid
flowchart TB
    subgraph upstream[Upstream Systems]
        custodian[Custodian Files<br/>Daily Batch]
        oms[OMS<br/>Trade Execution]
        crm[CRM<br/>Account Attributes]
        ibor[IBOR<br/>Portfolio Accounting]
    end

    subgraph dataeng[Data Engineering]
        ingest[File Ingestion<br/>ETL Job]
        validate[File Validation<br/>Schema Check]
        transform[Transform & Enrich<br/>Business Rules]
        reconcile[Reconciliation<br/>Manual Review]
        publish[Publish to Data Lake]
    end

    subgraph portal[Portal Infrastructure]
        cache[Portal Cache<br/>Redis/Memcached]
        api[Portal API<br/>BFF Layer]
        entitle[Entitlement Service<br/>Authorization]
        portal_ui[Advisor Portal<br/>Frontend]
    end

    subgraph ops[Operations/Support]
        monitor[Daily Reconciliation<br/>Report]
        tickets[Ticket Creation<br/>JIRA/ServiceNow]
        manual[Manual Investigation<br/>Data Fix]
        escalate[Escalation to<br/>Data Engineering]
    end

    custodian --> ingest
    oms --> ingest
    crm --> ingest
    ibor --> ingest

    ingest --> validate
    validate -->|Pass| transform
    validate -->|Fail| tickets
    transform --> reconcile
    reconcile -->|Pass| publish
    reconcile -->|Fail| tickets
    publish --> cache

    cache --> api
    api --> entitle
    entitle --> portal_ui

    portal_ui -->|Advisor Reports Issue| tickets
    monitor --> tickets
    tickets --> manual
    manual -->|Cannot Resolve| escalate
    escalate --> transform
    manual -->|Data Fix Applied| ingest
```

## Detailed Process Steps

### Phase 1: Data Ingestion (Upstream → Data Engineering)

**Step 1.1: Custodian File Arrival**

- **Actor**: Custodian Systems
- **Trigger**: Scheduled file delivery (typically 6:00am ET)
- **Artifact**: CSV/XML files with positions, transactions, cash balances
- **Frequency**: Daily
- **Lead Time**: 0 minutes (automated)
- **Touch Time**: 0 minutes (automated)
- **Queue Time**: 0 minutes
- **FPY**: 95% (5% files arrive late or malformed)

**Step 1.2: OMS Trade Data**

- **Actor**: OMS System
- **Trigger**: Trade execution or allocation
- **Artifact**: Trade records via API or batch file
- **Frequency**: Real-time (trades) + end-of-day batch (allocations)
- **Lead Time**: 0 minutes (real-time) or 4 hours (batch delay)
- **Touch Time**: 0 minutes
- **Queue Time**: 0 minutes (real-time) or 4 hours (batch)
- **FPY**: 98% (2% trades require manual correction)

**Step 1.3: CRM Account Updates**

- **Actor**: CRM System / Operations Team
- **Trigger**: Account attribute changes (restrictions, fee schedules, etc.)
- **Artifact**: API webhooks or batch sync
- **Frequency**: Near-real-time (API) + daily batch (full sync)
- **Lead Time**: 5 minutes (API) or 6 hours (batch)
- **Touch Time**: 0 minutes
- **Queue Time**: 5 minutes (API) or 6 hours (batch)
- **FPY**: 90% (10% updates fail due to validation errors)

**Step 1.4: IBOR End-of-Day Processing**

- **Actor**: Portfolio Accounting System
- **Trigger**: Market close + valuation completion
- **Artifact**: Position and valuation snapshot
- **Frequency**: Daily (end-of-day)
- **Lead Time**: 0 minutes (automated)
- **Touch Time**: 0 minutes
- **Queue Time**: 0 minutes
- **FPY**: 99% (1% valuation errors require reprocessing)

### Phase 2: Data Transformation (Data Engineering)

**Step 2.1: File Ingestion ETL Job**

- **Actor**: Data Engineering (Automated)
- **Trigger**: File arrival or scheduled batch (7:00am ET)
- **Process**:
  - Poll file landing zone
  - Move files to processing directory
  - Log ingestion timestamp
- **Lead Time**: 15 minutes (job runs every 15 min)
- **Touch Time**: 2 minutes (actual processing)
- **Queue Time**: 13 minutes (waiting for next job run)
- **FPY**: 92% (8% files fail due to network issues, file locks, or missing dependencies)

**Step 2.2: File Validation**

- **Actor**: Data Engineering (Automated)
- **Trigger**: After file ingestion
- **Process**:
  - Schema validation (column names, data types)
  - File format validation (CSV structure, XML well-formedness)
  - Basic data quality checks (nulls, duplicates, date ranges)
- **Lead Time**: 3 minutes
- **Touch Time**: 1 minute
- **Queue Time**: 2 minutes (processing queue)
- **FPY**: 85% (15% files fail validation, requiring manual intervention)
- **Rework Loop**: Failed files go to ticket queue for Data Engineering review

**Step 2.3: Transform & Enrich**

- **Actor**: Data Engineering (Automated)
- **Trigger**: After successful validation
- **Process**:
  - Apply business rules (currency conversion, fee calculations)
  - Enrich with reference data (security master, account hierarchies)
  - Cross-reference identifiers (custodian account → internal account ID)
  - Aggregate multi-custodial accounts
- **Lead Time**: 45 minutes
- **Touch Time**: 8 minutes (actual transformation)
- **Queue Time**: 37 minutes (waiting for dependencies, resource contention)
- **FPY**: 78% (22% transformations fail due to missing reference data, ID mismatches, or business rule errors)
- **Rework Loop**: Failed transformations create tickets, manual fixes applied, job re-run

**Step 2.4: Reconciliation (Manual Review)**

- **Actor**: Operations Team (Manual)
- **Trigger**: After transformation completes
- **Process**:
  - Run daily reconciliation report (compares IBOR vs transformed data)
  - Review exceptions (differences > tolerance)
  - Investigate root causes
  - Apply manual fixes if possible
- **Lead Time**: 4 hours
- **Touch Time**: 30 minutes (actual review time)
- **Queue Time**: 3.5 hours (operations team backlog)
- **FPY**: 65% (35% of reconciliations identify issues requiring rework)
- **Bottleneck**: Manual process, limited to 2-3 analysts, high volume of exceptions

**Step 2.5: Publish to Data Lake**

- **Actor**: Data Engineering (Automated)
- **Trigger**: After reconciliation approval (or auto-approval if no exceptions)
- **Process**:
  - Write transformed data to data lake (partitioned by date)
  - Update data catalog metadata
  - Trigger downstream consumers
- **Lead Time**: 5 minutes
- **Touch Time**: 2 minutes
- **Queue Time**: 3 minutes
- **FPY**: 99% (1% publish failures due to storage issues)

### Phase 3: Portal Data Delivery (Portal Infrastructure)

**Step 3.1: Portal Cache Refresh**

- **Actor**: Portal Infrastructure (Automated)
- **Trigger**: Scheduled job (8:00am ET for positions, 9:00am ET for balances)
- **Process**:
  - Query data lake for latest partitions
  - Apply entitlement filters (which advisors can see which accounts)
  - Load data into cache (Redis/Memcached)
  - Set cache TTL (time-to-live)
- **Lead Time**: 10 minutes
- **Touch Time**: 3 minutes
- **Queue Time**: 7 minutes (waiting for data lake publish to complete)
- **FPY**: 88% (12% cache refreshes fail due to entitlement service timeouts or data lake query failures)

**Step 3.2: Portal API Request**

- **Actor**: Advisor (User Action)
- **Trigger**: Advisor opens portal or refreshes page
- **Process**:
  - API receives request with advisor ID
  - Entitlement service checks authorization
  - Query cache for account/position data
  - Return JSON response
- **Lead Time**: 200ms (P95)
- **Touch Time**: 50ms
- **Queue Time**: 150ms
- **FPY**: 95% (5% requests fail due to cache misses, entitlement service errors, or API timeouts)

**Step 3.3: Entitlement Service Check**

- **Actor**: Identity/Entitlement Service
- **Trigger**: Every API request
- **Process**:
  - Lookup advisor's team assignments
  - Apply business rules (can advisor see account X?)
  - Filter data based on entitlements
- **Lead Time**: 100ms (P95)
- **Touch Time**: 20ms
- **Queue Time**: 80ms
- **FPY**: 92% (8% entitlement checks fail or return incorrect results due to stale team assignments or rule misconfigurations)

**Step 3.4: Portal UI Display**

- **Actor**: Advisor Portal Frontend
- **Trigger**: API response received
- **Process**:
  - Render data in UI components
  - Display timestamps and data freshness indicators
- **Lead Time**: 50ms
- **Touch Time**: 10ms
- **Queue Time**: 40ms
- **FPY**: 99% (1% UI rendering errors)

### Phase 4: Exception Handling (Operations/Support)

**Step 4.1: Issue Detection**

- **Actor**: Advisor or Operations Team
- **Trigger**:
  - Advisor reports mismatch in portal
  - Daily reconciliation report identifies exception
  - Automated monitoring alert (if configured)
- **Process**:
  - Advisor creates support ticket or calls operations
  - Operations reviews reconciliation report
  - Operations creates ticket in JIRA/ServiceNow
- **Lead Time**: 4 hours (MTTD - Mean Time to Detect)
- **Touch Time**: 15 minutes (ticket creation)
- **Queue Time**: 3.75 hours (time from issue occurrence to detection)
- **FPY**: N/A (detection is the first step)

**Step 4.2: Manual Investigation**

- **Actor**: Operations Team
- **Trigger**: Ticket assigned
- **Process**:
  - Query source systems (IBOR, CRM, custodian files)
  - Compare with portal data
  - Identify root cause (freshness, value, completeness, identity, entitlement)
  - Document findings
- **Lead Time**: 6 hours
- **Touch Time**: 2 hours (actual investigation)
- **Queue Time**: 4 hours (operations team backlog)
- **FPY**: 60% (40% of investigations cannot resolve issue, require escalation)

**Step 4.3: Data Fix Application**

- **Actor**: Operations Team or Data Engineering
- **Trigger**: Root cause identified
- **Process**:
  - Apply fix (data correction, re-run transformation, update entitlement rules)
  - Verify fix in test environment
  - Deploy to production
  - Re-run ETL job if needed
- **Lead Time**: 6 hours
- **Touch Time**: 1 hour (actual fix work)
- **Queue Time**: 5 hours (waiting for deployment windows, re-run scheduling)
- **FPY**: 85% (15% fixes require multiple iterations)
- **Total MTTR**: 12 hours (from ticket creation to resolution)

**Step 4.4: Escalation to Data Engineering**

- **Actor**: Operations Team → Data Engineering
- **Trigger**: Operations cannot resolve issue
- **Process**:
  - Escalate ticket to Data Engineering
  - Data Engineering reviews transformation logic
  - Identifies code bug or configuration error
  - Fixes code/config, deploys, re-runs job
- **Lead Time**: 24 hours (includes escalation queue time)
- **Touch Time**: 4 hours (code review, fix, test, deploy)
- **Queue Time**: 20 hours (Data Engineering backlog)
- **FPY**: 70% (30% require multiple code iterations)

## Process Metrics Summary

### Overall Process Lead Time

- **Total Lead Time**: ~14 hours (from data change to portal display, assuming no exceptions)
- **Breakdown**:
  - Ingestion: 15 minutes
  - Validation: 3 minutes
  - Transformation: 45 minutes
  - Reconciliation: 4 hours (manual bottleneck)
  - Publish: 5 minutes
  - Cache Refresh: 10 minutes
  - API Request: 200ms
- **With Exceptions**: Lead time can extend to 36+ hours (including rework loops)

### Touch Time vs Wait Time

- **Total Touch Time**: ~50 minutes (actual processing)
- **Total Wait Time**: ~13 hours (queues, batch windows, manual review)
- **Efficiency Ratio**: Touch time / Lead time = 6% (94% of time is waiting)

### Handoff Count

- **System-to-System Handoffs**: 8
- **Human Handoffs**: 3 (Operations → Data Engineering escalations)
- **Total Handoffs**: 11

### First-Pass Yield (FPY) by Phase

- **Ingestion**: 92%
- **Validation**: 85%
- **Transformation**: 78%
- **Reconciliation**: 65%
- **Cache Refresh**: 88%
- **API Request**: 95%
- **Overall FPY**: 65% (at reconciliation gate, which is the critical quality checkpoint)

## Key Bottlenecks Identified

1. **Reconciliation Manual Review** (4-hour lead time, 65% FPY)

   - Limited to 2-3 analysts
   - High volume of exceptions
   - No automated quality gates

2. **Transform & Enrich Queue Time** (37 minutes wait)

   - Resource contention (shared ETL cluster)
   - Dependency on reference data loads
   - No prioritization of high-value accounts

3. **Exception Handling MTTR** (12 hours average)

   - Manual investigation process
   - Escalation delays
   - No automated remediation

4. **Batch Windows** (6-hour delay for CRM batch, 4-hour delay for OMS batch)
   - Data freshness suffers
   - No real-time updates for critical data

## Waste Categories

1. **Waiting**: 13+ hours of queue time across process
2. **Rework**: 35% of reconciliations require rework, 22% of transformations fail
3. **Motion**: Multiple handoffs between teams (Operations → Data Engineering)
4. **Defects**: 2.5 mismatches per 1,000 accounts per day
5. **Over-processing**: Duplicate validations (file validation + reconciliation)
6. **Inventory**: Stale data sitting in queues and caches
