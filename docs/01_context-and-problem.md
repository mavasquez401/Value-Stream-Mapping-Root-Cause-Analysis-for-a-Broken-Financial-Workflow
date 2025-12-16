# Context and Problem Statement

## Executive Summary

Advisors at a mid-size wealth management firm (~200 advisors, ~50k accounts) are experiencing frequent data mismatches in the advisor portal, leading to client escalations, manual reconciliation work, and reduced advisor confidence in the platform. This analysis examines the root causes of these mismatches through a value stream lens and proposes technology-backed solutions.

## Business Context

### Organization Profile

- **Firm Size**: Mid-size wealth management firm
- **Scale**: ~200 advisors serving ~50k client accounts
- **Technology Stack**: Mix of legacy batch systems and modern APIs
- **Data Sources**: Multiple custodians, internal portfolio accounting (IBOR), CRM, OMS, and external data providers

### Current State Challenges

- **Portal SLAs**: Positions must be available by 8am ET, balances by 9am ET
- **Reality**: SLAs are frequently missed, with data often stale or incorrect
- **Impact**:
  - Advisor escalations average 15-20 per day
  - Manual reconciliation work consumes ~40 hours/week across operations teams
  - Client trust issues when advisors present incorrect information
  - Regulatory risk from delayed or inaccurate reporting

## Problem Scope

### Process Boundaries

**Start Point**: Data change occurs upstream

- Trade is booked in OMS
- Custodian file arrives (positions, transactions, balances)
- Account attribute is updated in CRM (restrictions, fee schedules, etc.)
- Portfolio accounting system (IBOR) processes end-of-day valuations

**End Point**: Portal reflects correct value and any exception is closed with audited reason

- Advisor views accurate data in portal
- If mismatch was detected, exception ticket is resolved with documented root cause
- Data lineage is traceable for audit purposes

### Systems in Scope

1. **CRM** (Customer Relationship Management) - Client/account master data
2. **Portfolio Accounting/IBOR** (Investment Book of Record) - Source of truth for positions and valuations
3. **Custodian Feeds** - External files (CSV, XML, FIX) with positions, transactions, cash
4. **OMS** (Order Management System) - Trade execution and allocation
5. **Data Lake/Warehouse** - Centralized data storage and transformation layer
6. **Portal API/BFF** (Backend for Frontend) - API layer serving portal requests
7. **Identity/Entitlements** - Authorization rules determining what advisors can see
8. **Ticketing System** - Issue tracking and escalation management

## Mismatch Taxonomy

To analyze the problem systematically, we classify data mismatches into five distinct categories, each with measurable criteria:

### 1. Freshness Mismatches

**Definition**: Portal data timestamp is behind the source-of-record (SOR) by more than the acceptable threshold.

**Operational Criteria**:

- **Positions**: Portal timestamp > 15 minutes behind IBOR timestamp
- **Balances**: Portal timestamp > 30 minutes behind custodian file timestamp
- **Account Attributes**: Portal timestamp > 4 hours behind CRM update timestamp

**Example Scenarios**:

- Advisor views client portfolio at 9:30am, but positions reflect 8:00am snapshot
- Cash balance shows yesterday's closing balance when today's transactions have already settled

**Measurement**: `portal_timestamp - sor_timestamp > threshold`

### 2. Value Discrepancy Mismatches

**Definition**: Portal value differs from source-of-record beyond acceptable tolerance.

**Operational Criteria**:

- **Position Quantities**: Difference > 0.01 shares (rounding tolerance)
- **Market Values**: Difference > $0.50 or 0.01% of position value (whichever is larger)
- **Cash Balances**: Difference > $1.00
- **Account-Level Aggregates**: Difference > $10.00 or 0.1% of account value

**Example Scenarios**:

- Portal shows 100.5 shares of AAPL, but IBOR shows 100.0 shares
- Account market value shows $1,250,000 in portal but $1,250,500 in IBOR
- Cash balance mismatch due to pending transaction not reflected

**Measurement**: `abs(portal_value - sor_value) > tolerance`

### 3. Completeness Mismatches

**Definition**: Missing accounts, positions, transactions, or attributes that exist in the source-of-record.

**Operational Criteria**:

- **Missing Accounts**: Account exists in IBOR/CRM but not visible to entitled advisor in portal
- **Missing Positions**: Position exists in IBOR but not shown in portal for that account
- **Missing Transactions**: Transaction appears in custodian feed but not in portal transaction history
- **Missing Attributes**: Account restriction or fee schedule exists in CRM but not in portal

**Example Scenarios**:

- Advisor cannot see a newly onboarded account (entitlement issue or data sync gap)
- Recent trade execution not appearing in transaction history
- Account restriction (e.g., "no options trading") not displayed in portal

**Measurement**: `count(sor_records) - count(portal_records) > 0` for entitled subset

### 4. Identity Mismatches

**Definition**: Account/client mapping errors due to identifier crosswalk failures.

**Operational Criteria**:

- **Account ID Mismatch**: Portal uses different account identifier than IBOR/CRM
- **Client ID Mismatch**: Portal links account to wrong client record
- **Custodian Account Mapping**: Custodian account number not correctly mapped to internal account ID
- **Composite Account Issues**: Multi-custodial accounts not properly aggregated

**Example Scenarios**:

- Advisor sees account "12345" in portal, but IBOR references "ACC-12345" (format mismatch)
- Account belongs to Client A but portal shows it under Client B's profile
- Custodian account "CUST-789" not mapped to internal account "INT-456"

**Measurement**: `portal_account_id != mapped_sor_account_id` or referential integrity violations

### 5. Entitlement Mismatches

**Definition**: Advisor sees incorrect subset of data due to authorization rule errors or misconfiguration.

**Operational Criteria**:

- **Over-entitlement**: Advisor sees accounts they should not have access to
- **Under-entitlement**: Advisor cannot see accounts they should have access to
- **Attribute-level Entitlement**: Advisor sees sensitive attributes (e.g., fee schedules) they should not see
- **Historical Data Access**: Advisor sees historical data outside their authorized time window

**Example Scenarios**:

- Advisor from Team A sees accounts belonging to Team B (over-entitlement)
- Advisor cannot see their own client's account due to team assignment error (under-entitlement)
- Advisor sees internal fee markup that should be hidden from view

**Measurement**: `portal_visible_accounts != authorized_accounts` based on entitlement rules

## Baseline Assumptions

### Current Architecture Assumptions

- **Data Flow**: Primarily batch-oriented with daily ETL jobs
- **Update Frequency**:
  - Custodian files: Daily (overnight batch)
  - IBOR positions: Daily (end-of-day snapshot)
  - CRM updates: Near-real-time (API-based, but portal refreshes hourly)
  - OMS trades: Real-time, but portal updates on next batch cycle
- **Transformation Logic**: Complex multi-step transformations with business rules embedded in ETL code
- **Quality Controls**: Manual reconciliation reports run daily, issues detected reactively

### Performance Baseline (Current State)

- **Portal Data Freshness**:
  - Positions: 60% of accounts meet 8am SLA
  - Balances: 70% of accounts meet 9am SLA
- **Mismatch Rate**: ~2.5 mismatches per 1,000 accounts per day
- **Mean Time to Detect (MTTD)**: ~4 hours (from data change to ticket creation)
- **Mean Time to Restore (MTTR)**: ~12 hours (from ticket creation to resolution)
- **First-Pass Yield (FPY)**: ~65% at reconciliation gate (35% require rework)
- **Manual Ticket Volume**: ~15-20 tickets per day

### Business Impact Baseline

- **Operations FTE**: ~40 hours/week spent on manual reconciliation
- **Advisor Escalations**: 15-20 per day
- **Client Impact**: Estimated 5-10 client complaints per week related to data accuracy
- **Regulatory Risk**: Potential findings in audit due to data quality gaps

## Success Criteria (Target State)

The analysis will propose solutions that achieve:

- **Portal Data Freshness SLO**: P95 lag < 15 minutes for positions/balances
- **Mismatch Rate Reduction**: 70% reduction (from 2.5 to 0.75 per 1,000 accounts/day)
- **FPY Improvement**: +25 percentage points (from 65% to 90%)
- **MTTD Reduction**: 60% reduction (from 4 hours to 1.6 hours)
- **MTTR Reduction**: 50% reduction (from 12 hours to 6 hours)
- **Manual Ticket Reduction**: 50% reduction month-over-month after stabilization
- **Advisor Satisfaction**: Measurable improvement in portal CSAT scores

## Next Steps

The following sections will:

1. Map the current-state process and value stream
2. Quantify waste and bottlenecks with data
3. Perform root cause analysis on the top mismatch drivers
4. Design an optimized future state
5. Recommend technology solutions aligned to business outcomes
6. Define measurable success metrics and SLOs
