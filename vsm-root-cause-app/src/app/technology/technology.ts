/**
 * Technology Recommendations page.
 *
 * Why:
 * - Shows phased roadmap bullets pulled from the analysis docs.
 */
import { Component } from '@angular/core';
import { Observable } from 'rxjs';
import { DataService } from '../shared/services/data';
import type { TechnologyData } from '../shared/models/data-models';

@Component({
  selector: 'app-technology',
  standalone: false,
  templateUrl: './technology.html',
  styleUrl: './technology.css',
})
export class Technology {
  /** Stream of technology roadmap data loaded from `assets/data/technology.json`. */
  protected readonly data$: Observable<TechnologyData>;

  constructor(private readonly dataService: DataService) {
    this.data$ = this.dataService.getTechnology();
  }
}
