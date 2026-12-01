#!/usr/bin/env -S bun
// Screen atlas CLI. Run with Bun, or Node 22.18 or later. See ../SKILL.md.
import { writeFileSync } from "node:fs";
import { relative } from "node:path";
import { parseArgs } from "node:util";
import { capture, prepare } from "./lib/capture.ts";
import { loadConfig } from "./lib/config.ts";
import { importRun } from "./lib/importer.ts";
import { rebuild } from "./lib/rebuild.ts";
import { discoverRoutes } from "./lib/routes.ts";
import { summary, suspects } from "./lib/report.ts";
import { sheets } from "./lib/sheets.ts";
import { Store, type Run } from "./lib/store.ts";

const USAGE = `Usage: atlas.ts <command> [options]

Commands:
  routes                 List route templates, their sections and entry files.
  changes [--since ref]  List the templates the commits since the last run touched (git only).
  capture                Re-shoot what changed and link-check everything else.
      --full             Re-shoot everything.
      --only /a,/b/[id]  Re-shoot only these templates (every page is still link-checked).
  import <manifest>      Turn screenshots taken elsewhere (simulator, device) into a run.
  sheets                 Tile the latest run's new and changed screens into labelled contact sheets.
      --run <id>         Another run.  --all  Every screen.  --states  Tabs, popups and states too.
      --out <dir>        Where to write them (default /tmp/screen-atlas-sheets).
  index                  Rebuild runs.json, history.json, CATALOGUE.md and atlas.html; sweep unused shots.

Options:
  --config <file>        Config file (default ./screen-atlas.config.ts, or $ATLAS_CONFIG).
  --summary <file>       Write the run's changes as Markdown (capture, import, index).
  --link-base <url>      Prefix for image links in the summary: https://github.com/<owner>/<repo>/raw/<branch>/<out>/shots/`;

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    config: { type: "string" },
    since: { type: "string" },
    full: { type: "boolean" },
    only: { type: "string" },
    summary: { type: "string" },
    "link-base": { type: "string" },
    run: { type: "string" },
    all: { type: "boolean" },
    states: { type: "boolean" },
    out: { type: "string" },
    help: { type: "boolean", short: "h" },
  },
});

function writeSummary(run: Run | undefined): void {
  if (!values.summary || !run) return;
  writeFileSync(values.summary, summary(run, values["link-base"]));
  console.log(`Summary written to ${values.summary}`);
}

function closing(run: Run, outDir: string): void {
  const c = run.counts;
  console.log("");
  console.log(`Run ${run.id} written to ${relative(process.cwd(), outDir) || "."}/runs/${run.id}.json`);
  console.log(`${c.screens} screens: ${c.new} new, ${c.changed} changed, ${c.same} same, ${c.carried} carried; ${c.gone} gone; ${c.newShots} new shot files.`);
  if (run.redirects.length) console.log(`redirects: ${run.redirects.map((r) => `${r.template} -> ${r.to}`).join(", ")}`);
  if (run.brokenLinks.length) console.log(`broken links: ${run.brokenLinks.length} (see the run file)`);
  const errs = suspects(run);
  if (errs.length) console.log(`looks broken: ${errs.map((e) => `${e.path} (${e.why})`).join("; ")}`);
  console.log(`not reached: ${run.notReached.length ? run.notReached.join(", ") : "none"}`);
}

async function main(): Promise<void> {
  const cmd = positionals[0];
  if (values.help || !cmd) { console.log(USAGE); return; }
  const config = await loadConfig(values.config);
  const store = new Store(config.outDir);

  if (cmd === "routes") {
    const routes = discoverRoutes(config);
    let section = "";
    for (const r of routes) {
      if (r.section !== section) { section = r.section; console.log(`\n${section}`); }
      console.log(`  ${r.template.padEnd(48)} ${r.files.map((f) => relative(config.rootDir, f)).join(", ")}`);
    }
    console.log(`\n${routes.length} templates in ${new Set(routes.map((r) => r.section)).size} sections.`);
    return;
  }

  if (cmd === "changes") {
    const { plan, routes } = prepare(config, { since: values.since });
    console.log(plan.base ? `Since ${plan.base.slice(0, 12)}, HEAD ${plan.head.slice(0, 12)}.` : "No previous run.");
    if (plan.full) console.log(`Everything re-shoots: ${plan.reason}.`);
    for (const [t, e] of [...plan.own].sort()) {
      const prs = [...new Set(e.prs.map((c) => (c.pr ? `#${c.pr}` : c.sha.slice(0, 7))))].join(", ");
      console.log(`  ${t.padEnd(44)} ${e.files.join(", ")}${prs ? `  (${prs})` : ""}`);
    }
    for (const g of plan.shared) {
      console.log(`  shared ${g.file}: ${g.importers.length} of ${routes.length} templates import it; samples ${g.samples.join(", ")}`);
    }
    if (plan.unmapped.length) console.log(`  ${plan.unmapped.length} changed files no route imports.`);
    console.log(`${plan.own.size} templates touched directly, ${plan.shared.length} shared files to sample.`);
    return;
  }

  if (cmd === "capture") {
    const only = values.only?.split(",").map((s) => s.trim()).filter(Boolean);
    const run = await capture(config, { full: values.full, only });
    store.writeRun(run);
    const { swept } = rebuild(store);
    if (swept) console.log(`Swept ${swept} unused shots.`);
    writeSummary(run);
    closing(run, config.outDir);
    return;
  }

  if (cmd === "import") {
    if (!positionals[1]) throw new Error("import needs a manifest path.");
    const run = importRun(config, positionals[1]);
    store.writeRun(run);
    rebuild(store);
    writeSummary(run);
    closing(run, config.outDir);
    return;
  }

  if (cmd === "sheets") {
    const run = values.run ? store.readRun(values.run) : store.latest();
    if (!run) throw new Error("No runs yet.");
    const files = sheets({
      store, run, outDir: values.out ?? "/tmp/screen-atlas-sheets", states: !!values.states,
      select: (p) => !!values.all || p.change === "new" || p.change === "changed",
    });
    console.log(files.length ? files.join("\n") : "Nothing new or changed in this run.");
    return;
  }

  if (cmd === "index") {
    const { runs, swept } = rebuild(store);
    console.log(`Indexed ${runs} runs; swept ${swept} unused shots.`);
    writeSummary(store.latest());
    return;
  }

  console.error(USAGE);
  process.exitCode = 2;
}

main().catch((e) => {
  console.error(`atlas: ${e instanceof Error ? e.message : e}`);
  process.exitCode = 1;
});
