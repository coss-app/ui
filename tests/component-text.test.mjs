import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = path.join(ROOT, "packages/ui/src/components/ui");

const PATTERNS = [
  /\b(?:aria-label|aria-roledescription|title)\s*=\s*"([^"]*)"/g,
  /\b(?:copied|open|checked|loading) \? "([^"]*)"/g,
  /\b(?:copied|open|checked|loading) \? "[^"]*" : "([^"]*)"/g,
  /\b(?:title|description|label)\s*=\s*"([^"]*)"\s*,/g,
  /className="sr-only">([^<{]+)</g,
  /<(?:SheetTitle|SheetDescription|DialogTitle|DialogDescription)>([^<{]+)</g,
  /^\s{2,}(Close|Cancel|Confirm|Continue|Next|Previous)$/gm,
];

describe("組件內建文字", () => {
  for (const file of fs.readdirSync(DIR).filter((name) => name.endsWith(".tsx"))) {
    it(`${file} 沒有英文字樣`, () => {
      const source = fs.readFileSync(path.join(DIR, file), "utf8");
      const found = [];
      for (const pattern of PATTERNS) {
        for (const match of source.matchAll(pattern)) {
          const text = match[1] ?? match[0];
          if (/[A-Za-z]{3,}/.test(text) && !/^[a-z-]+$/.test(text.trim())) found.push(text.trim());
        }
      }
      assert.deepEqual(found, []);
    });
  }
});
