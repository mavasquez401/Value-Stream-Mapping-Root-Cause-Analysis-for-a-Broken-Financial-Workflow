/**
 * Left-hand navigation (sidenav).
 *
 * Why:
 * - Mirrors the analysis deliverables: current/future, RCA, tech, metrics.
 * - Keeps routing centralized via `AppRoute` enum.
 */
import { Component } from '@angular/core';
import { AppRoute } from '../models/app-route';

@Component({
  selector: 'app-navigation',
  standalone: false,
  templateUrl: './navigation.html',
  styleUrl: './navigation.css',
})
export class Navigation {
  /** Expose route enum to template. */
  protected readonly AppRoute = AppRoute;
}
