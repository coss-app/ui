import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP = "apps/storybook/";

const workflow = readFileSync(path.join(ROOT, ".github/workflows/docs.yml"), "utf8");
const patterns = [...workflow.matchAll(/^ {6}- "([^"]+)"$/gm)].map((m) => m[1]);
const covered = (file) =>
  patterns.some((p) => (p.endsWith("*") ? file.startsWith(p.replace(/\*+$/, "")) : file === p));

test("docs.yml 的 paths 涵蓋文件站引用的外部檔案", () => {
  const files = execSync(`git ls-files --cached --others --exclude-standard ${APP}`, { cwd: ROOT, encoding: "utf8" })
    .split("\n")
    .filter((f) => /\.(ts|tsx|mts|mjs|mdx)$/.test(f));
  const external = new Set();
  for (const file of files) {
    for (const [, spec] of readFileSync(path.join(ROOT, file), "utf8").matchAll(/["'`](\.\.?\/[^"'`?$]+)/g)) {
      const target = path.posix.join(path.posix.dirname(file), spec);
      if (!target.startsWith(APP) && !target.startsWith("..")) external.add(target);
    }
  }
  assert.ok(external.has("scripts/token-notes.json"));
  assert.deepEqual([...external].filter((f) => !covered(f)), []);
});

test("docs.yml 的 PR 與 main 共用同一份 paths", () => {
  assert.match(workflow, /pull_request:\n {4}paths: &docs-paths\n/);
  assert.match(workflow, /push:\n {4}branches: \[main\]\n {4}paths: \*docs-paths\n/);
});
