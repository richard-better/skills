// Rebuilds the derived files from the runs: runs.json, history.json, CATALOGUE.md and atlas.html.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { catalogue, mapData } from "./report.ts";
import { buildHistory, type Store } from "./store.ts";

const MAP_TEMPLATE = join(dirname(fileURLToPath(import.meta.url)), "..", "map.html");

export function rebuild(store: Store): { runs: number; swept: number } {
  store.ensure();
  const runs = store.runs();
  const index = [...runs].reverse().map((r) => ({
    id: r.id, createdAt: r.createdAt, platform: r.platform, commit: r.commit, mode: r.mode, reason: r.reason, counts: r.counts,
  }));
  writeFileSync(join(store.dir, "runs.json"), JSON.stringify(index, null, 2) + "\n");
  writeFileSync(join(store.dir, "history.json"), JSON.stringify(buildHistory(runs), null, 2) + "\n");
  const latest = runs.at(-1);
  writeFileSync(join(store.dir, "CATALOGUE.md"), latest ? catalogue(latest) : "# Screen atlas\n\nNo runs yet.\n");
  const data = JSON.stringify({ runs: mapData(runs) }).replace(/</g, "\\u003c");
  writeFileSync(join(store.dir, "atlas.html"), readFileSync(MAP_TEMPLATE, "utf8").replace("/*ATLAS_DATA*/", () => data));
  const swept = store.sweep(runs);
  return { runs: runs.length, swept };
}
