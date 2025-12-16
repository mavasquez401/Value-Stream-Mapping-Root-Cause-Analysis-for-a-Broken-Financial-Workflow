/**
 * Extract structured JSON from the markdown analysis docs in `../docs/`.
 *
 * Why this exists:
 * - The Angular app is intentionally "front-end basics": it reads JSON, not markdown.
 * - This script makes the app data-driven and keeps the UI stable even if the prose changes.
 *
 * How to run:
 *   node scripts/extract-data.mjs
 *
 * Output:
 *   public/data/{current-state,future-state,rca,technology,metrics}.json
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Resolve paths from this script directory.
 *
 * Note: On macOS, `import.meta.url` is a file URL and may contain URL-encoded
 * characters (e.g., spaces become `%20`). `fileURLToPath` converts it safely.
 */
const here = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(here, "..");
const workspaceRoot = path.resolve(appRoot, "..");

const docsDir = path.join(workspaceRoot, "docs");
// Angular convention: static JSON lives under `src/assets` and is served as `/assets/...`.
const outDir = path.join(appRoot, "src", "assets", "data");

/**
 * Read a UTF-8 file.
 * Keeping IO helpers tiny and explicit makes the parsing logic easier to reason about.
 */
function readUtf8(p) {
  return fs.readFileSync(p, "utf8");
}

/**
 * Extract the first markdown table after a given heading substring.
 * This is intentionally "good enough" for portfolio content (not a full markdown parser).
 */
function extractFirstTable(md, headingIncludes) {
  const idx = md.indexOf(headingIncludes);
  if (idx === -1) return null;

  const tail = md.slice(idx);
  const lines = tail.split("\n");

  // Find header row (starts with | and has at least one other |).
  const headerIndex = lines.findIndex((l) => l.trim().startsWith("|") && l.includes("|", 2));
  if (headerIndex === -1) return null;

  // Table continues until a blank line or a non-pipe line.
  const tableLines = [];
  for (let i = headerIndex; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) break;
    if (!line.trim().startsWith("|")) break;
    tableLines.push(line);
  }
  return tableLines.length ? tableLines.join("\n") : null;
}

/**
 * Parse a markdown table into objects (array of records).
 * Assumes the table is the common:
 * | col | col |
 * | --- | --- |
 * | ... | ... |
 */
function parseMarkdownTable(tableText) {
  const lines = tableText.split("\n").map((l) => l.trim());
  if (lines.length < 3) return [];

  const header = lines[0]
    .split("|")
    .map((c) => c.trim())
    .filter(Boolean);

  const rows = [];
  for (let i = 2; i < lines.length; i++) {
    const cols = lines[i]
      .split("|")
      .map((c) => c.trim())
      .filter(Boolean);
    if (!cols.length) continue;

    const row = {};
    for (let j = 0; j < header.length; j++) row[header[j]] = cols[j] ?? "";
    rows.push(row);
  }
  return rows;
}

/**
 * Safely write JSON with stable formatting.
 */
function writeJson(filename, data) {
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, filename);
  fs.writeFileSync(outPath, JSON.stringify(data, null, 2) + "\n");
  return outPath;
}

// -----------------------------
// 1) Load markdown sources
// -----------------------------
const md = {
  currentVsm: readUtf8(path.join(docsDir, "03_current-state-vsm.md")),
  currentProcess: readUtf8(path.join(docsDir, "02_current-state-process-map.md")),
  futureVsm: readUtf8(path.join(docsDir, "06_future-state-vsm.md")),
  futureProcess: readUtf8(path.join(docsDir, "05_future-state-process-map.md")),
  rca: readUtf8(path.join(docsDir, "04_data-and-rca.md")),
  tech: readUtf8(path.join(docsDir, "07_tech-recommendations.md")),
  metrics: readUtf8(path.join(docsDir, "08_success-metrics-and-slo.md")),
};

// -----------------------------
// 2) Build JSON outputs
// -----------------------------

// RCA: mismatch distribution + pareto.
const mismatchTable = extractFirstTable(md.rca, "Mismatch Distribution");
const paretoTable = extractFirstTable(md.rca, "Pareto Chart Data");

const rcaJson = {
  meta: {
    title: "Root Cause Analysis",
    sourceDocs: ["docs/04_data-and-rca.md"],
  },
  mismatchDistribution: mismatchTable ? parseMarkdownTable(mismatchTable) : [],
  pareto: paretoTable ? parseMarkdownTable(paretoTable) : [],
};

// Metrics: success criteria summary table.
const successCriteriaTable = extractFirstTable(md.metrics, "Success Criteria Summary");
const metricsJson = {
  meta: {
    title: "Success Metrics & SLOs",
    sourceDocs: ["docs/08_success-metrics-and-slo.md"],
  },
  successCriteriaSummary: successCriteriaTable ? parseMarkdownTable(successCriteriaTable) : [],
};

// Current/Future state: we keep a small “headline metrics” list for the UI.
// These are pulled from known summary tables/sections where possible; else hard-coded fallbacks.
const currentStateJson = {
  meta: {
    title: "Current State",
    sourceDocs: ["docs/02_current-state-process-map.md", "docs/03_current-state-vsm.md"],
  },
  headline: [
    { key: "leadTime", label: "Total Lead Time", value: "~5.5 hours" },
    { key: "touchTime", label: "Total Touch Time", value: "~46 minutes" },
    { key: "efficiency", label: "Process Cycle Efficiency", value: "14%" },
    { key: "mismatchRate", label: "Mismatch Rate", value: "2.5 per 1k accounts/day" },
  ],
  // The VSM metrics table powers the “VSM” view in the UI.
  vsmTable: (() => {
    const t = extractFirstTable(md.currentVsm, "## Detailed VSM Metrics Table");
    return t ? parseMarkdownTable(t) : [];
  })(),
};

const futureStateJson = {
  meta: {
    title: "Future State",
    sourceDocs: ["docs/05_future-state-process-map.md", "docs/06_future-state-vsm.md"],
  },
  headline: [
    { key: "leadTimeHighValue", label: "Lead Time (High-Value)", value: "~15 minutes" },
    { key: "leadTimeStandard", label: "Lead Time (Standard)", value: "~45 minutes" },
    { key: "fpyReconciliation", label: "FPY at Reconciliation", value: "90%" },
    { key: "mismatchRate", label: "Mismatch Rate", value: "0.75 per 1k accounts/day" },
  ],
  vsmHighValueTable: (() => {
    const t = extractFirstTable(md.futureVsm, "### High-Value Accounts (Real-Time Path)");
    return t ? parseMarkdownTable(t) : [];
  })(),
  vsmStandardTable: (() => {
    const t = extractFirstTable(md.futureVsm, "### Standard Accounts (Batch Path)");
    return t ? parseMarkdownTable(t) : [];
  })(),
};

// Technology: keep Phase headers + bullet lists (lightweight extraction).
function extractPhaseBullets(mdText, phaseHeading) {
  const idx = mdText.indexOf(phaseHeading);
  if (idx === -1) return [];
  const tail = mdText.slice(idx).split("\n");
  const bullets = [];
  for (let i = 0; i < tail.length; i++) {
    const line = tail[i].trim();
    if (i > 0 && line.startsWith("### ")) break; // stop at next phase header
    if (line.startsWith("- ")) bullets.push(line.replace(/^- /, ""));
  }
  return bullets;
}

const technologyJson = {
  meta: {
    title: "Technology Recommendations",
    sourceDocs: ["docs/07_tech-recommendations.md"],
  },
  roadmap: [
    {
      phase: "Phase 1 (Months 1-3): Foundation",
      bullets: extractPhaseBullets(md.tech, "### Phase 1 (Months 1-3): Foundation"),
    },
    {
      phase: "Phase 2 (Months 4-6): Real-Time & Optimization",
      bullets: extractPhaseBullets(md.tech, "### Phase 2 (Months 4-6): Real-Time & Optimization"),
    },
    {
      phase: "Phase 3 (Months 7-12): Automation & Scale",
      bullets: extractPhaseBullets(md.tech, "### Phase 3 (Months 7-12): Automation & Scale"),
    },
  ],
};

// -----------------------------
// 3) Write outputs
// -----------------------------
const outputs = [
  writeJson("rca.json", rcaJson),
  writeJson("metrics.json", metricsJson),
  writeJson("current-state.json", currentStateJson),
  writeJson("future-state.json", futureStateJson),
  writeJson("technology.json", technologyJson),
];

console.log("✅ Generated data files:");
for (const p of outputs) console.log(" -", path.relative(appRoot, p));


