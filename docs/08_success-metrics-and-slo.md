# Success Metrics and SLOs

## Overview

This document defines measurable success metrics, Service Level Indicators (SLIs), and Service Level Objectives (SLOs) for the advisor portal data quality improvement initiative. Metrics are organized by category and include measurement methods, targets, and monitoring approaches.

## Metric Categories

1. **Data Quality Metrics**: Freshness, completeness, accuracy, validity
2. **Process Efficiency Metrics**: Lead time, touch time, FPY, cycle efficiency
3. **Operational Metrics**: MTTD, MTTR, ticket volume, operations FTE
4. **Business Impact Metrics**: Advisor satisfaction, client retention, regulatory compliance

## Data Quality Metrics

### 1. Portal Data Freshness SLO

**Metric**: Time lag between source-of-record (SOR) timestamp and portal display timestamp

**SLI Definition**:

- **Measurement**: `portal_timestamp - sor_timestamp` for each account/position/balance
- **Aggregation**: P95 (95th percentile) across all accounts
- **Measurement Frequency**: Continuous (every API request)

**SLO Target**:

- **High-Value Accounts**: P95 lag < 15 minutes
- **Standard Accounts**: P95 lag < 1 hour
- **Overall**: P95 lag < 30 minutes (weighted average)

**Current State**: P95 lag > 4 hours
**Target State**: P95 lag < 15 minutes (high-value), < 1 hour (standard)
**Improvement**: 93-96% reduction in lag time

**Measurement Method**:

- Instrument portal API to capture `portal_timestamp` and `sor_timestamp` from metadata
- Calculate lag for each request
- Aggregate to P95 percentile per account type
- Alert on SLO violation (> 15 min for high-value, > 1 hour for standard)

**Monitoring**:

- Real-time dashboard (Datadog/CloudWatch)
- Daily SLO compliance report
- Weekly trend analysis

### 2. Mismatch Rate

**Metric**: Number of data mismatches per 1,000 accounts per day

**SLI Definition**:

- **Measurement**: Count of mismatches detected (freshness, value, completeness, identity, entitlement)
- **Normalization**: Divide by total accounts × 1,000
- **Measurement Frequency**: Daily (reconciliation reports, monitoring alerts)

**SLO Target**:

- **Target**: < 0.75 mismatches per 1,000 accounts/day
- **Stretch Goal**: < 0.5 mismatches per 1,000 accounts/day

**Current State**: 2.5 mismatches per 1,000 accounts/day
**Target State**: 0.75 mismatches per 1,000 accounts/day
**Improvement**: 70% reduction

**Measurement Method**:

- Automated reconciliation service counts mismatches by type
- Monitoring alerts count detected issues
- Ticket system counts advisor-reported issues
- Aggregate daily: `(total_mismatches / total_accounts) × 1,000`

**Monitoring**:

- Daily mismatch rate dashboard
- Weekly trend chart
- Alert on SLO violation (> 0.75 per 1k accounts/day)

### 3. Data Completeness

**Metric**: Percentage of accounts with complete data (all expected positions, transactions, attributes)

**SLI Definition**:

- **Measurement**: `(accounts_with_complete_data / total_accounts) × 100%`
- **Completeness Criteria**:
  - All positions from IBOR present in portal
  - All transactions from custodian present in portal
  - All account attributes from CRM present in portal
- **Measurement Frequency**: Daily (reconciliation reports)

**SLO Target**:

- **Target**: > 99% completeness
- **Stretch Goal**: > 99.5% completeness

**Current State**: ~95% completeness (estimated from 20% completeness mismatches)
**Target State**: > 99% completeness
**Improvement**: +4 percentage points

**Measurement Method**:

- Automated reconciliation compares IBOR/CRM/custodian records vs portal records
- Count accounts with missing data
- Calculate completeness percentage

**Monitoring**:

- Daily completeness report
- Alert on SLO violation (< 99%)

### 4. Data Accuracy (Value Discrepancy)

**Metric**: Percentage of accounts with value discrepancies within tolerance

**SLI Definition**:

- **Measurement**: `(accounts_within_tolerance / total_accounts) × 100%`
- **Tolerance Rules**:
  - Position quantities: ±0.01 shares
  - Market values: ±$0.50 or 0.01% (whichever is larger)
  - Cash balances: ±$1.00
  - Account aggregates: ±$10.00 or 0.1% (whichever is larger)
- **Measurement Frequency**: Daily (reconciliation reports)

**SLO Target**:

- **Target**: > 99.5% accuracy (within tolerance)
- **Stretch Goal**: > 99.9% accuracy

**Current State**: ~97.5% accuracy (estimated from 25% value discrepancy mismatches)
**Target State**: > 99.5% accuracy
**Improvement**: +2 percentage points

**Measurement Method**:

- Automated reconciliation compares portal values vs IBOR values
- Apply tolerance rules per data type
- Count accounts within/outside tolerance
- Calculate accuracy percentage

**Monitoring**:

- Daily accuracy report
- Alert on SLO violation (< 99.5%)

## Process Efficiency Metrics

### 5. First-Pass Yield (FPY) at Reconciliation Gate

**Metric**: Percentage of data that passes reconciliation without rework

**SLI Definition**:

- **Measurement**: `(accounts_auto_approved / total_accounts_reconciled) × 100%`
- **Auto-Approval Criteria**: Within tolerance (value, freshness, completeness)
- **Measurement Frequency**: Daily (reconciliation reports)

**SLO Target**:

- **Target**: > 90% FPY
- **Stretch Goal**: > 95% FPY

**Current State**: 65% FPY
**Target State**: 90% FPY
**Improvement**: +25 percentage points

**Measurement Method**:

- Automated reconciliation service tracks auto-approval vs exception
- Calculate FPY: `auto_approved / total_reconciled × 100%`

**Monitoring**:

- Daily FPY dashboard
- Weekly trend chart
- Alert on SLO violation (< 90%)

### 6. Process Lead Time

**Metric**: Time from data change in source system to portal display

**SLI Definition**:

- **Measurement**: `portal_display_timestamp - source_change_timestamp`
- **Aggregation**: P95 (95th percentile) per account type
- **Measurement Frequency**: Continuous (every data change)

**SLO Target**:

- **High-Value Accounts**: P95 lead time < 15 minutes
- **Standard Accounts**: P95 lead time < 45 minutes
- **Overall**: P95 lead time < 30 minutes (weighted average)

**Current State**: P95 lead time ~5.5 hours
**Target State**: P95 lead time < 15 minutes (high-value), < 45 minutes (standard)
**Improvement**: 95-97% reduction

**Measurement Method**:

- Instrument source systems to emit change events with timestamps
- Instrument portal to capture display timestamps
- Calculate lead time: `portal_timestamp - source_timestamp`
- Aggregate to P95 percentile per account type

**Monitoring**:

- Real-time lead time dashboard
- Daily SLO compliance report
- Alert on SLO violation

### 7. Process Cycle Efficiency (PCE)

**Metric**: Ratio of touch time to lead time

**SLI Definition**:

- **Measurement**: `(touch_time / lead_time) × 100%`
- **Touch Time**: Actual processing time (sum of all processing steps)
- **Lead Time**: Total time from start to finish (including queues)
- **Measurement Frequency**: Daily (process metrics)

**SLO Target**:

- **Target**: > 50% PCE
- **Stretch Goal**: > 70% PCE

**Current State**: 14% PCE
**Target State**: > 50% PCE (high-value: 133%, standard: 56%)
**Improvement**: +36 percentage points (minimum)

**Measurement Method**:

- Sum touch times across all process steps
- Sum lead times across all process steps
- Calculate PCE: `touch_time / lead_time × 100%`

**Monitoring**:

- Daily PCE dashboard
- Weekly trend chart
- Alert on SLO violation (< 50%)

## Operational Metrics

### 8. Mean Time to Detect (MTTD)

**Metric**: Average time from data issue occurrence to detection

**SLI Definition**:

- **Measurement**: `detection_timestamp - issue_occurrence_timestamp` (average)
- **Issue Occurrence**: When data becomes incorrect/stale
- **Detection**: When monitoring/advisor/reconciliation identifies issue
- **Measurement Frequency**: Per issue (aggregated daily)

**SLO Target**:

- **Target**: MTTD < 1 hour
- **Stretch Goal**: MTTD < 15 minutes

**Current State**: MTTD ~4 hours
**Target State**: MTTD < 1 hour
**Improvement**: 75% reduction

**Measurement Method**:

- Instrument monitoring to capture detection timestamps
- Estimate issue occurrence timestamp (data lineage, log analysis)
- Calculate MTTD: `avg(detection_timestamp - issue_occurrence_timestamp)`

**Monitoring**:

- Daily MTTD dashboard
- Weekly trend chart
- Alert on SLO violation (> 1 hour)

### 9. Mean Time to Restore (MTTR)

**Metric**: Average time from issue detection to resolution

**SLI Definition**:

- **Measurement**: `resolution_timestamp - detection_timestamp` (average)
- **Detection**: When issue is detected (monitoring/advisor/reconciliation)
- **Resolution**: When data is corrected and verified
- **Measurement Frequency**: Per issue (aggregated daily)

**SLO Target**:

- **Target**: MTTR < 6 hours
- **Stretch Goal**: MTTR < 2 hours

**Current State**: MTTR ~12 hours
**Target State**: MTTR < 6 hours
**Improvement**: 50% reduction

**Measurement Method**:

- Track ticket creation (detection) and closure (resolution) timestamps
- Calculate MTTR: `avg(resolution_timestamp - detection_timestamp)`
- Separate auto-remediation (target: < 5 minutes) from manual tickets (target: < 4 hours)

**Monitoring**:

- Daily MTTR dashboard
- Weekly trend chart
- Alert on SLO violation (> 6 hours)

### 10. Manual Ticket Volume

**Metric**: Number of manual tickets created per day

**SLI Definition**:

- **Measurement**: Count of tickets created in ticketing system (JIRA/ServiceNow)
- **Excludes**: Auto-remediated issues, auto-approved reconciliations
- **Measurement Frequency**: Daily

**SLO Target**:

- **Target**: < 5 tickets/day
- **Stretch Goal**: < 3 tickets/day

**Current State**: 15-20 tickets/day
**Target State**: < 5 tickets/day
**Improvement**: 75% reduction

**Measurement Method**:

- Count tickets created in ticketing system
- Filter by category (data quality, portal mismatch, etc.)
- Aggregate daily

**Monitoring**:

- Daily ticket volume dashboard
- Weekly trend chart
- Alert on SLO violation (> 5 tickets/day)

### 11. Operations FTE Reduction

**Metric**: Hours per week spent on manual reconciliation and exception handling

**SLI Definition**:

- **Measurement**: Sum of hours logged by operations team on reconciliation and tickets
- **Measurement Frequency**: Weekly

**SLO Target**:

- **Target**: < 4 hours/week
- **Stretch Goal**: < 2 hours/week

**Current State**: ~40 hours/week
**Target State**: < 4 hours/week
**Improvement**: 90% reduction

**Measurement Method**:

- Track time logged in ticketing system (JIRA/ServiceNow)
- Sum hours per week for reconciliation and exception handling
- Exclude other operational work

**Monitoring**:

- Weekly FTE report
- Monthly trend chart
- Alert on SLO violation (> 4 hours/week)

## Business Impact Metrics

### 12. Advisor Portal CSAT (Customer Satisfaction)

**Metric**: Advisor satisfaction score with portal data accuracy and freshness

**SLI Definition**:

- **Measurement**: Survey score (1-5 scale) or NPS (Net Promoter Score)
- **Survey Frequency**: Quarterly
- **Sample Size**: All advisors (or representative sample)

**SLO Target**:

- **Target**: CSAT > 4.0/5.0 (or NPS > 50)
- **Stretch Goal**: CSAT > 4.5/5.0 (or NPS > 70)

**Current State**: Not measured (baseline to be established)
**Target State**: CSAT > 4.0/5.0
**Improvement**: Establish baseline, then target +0.5 points improvement

**Measurement Method**:

- Quarterly survey to advisors:
  - "How satisfied are you with portal data accuracy?" (1-5)
  - "How satisfied are you with portal data freshness?" (1-5)
  - "Would you recommend the portal to other advisors?" (NPS)
- Calculate average CSAT and NPS

**Monitoring**:

- Quarterly CSAT/NPS report
- Trend analysis
- Alert on SLO violation (< 4.0 CSAT or < 50 NPS)

### 13. Advisor Escalation Rate

**Metric**: Number of advisor escalations per day related to data quality

**SLI Definition**:

- **Measurement**: Count of advisor-reported data issues (tickets, calls, emails)
- **Measurement Frequency**: Daily

**SLO Target**:

- **Target**: < 3 escalations/day
- **Stretch Goal**: < 1 escalation/day

**Current State**: 15-20 escalations/day
**Target State**: < 3 escalations/day
**Improvement**: 85% reduction

**Measurement Method**:

- Count tickets/calls/emails from advisors related to data quality
- Filter by category (data mismatch, stale data, missing data)
- Aggregate daily

**Monitoring**:

- Daily escalation dashboard
- Weekly trend chart
- Alert on SLO violation (> 3 escalations/day)

### 14. Client Retention Impact

**Metric**: Client churn rate (indirect metric, correlation with data quality)

**SLI Definition**:

- **Measurement**: `(clients_lost / total_clients) × 100%` (monthly)
- **Note**: Correlation, not direct causation (data quality is one factor)
- **Measurement Frequency**: Monthly

**SLO Target**:

- **Target**: Maintain or improve current churn rate
- **Stretch Goal**: Reduce churn rate by 2-5%

**Current State**: Baseline to be established
**Target State**: Maintain or improve
**Improvement**: Correlation analysis to quantify impact

**Measurement Method**:

- Track client churn monthly
- Correlate with data quality metrics (mismatch rate, freshness)
- Statistical analysis to quantify correlation

**Monitoring**:

- Monthly churn report
- Correlation analysis with data quality metrics
- Alert on significant churn increase

## SLA Compliance Metrics

### 15. Position Data SLA Compliance

**Metric**: Percentage of accounts meeting 8am ET position data SLA

**SLI Definition**:

- **Measurement**: `(accounts_with_positions_by_8am / total_accounts) × 100%`
- **SLA**: Positions available in portal by 8:00am ET
- **Measurement Frequency**: Daily

**SLO Target**:

- **Target**: > 95% SLA compliance
- **Stretch Goal**: > 99% SLA compliance

**Current State**: 60% compliance
**Target State**: > 95% compliance
**Improvement**: +35 percentage points

**Measurement Method**:

- Check portal cache timestamp for each account at 8:00am ET
- Count accounts with positions available (timestamp <= 8:00am)
- Calculate compliance percentage

**Monitoring**:

- Daily SLA compliance dashboard
- Weekly trend chart
- Alert on SLO violation (< 95%)

### 16. Balance Data SLA Compliance

**Metric**: Percentage of accounts meeting 9am ET balance data SLA

**SLI Definition**:

- **Measurement**: `(accounts_with_balances_by_9am / total_accounts) × 100%`
- **SLA**: Balances available in portal by 9:00am ET
- **Measurement Frequency**: Daily

**SLO Target**:

- **Target**: > 95% SLA compliance
- **Stretch Goal**: > 99% SLA compliance

**Current State**: 70% compliance
**Target State**: > 95% compliance
**Improvement**: +25 percentage points

**Measurement Method**:

- Check portal cache timestamp for each account at 9:00am ET
- Count accounts with balances available (timestamp <= 9:00am)
- Calculate compliance percentage

**Monitoring**:

- Daily SLA compliance dashboard
- Weekly trend chart
- Alert on SLO violation (< 95%)

## Measurement and Monitoring Approach

### Data Collection

1. **Automated Metrics**: Instrument applications to emit metrics (timestamps, counts, durations)
2. **Reconciliation Reports**: Daily automated reconciliation generates metrics
3. **Monitoring Platform**: Datadog/CloudWatch collects and aggregates metrics
4. **Ticketing System**: JIRA/ServiceNow provides ticket volume and resolution time data
5. **Surveys**: Quarterly advisor CSAT surveys

### Dashboards

1. **Executive Dashboard**: High-level metrics (mismatch rate, SLA compliance, MTTR)
2. **Operations Dashboard**: Detailed metrics (FPY, ticket volume, operations FTE)
3. **Engineering Dashboard**: Technical metrics (lead time, PCE, cache freshness)
4. **Business Dashboard**: Business impact metrics (CSAT, escalations, churn)

### Alerting

1. **SLO Violations**: Alert when any SLO is violated (PagerDuty/Opsgenie)
2. **Trend Alerts**: Alert on significant trend changes (e.g., mismatch rate increasing)
3. **Anomaly Detection**: ML-based anomaly detection for unusual patterns

### Reporting

1. **Daily Reports**: Automated daily email with key metrics
2. **Weekly Reports**: Weekly trend analysis and SLO compliance
3. **Monthly Reports**: Monthly business review with all metrics
4. **Quarterly Reviews**: Quarterly business impact assessment

## Success Criteria Summary

| Metric                          | Current State           | Target State                               | Improvement           |
| ------------------------------- | ----------------------- | ------------------------------------------ | --------------------- |
| **Portal Data Freshness (P95)** | > 4 hours               | < 15 min (high-value), < 1 hour (standard) | 93-96% reduction      |
| **Mismatch Rate**               | 2.5 per 1k accounts/day | 0.75 per 1k accounts/day                   | 70% reduction         |
| **Data Completeness**           | ~95%                    | > 99%                                      | +4 percentage points  |
| **Data Accuracy**               | ~97.5%                  | > 99.5%                                    | +2 percentage points  |
| **FPY at Reconciliation**       | 65%                     | 90%                                        | +25 percentage points |
| **Process Lead Time (P95)**     | ~5.5 hours              | < 15 min (high-value), < 45 min (standard) | 95-97% reduction      |
| **Process Cycle Efficiency**    | 14%                     | > 50%                                      | +36 percentage points |
| **MTTD**                        | 4 hours                 | < 1 hour                                   | 75% reduction         |
| **MTTR**                        | 12 hours                | < 6 hours                                  | 50% reduction         |
| **Manual Tickets**              | 15-20/day               | < 5/day                                    | 75% reduction         |
| **Operations FTE**              | 40 hours/week           | < 4 hours/week                             | 90% reduction         |
| **Advisor Escalations**         | 15-20/day               | < 3/day                                    | 85% reduction         |
| **Position SLA Compliance**     | 60%                     | > 95%                                      | +35 percentage points |
| **Balance SLA Compliance**      | 70%                     | > 95%                                      | +25 percentage points |

## Next Steps

1. **Implement Monitoring**: Set up Datadog/CloudWatch dashboards and alerts
2. **Establish Baselines**: Measure current state for all metrics (30-day baseline)
3. **Set Up Reporting**: Automated daily/weekly/monthly reports
4. **Define Alerting Rules**: SLO violation alerts and escalation procedures
5. **Quarterly Reviews**: Review metrics quarterly and adjust SLOs as needed
