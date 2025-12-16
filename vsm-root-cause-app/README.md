# Value Stream Mapping & Root Cause Analysis (Angular App)

This is the **interactive Angular front-end** for the “Value Stream Mapping & Root Cause Analysis for a Broken Financial Workflow” project.

## What this app does

- **Current State**: headline metrics + VSM table (from the analysis docs)
- **Future State**: headline metrics + VSM tables (high-value + standard)
- **Root Cause**: Pareto chart + mismatch distribution table
- **Technology**: phased roadmap bullets
- **Metrics**: success criteria table

All screens are **data-driven** from JSON generated from your markdown analysis in `../docs/*`.

## Data pipeline (markdown → JSON)

We keep the UI “front-end basics” by loading JSON from `src/assets/data`.

- **Script**: `scripts/extract-data.mjs`
- **Input**: `../docs/*.md`
- **Output**: `src/assets/data/*.json`

Run:

```bash
node scripts/extract-data.mjs
```

## Development server

To start a local development server, run:

```bash
npm install
npm run start
```

Then open `http://localhost:4200/`.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
npm run build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

## Notes

- Angular warns that **Node 23** is unsupported; for best stability use **Node 22 or 24**.
