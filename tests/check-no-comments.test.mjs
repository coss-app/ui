import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { findComments } from "../scripts/check-no-comments.mjs";

const SCRIPT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../scripts/check-no-comments.mjs");

describe("findComments", () => {
  it("抓 html 註釋與內嵌 style 的 CSS 註釋", () => {
    assert.deepEqual(findComments("a.html", "<!-- x -->\n<style>\n/* y */\n</style>"), [1, 3]);
  });
  it("抓 yaml 整行與行尾註釋，放行字串與表達式中的 #", () => {
    const yaml = ["# a", "name: x # b", 'run: echo "#not"', "if: ${{ github.ref }}"].join("\n");
    assert.deepEqual(findComments("a.yml", yaml), [1, 2]);
  });
  it("其他副檔名不檢查", () => {
    assert.deepEqual(findComments("a.md", "<!-- x -->"), []);
  });
  it("指定檔案時只檢查該檔，不被其他檔案影響", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "coss-comments-"));
    try {
      const clean = path.join(dir, "clean.yml");
      const dirty = path.join(dir, "dirty.yml");
      fs.writeFileSync(clean, "name: x\n");
      fs.writeFileSync(dirty, "# a\n");
      assert.equal(spawnSync("node", [SCRIPT, clean], { encoding: "utf8" }).status, 0);
      assert.equal(spawnSync("node", [SCRIPT, dirty], { encoding: "utf8" }).status, 1);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
