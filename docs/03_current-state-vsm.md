# Current-State Value Stream Map (VSM)

## Overview

This document presents a detailed value stream map of the advisor portal data flow, quantifying lead time, touch time, queue time, and waste at each step. The VSM follows the standard format showing process steps, inventory/queues, and metrics.

## Value Stream Map Legend

- **Process Box**: Represents a processing step
- **Inventory/Queue**: Represents waiting/waste (triangle)
- **Data Box**: Shows metrics for each step (lead time, touch time, FPY)
- **Kaizen Burst**: Highlights improvement opportunities

## Current-State Value Stream Map

```mermaid
flowchart LR
    subgraph vsm[Value Stream Map - Current State]
        direction TB
        
        subgraph upstream[Upstream Systems]
            cust[Custodian Files<br/>OMS Trades<br/>CRM Updates<br/>IBOR Snapshot]
        end
        
        inv1[Queue<br/>15 min wait]
        
        subgraph ingest[Ingestion ETL]
            ing[File Ingestion<br/>LT: 15 min<br/>TT: 2 min<br/>FPY: 92%]
        end
        
        inv2[Queue<br/>3 min wait]
        
        subgraph validate[Validation]
            val[File Validation<br/>LT: 3 min<br/>TT: 1 min<br/>FPY: 85%]
        end
        
        inv3[Queue<br/>45 min wait]
        
        subgraph transform[Transformation]
            trans[Transform & Enrich<br/>LT: 45 min<br/>TT: 8 min<br/>FPY: 78%]
        end
        
        inv4[Queue<br/>4 hours wait]
        
        subgraph recon[Reconciliation]
            recon_step[Manual Reconciliation<br/>LT: 4 hours<br/>TT: 30 min<br/>FPY: 65%]
        end
        
        inv5[Queue<br/>5 min wait]
        
        subgraph publish[Publish]
            pub[Publish to Data Lake<br/>LT: 5 min<br/>TT: 2 min<br/>FPY: 99%]
        end
        
        inv6[Queue<br/>10 min wait]
        
        subgraph cache[Cache Refresh]
            cache_step[Portal Cache Refresh<br/>LT: 10 min<br/>TT: 3 min<br/>FPY: 88%]
        end
        
        subgraph portal[Portal]
            api_step[API Request<br/>LT: 200ms<br/>TT: 50ms<br/>FPY: 95%]
            ui[Advisor Portal UI]
        end
        
        cust --> inv1
        inv1 --> ing
        ing --> inv2
        inv2 --> val
        val --> inv3
        inv3 --> trans
        trans --> inv4
        inv4 --> recon_step
        recon_step --> inv5
        inv5 --> pub
        pub --> inv6
        inv6 --> cache_step
        cache_step --> api_step
        api_step --> ui
    end
```

## Detailed VSM Metrics Table

| Process Step | Lead Time (LT) | Touch Time (TT) | Queue/Wait Time | FPY | Rework % | Owner |
|-------------|----------------|-----------------|-----------------|-----|----------|-------|
| **Upstream Data Available** | - | - | - | - | - | External Systems |
| **Queue: File Arrival** | 15 min | 0 | 15 min | - | - | - |
| **File Ingestion ETL** | 15 min | 2 min | 13 min | 92% | 8% | Data Engineering |
| **Queue: Validation** | 3 min | 0 | 3 min | - | - | - |
| **File Validation** | 3 min | 1 min | 2 min | 85% | 15% | Data Engineering |
| **Queue: Transformation** | 45 min | 0 | 37 min | - | - | - |
| **Transform & Enrich** | 45 min | 8 min | 37 min | 78% | 22% | Data Engineering |
| **Queue: Reconciliation** | 4 hours | 0 | 3.5 hours | - | - | - |
| **Manual Reconciliation** | 4 hours | 30 min | 3.5 hours | 65% | 35% | Operations |
| **Queue: Publish** | 5 min | 0 | 3 min | - | - | - |
| **Publish to Data Lake** | 5 min | 2 min | 3 min | 99% | 1% | Data Engineering |
| **Queue: Cache Refresh** | 10 min | 0 | 7 min | - | - | - |
| **Portal Cache Refresh** | 10 min | 3 min | 7 min | 88% | 12% | Portal Infrastructure |
| **API Request** | 200ms | 50ms | 150ms | 95% | 5% | Portal Infrastructure |
| **Portal UI Display** | 50ms | 10ms | 40ms | 99% | 1% | Portal Infrastructure |
| **TOTAL (Value-Adding Path)** | **~5.5 hours** | **~46 minutes** | **~4.75 hours** | **65%** | **35%** | - |

## Exception Handling Value Stream (Rework Loop)

```mermaid
flowchart TB
    subgraph detection[Issue Detection]
        detect[Advisor Reports Issue<br/>or Reconciliation Exception<br/>LT: 4 hours MTTD<br/>TT: 15 min]
    end
    
    inv_ticket[Queue<br/>6 hours wait]
    
    subgraph investigation[Investigation]
        inv[Manual Investigation<br/>LT: 6 hours<br/>TT: 2 hours<br/>FPY: 60%]
    end
    
    inv -->|Cannot Resolve| escalate[Escalation to Data Eng<br/>LT: 24 hours<br/>TT: 4 hours]
    inv -->|Can Resolve| fix[Data Fix Application<br/>LT: 6 hours<br/>TT: 1 hour<br/>FPY: 85%]
    
    fix --> reingest[Re-run ETL Job]
    escalate --> reingest
    reingest --> transform[Back to Transform Step]
    
    detect --> inv_ticket
    inv_ticket --> inv
```

### Exception Handling Metrics

| Step | Lead Time | Touch Time | Queue Time | FPY | Total MTTR |
|------|-----------|------------|------------|-----|------------|
| **Issue Detection (MTTD)** | 4 hours | 15 min | 3.75 hours | - | - |
| **Manual Investigation** | 6 hours | 2 hours | 4 hours | 60% | - |
| **Data Fix Application** | 6 hours | 1 hour | 5 hours | 85% | - |
| **Escalation (if needed)** | 24 hours | 4 hours | 20 hours | 70% | - |
| **TOTAL MTTR** | **12-36 hours** | **3-7 hours** | **9-29 hours** | **~60%** | **12 hours avg** |

## Waste Analysis

### 1. Waiting Waste
- **Total Wait Time**: ~4.75 hours in value-adding path + 9-29 hours in exception handling
- **Breakdown**:
  - File arrival queue: 15 minutes
  - Validation queue: 3 minutes
  - Transformation queue: 37 minutes (resource contention)
  - Reconciliation queue: 3.5 hours (manual bottleneck)
  - Publish queue: 3 minutes
  - Cache refresh queue: 7 minutes
  - Exception handling queues: 9-29 hours
- **Root Causes**:
  - Batch job scheduling (15-minute intervals)
  - Manual reconciliation bottleneck (limited analysts)
  - Resource contention in ETL cluster
  - Escalation delays

### 2. Rework Waste
- **Total Rework**: 35% of reconciliations require rework
- **Breakdown**:
  - Ingestion failures: 8% → re-run job
  - Validation failures: 15% → manual file fixes
  - Transformation failures: 22% → code/config fixes, re-run
  - Reconciliation exceptions: 35% → data fixes, re-run
  - Cache refresh failures: 12% → manual cache clear, re-run
- **Impact**: ~40 hours/week of operations FTE spent on rework

### 3. Motion Waste
- **Handoffs**: 11 total (8 system-to-system, 3 human)
- **Escalation Motion**: Operations → Data Engineering (24-hour delay)
- **Investigation Motion**: Multiple system queries across IBOR, CRM, custodian files, portal cache

### 4. Defect Waste
- **Mismatch Rate**: 2.5 per 1,000 accounts/day
- **Breakdown by Type** (from data analysis):
  - Freshness: 40% of mismatches
  - Value discrepancy: 25% of mismatches
  - Completeness: 20% of mismatches
  - Identity: 10% of mismatches
  - Entitlement: 5% of mismatches
- **Cost**: 15-20 tickets/day, ~40 hours/week operations time

### 5. Over-Processing Waste
- **Duplicate Validations**: File validation + reconciliation (both check data quality)
- **Redundant Checks**: Entitlement service called on every API request (could cache)
- **Unnecessary Transformations**: Re-running entire pipeline for single-account fixes

### 6. Inventory Waste
- **Stale Data in Queues**: Data waiting in queues becomes stale
- **Cache TTL Issues**: Cache holds stale data beyond acceptable freshness window
- **Data Lake Partitions**: Old partitions not cleaned up, causing confusion

## Process Efficiency Metrics

### Value-Adding Time Ratio
- **Total Lead Time**: ~5.5 hours (value-adding path)
- **Total Touch Time**: ~46 minutes
- **Efficiency Ratio**: 46 min / 5.5 hours = **14%** (86% of time is waiting/queuing)

### Process Cycle Efficiency (PCE)
- **PCE Formula**: (Touch Time) / (Lead Time) × 100%
- **Current PCE**: 46 min / 5.5 hours = **14%**
- **Target PCE**: > 50% (industry benchmark for data pipelines)

### First-Pass Yield (FPY) Rollup
- **Cumulative FPY**: 92% × 85% × 78% × 65% × 99% × 88% × 95% = **30%**
- **Interpretation**: Only 30% of data flows through entire process without rework
- **Critical Gate**: Reconciliation step (65% FPY) is the primary quality bottleneck

## Bottleneck Analysis

### Primary Bottleneck: Manual Reconciliation
- **Lead Time**: 4 hours (longest single step)
- **Queue Time**: 3.5 hours (operations team backlog)
- **FPY**: 65% (lowest in process)
- **Capacity Constraint**: 2-3 analysts, cannot scale
- **Impact**: Blocks all data from reaching portal until reconciliation completes

### Secondary Bottleneck: Transformation Queue
- **Queue Time**: 37 minutes (resource contention)
- **Root Cause**: Shared ETL cluster, no prioritization
- **Impact**: Delays data freshness, especially for high-value accounts

### Tertiary Bottleneck: Exception Handling
- **MTTR**: 12 hours average
- **Root Cause**: Manual investigation, escalation delays
- **Impact**: Advisors see incorrect data for extended periods

## Data Flow Characteristics

### Batch vs Real-Time
- **Batch Processes**: 
  - Custodian files (daily)
  - IBOR snapshots (daily)
  - CRM full sync (daily)
  - ETL jobs (scheduled intervals)
- **Near-Real-Time Processes**:
  - OMS trades (real-time, but portal updates on batch)
  - CRM updates (API, but portal refreshes hourly)
- **Impact**: Data freshness suffers from batch dependencies

### Data Volume
- **Daily File Volume**: ~50 files (custodian, OMS, CRM, IBOR)
- **Records per File**: 1,000 - 100,000 records
- **Total Daily Records**: ~2-5 million records
- **Portal Cache Size**: ~10GB (positions, balances, transactions)

### Data Freshness Targets vs Reality
- **Target**: Positions by 8am ET, Balances by 9am ET
- **Reality**: 
  - 60% of accounts meet 8am position SLA
  - 70% of accounts meet 9am balance SLA
- **Gap**: 40% of positions and 30% of balances miss SLA

## Kaizen Opportunities (Improvement Bursts)

### Kaizen Burst 1: Reconciliation Automation
- **Location**: Manual Reconciliation step
- **Opportunity**: Automate reconciliation checks, only escalate exceptions
- **Expected Impact**: Reduce lead time from 4 hours to 30 minutes, improve FPY to 90%

### Kaizen Burst 2: Real-Time Data Streaming
- **Location**: Batch ingestion queues
- **Opportunity**: Implement CDC/eventing for high-value data (positions, balances)
- **Expected Impact**: Reduce queue time from 15+ minutes to < 1 minute

### Kaizen Burst 3: Quality at the Source
- **Location**: File validation and transformation
- **Opportunity**: Add data contracts, schema validation, automated DQ checks
- **Expected Impact**: Improve FPY from 78% to 95%, reduce rework

### Kaizen Burst 4: Automated Exception Remediation
- **Location**: Exception handling loop
- **Opportunity**: Auto-detect and auto-fix common issues (ID mismatches, stale cache)
- **Expected Impact**: Reduce MTTR from 12 hours to 2 hours

## Summary Statistics

| Metric | Current State | Target State | Gap |
|--------|---------------|--------------|-----|
| **Total Lead Time** | ~5.5 hours | < 30 minutes | -5 hours |
| **Touch Time** | 46 minutes | 30 minutes | -16 minutes |
| **Efficiency Ratio** | 14% | > 50% | +36% |
| **Cumulative FPY** | 30% | > 80% | +50% |
| **Reconciliation FPY** | 65% | 90% | +25% |
| **MTTD** | 4 hours | < 1 hour | -3 hours |
| **MTTR** | 12 hours | < 6 hours | -6 hours |
| **Mismatch Rate** | 2.5 per 1k accounts | 0.75 per 1k accounts | -70% |

