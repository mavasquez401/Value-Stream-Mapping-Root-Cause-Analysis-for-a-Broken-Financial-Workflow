/**
 * App route keys (enum).
 *
 * Why:
 * - Avoids stringly-typed routes sprinkled across components/templates.
 * - Makes the navigation menu easy to maintain.
 */
export enum AppRoute {
  Home = '/',
  CurrentState = '/current-state',
  FutureState = '/future-state',
  RootCause = '/root-cause',
  Technology = '/technology',
  Metrics = '/metrics',
}


