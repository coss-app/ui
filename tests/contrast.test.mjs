import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => fs.readFileSync(path.join(ROOT, file), "utf8");
const css = read("packages/ui/src/styles/globals.css");
const light = Object.fromEntries(
  [...css.match(/^:root \{([\s\S]*?)^\}/m)[1].matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})\b/gi)].map(([, name, hex]) => [name, hex])
);

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};

describe("淺色文字對比至少 4.5:1", () => {
  for (const text of ["foreground", "muted-foreground", "placeholder", "err-text"]) {
    for (const surface of ["card", "background", "muted"]) {
      it(`${text} 在 ${surface} 上`, () => {
        const ratio = contrast(light[text], light[surface]);
        assert.ok(ratio >= 4.5, `${light[text]} 對 ${light[surface]} 只有 ${ratio.toFixed(2)}`);
      });
    }
  }

  it("表單錯誤文字用 err-text，不用對比不足的 destructive", () => {
    for (const file of ["form.tsx", "questionnaire.tsx"]) {
      const source = read(`packages/ui/src/components/ui/${file}`);
      assert.match(source, /text-err-text/, file);
      assert.doesNotMatch(source, /text-destructive(?!-)/, file);
    }
  });
});
