import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const JOBS = 3;

export const STEPS = [
  ["typecheck:docs", ["run", "typecheck", "-w", "@coss-app/docs"]],
  ["check:patterns", ["run", "check:patterns"]],
  ["lint", ["run", "lint"]],
  ["test", ["test"]],
  ["manifest", ["run", "manifest", "--", "--check"]],
  ["check:deps", ["run", "check:deps"]],
  ["check:shadcn-css", ["run", "check:shadcn-css"]],
];

function run([name, args]) {
  const started = Date.now();
  return new Promise((resolve) => {
    const chunks = [];
    const child = spawn("npm", args, { cwd: ROOT });
    child.stdout.on("data", (d) => chunks.push(d));
    child.stderr.on("data", (d) => chunks.push(d));
    child.on("error", (error) =>
      resolve({
        name,
        code: 1,
        ms: Date.now() - started,
        output: String(error),
      })
    );
    child.on("close", (code) =>
      resolve({
        name,
        code: code ?? 1,
        ms: Date.now() - started,
        output: Buffer.concat(chunks).toString("utf8").trim(),
      })
    );
  });
}

async function main() {
  const started = Date.now();
  const results = new Array(STEPS.length);
  let next = 0;
  const worker = async () => {
    while (next < STEPS.length) {
      const i = next++;
      results[i] = await run(STEPS[i]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(JOBS, STEPS.length) }, worker));
  const seconds = (ms) => (ms / 1000).toFixed(1);
  for (const r of results.filter((x) => x.code === 0))
    console.log(`✓ ${r.name} (${seconds(r.ms)}s)`);
  const failed = results.filter((x) => x.code !== 0);
  for (const r of failed)
    console.error(`\n✗ ${r.name} (${seconds(r.ms)}s)\n${r.output}`);
  console.log(
    `\n${
      failed.length
        ? `✗ ${failed.length}/${results.length} 項未通過`
        : `✓ ${results.length} 項全過`
    }（${seconds(Date.now() - started)}s）`
  );
  if (failed.length) process.exit(1);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
