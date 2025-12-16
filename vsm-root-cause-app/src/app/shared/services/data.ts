/**
 * DataService
 *
 * Why:
 * - Keeps the app “front-end basics”: pages subscribe to JSON.
 * - Separates UI from the extraction pipeline (`scripts/extract-data.mjs`).
 */
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import type {
  CurrentStateData,
  FutureStateData,
  MetricsData,
  RcaData,
  TechnologyData,
} from '../models/data-models';

@Injectable({
  providedIn: 'root',
})
export class DataService {
  constructor(private readonly http: HttpClient) {}

  /** Load current-state headline metrics. */
  getCurrentState(): Observable<CurrentStateData> {
    return this.http.get<CurrentStateData>('assets/data/current-state.json');
  }

  /** Load future-state headline metrics. */
  getFutureState(): Observable<FutureStateData> {
    return this.http.get<FutureStateData>('assets/data/future-state.json');
  }

  /** Load RCA data: mismatch distribution + pareto. */
  getRca(): Observable<RcaData> {
    return this.http.get<RcaData>('assets/data/rca.json');
  }

  /** Load technology recommendations roadmap. */
  getTechnology(): Observable<TechnologyData> {
    return this.http.get<TechnologyData>('assets/data/technology.json');
  }

  /** Load success metrics/SLO summary table. */
  getMetrics(): Observable<MetricsData> {
    return this.http.get<MetricsData>('assets/data/metrics.json');
  }
}
