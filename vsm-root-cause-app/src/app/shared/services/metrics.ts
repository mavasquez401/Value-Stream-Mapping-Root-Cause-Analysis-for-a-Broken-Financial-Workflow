import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class MetricsService {
  /**
   * Normalize a percent-ish string like "70%" -> 70.
   * This is used for simple progress bars in the UI.
   */
  percentToNumber(value: string): number | null {
    const m = value.trim().match(/^(-?\d+(?:\.\d+)?)%$/);
    return m ? Number(m[1]) : null;
  }
}
