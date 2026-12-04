import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HOOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.claude/hooks/verify-on-stop.mjs");

describe("verify-on-stop hook", () => {
  let dir;
  const setVerify = (script) =>
    fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify({ name: "t", scripts: { verify: script } }));
  const run = (input = {}) =>
    spawnSync("node", [HOOK], { cwd: dir, env: { ...process.env, CLAUDE_PROJECT_DIR: dir }, input: JSON.stringify(input), encoding: "utf8" });

  before(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "coss-stop-"));
    spawnSync("git", ["init", "-q"], { cwd: dir });
    fs.mkdirSync(path.join(dir, ".claude"));
  });
  after(() => fs.rmSync(dir, { recursive: true, force: true }));

  it("未追蹤的壞 symlink 不使 hook 崩潰", () => {
    setVerify("node -e 0");
    fs.symlinkSync("/nonexistent-target", path.join(dir, "broken-link"));
    assert.equal(run().status, 0);
    fs.rmSync(path.join(dir, "broken-link"));
  });

  it("verify 失敗時阻擋結束，再次結束只提示", () => {
    setVerify("node -e \"process.exit(1)\"");
    fs.writeFileSync(path.join(dir, "changed.txt"), "x");
    assert.equal(run().status, 2);
    const second = run({ stop_hook_active: true });
    assert.equal(second.status, 0);
    assert.match(second.stdout, /systemMessage/);
  });
});
