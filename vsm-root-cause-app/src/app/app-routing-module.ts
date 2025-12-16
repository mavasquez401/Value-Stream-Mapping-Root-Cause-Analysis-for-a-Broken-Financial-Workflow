/**
 * App routing configuration.
 *
 * Why:
 * - Keeps navigation simple and “front-end basics”: routes map directly to the major artifacts
 *   (current state, future state, RCA, tech, metrics).
 */
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { Home } from './home/home';
import { CurrentState } from './current-state/current-state';
import { FutureState } from './future-state/future-state';
import { RootCause } from './root-cause/root-cause';
import { Technology } from './technology/technology';
import { Metrics } from './metrics/metrics';

const routes: Routes = [
  { path: '', pathMatch: 'full', component: Home },
  { path: 'current-state', component: CurrentState },
  { path: 'future-state', component: FutureState },
  { path: 'root-cause', component: RootCause },
  { path: 'technology', component: Technology },
  { path: 'metrics', component: Metrics },
  { path: '**', redirectTo: '' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
