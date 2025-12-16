/**
 * Root Cause Analysis page.
 *
 * Why:
 * - Displays mismatch distribution + Pareto so users can see the “vital few”.
 */
import { Component } from '@angular/core';
import { Observable } from 'rxjs';
import { DataService } from '../shared/services/data';
import type { RcaData } from '../shared/models/data-models';

@Component({
  selector: 'app-root-cause',
  standalone: false,
  templateUrl: './root-cause.html',
  styleUrl: './root-cause.css',
})
export class RootCause {
  /** Stream of RCA data loaded from `assets/data/rca.json`. */
  protected readonly data$: Observable<RcaData>;

  constructor(private readonly dataService: DataService) {
    this.data$ = this.dataService.getRca();
  }

  /** Stable table header keys from the first row. */
  protected tableKeys(table?: Record<string, string>[]): string[] {
    return table && table.length ? Object.keys(table[0]) : [];
  }

  /** Row keys for rendering. */
  protected rowKeys(row: Record<string, string>): string[] {
    return Object.keys(row);
  }
}
