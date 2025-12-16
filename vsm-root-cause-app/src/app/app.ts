import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('vsm-root-cause-app');

  /**
   * Expose `window` to templates.
   * We use this for a simple "Print / Save PDF" button (front-end basics).
   */
  protected readonly window = window;
}
