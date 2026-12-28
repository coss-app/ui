import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = path.join(ROOT, "packages/ui/src/components/ui");
const read = (name) => fs.readFileSync(path.join(DIR, name), "utf8");

describe("組件觸控與可及性底線", () => {
  for (const file of ["input.tsx", "textarea.tsx", "native-select.tsx"]) {
    it(`${file} 的 text-sm 同時有 pointer-coarse:text-base（iOS 聚焦不放大）`, () => {
      const source = read(file);
      assert.match(source, /(?<![:\w-])text-sm\b/);
      assert.match(source, /pointer-coarse:text-base/);
    });
  }

  it("button.tsx 在粗指標下把點擊區撐到 44px", () => {
    assert.match(read("button.tsx"), /pointer-coarse:before:size-\[max\(100%,44px\)\]/);
  });

  it("密集情境（ButtonGroup、Pagination、Calendar 日期格）關掉撐大的點擊區", () => {
    for (const file of ["button-group.tsx", "pagination.tsx", "calendar.tsx"]) {
      assert.match(read(file), /pointer-coarse:before:hidden/, file);
    }
  });

  it("calendar.tsx 的日期格把 ref 接到按鈕，方向鍵才能移動焦點", () => {
    assert.match(read("calendar.tsx"), /<Button\s+ref=\{ref\}/);
  });

  it("skeleton.tsx 預設 aria-hidden", () => {
    assert.match(read("skeleton.tsx"), /aria-hidden="true"/);
  });

  it("tabs.tsx 的 TabsList 窄版可橫向捲動且 Tabs 根節點可收縮", () => {
    const source = read("tabs.tsx");
    assert.match(source, /overflow-x-auto/);
    assert.match(source, /group\/tabs flex min-w-0/);
  });
});
