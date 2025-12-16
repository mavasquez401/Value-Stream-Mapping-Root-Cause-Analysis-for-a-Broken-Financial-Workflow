/**
 * Metrics dashboard.
 *
 * Why:
 * - Shows measurable success metrics and targets (SLOs/SLIs) in a readable table.
 */
import { Component } from '@angular/core';
import { Observable } from 'rxjs';
import { DataService } from '../shared/services/data';
import type { MetricsData } from '../shared/models/data-models';

@Component({
  selector: 'app-metrics',
  standalone: false,
  templateUrl: './metrics.html',
  styleUrl: './metrics.css',
})
export class Metrics {
  /** Stream of success metrics data loaded from `assets/data/metrics.json`. */
  protected readonly data$: Observable<MetricsData>;

  constructor(private readonly dataService: DataService) {
    this.data$ = this.dataService.getMetrics();
  }
}
