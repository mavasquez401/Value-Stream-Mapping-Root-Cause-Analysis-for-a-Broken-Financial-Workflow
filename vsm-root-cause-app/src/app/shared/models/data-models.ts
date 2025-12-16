/**
 * Shared data models for JSON served from `src/assets/data/*`.
 *
 * Keep these minimal and tolerant:
 * - This is a portfolio app; the markdown docs may evolve.
 * - We prefer rendering partial data over hard failures.
 */

export interface KeyValueMetric {
  key: string;
  label: string;
  value: string;
}

export interface DataMeta {
  title: string;
  sourceDocs: string[];
}

export interface CurrentOrFutureStateData {
  meta: DataMeta;
  headline: KeyValueMetric[];
}

/**
 * State data for Current State (includes VSM table rows).
 * The table is an array of objects keyed by the markdown table headers.
 */
export interface CurrentStateData extends CurrentOrFutureStateData {
  vsmTable?: Record<string, string>[];
}

/**
 * State data for Future State (includes two VSM tables: high-value + standard).
 */
export interface FutureStateData extends CurrentOrFutureStateData {
  vsmHighValueTable?: Record<string, string>[];
  vsmStandardTable?: Record<string, string>[];
}

export interface RcaData {
  meta: DataMeta;
  mismatchDistribution: Record<string, string>[];
  pareto: Record<string, string>[];
}

export interface MetricsData {
  meta: DataMeta;
  successCriteriaSummary: Record<string, string>[];
}

export interface TechnologyRoadmapPhase {
  phase: string;
  bullets: string[];
}

export interface TechnologyData {
  meta: DataMeta;
  roadmap: TechnologyRoadmapPhase[];
}


