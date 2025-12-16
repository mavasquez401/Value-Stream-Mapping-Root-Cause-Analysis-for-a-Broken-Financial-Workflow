/**
 * Root Angular module.
 *
 * Why:
 * - Centralizes shared UI imports (Angular Material, routing, HttpClient).
 * - Keeps the app “front-end basics”: simple modules, typed services, and routed pages.
 */
import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';

// Angular Material UI building blocks (basic, clean, portfolio-friendly).
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { Home } from './home/home';
import { CurrentState } from './current-state/current-state';
import { FutureState } from './future-state/future-state';
import { RootCause } from './root-cause/root-cause';
import { Technology } from './technology/technology';
import { Metrics } from './metrics/metrics';
import { Navigation } from './shared/navigation/navigation';
import { Pareto } from './root-cause/pareto/pareto';

@NgModule({
  declarations: [
    App,
    Home,
    CurrentState,
    FutureState,
    RootCause,
    Technology,
    Metrics,
    Navigation,
    Pareto
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    HttpClientModule,
    AppRoutingModule,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatButtonModule,
    MatCardModule,
    MatTableModule
  ],
  providers: [
    provideBrowserGlobalErrorListeners()
  ],
  bootstrap: [App]
})
export class AppModule { }
