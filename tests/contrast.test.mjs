import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => fs.readFileSync(path.join(ROOT, file), "utf8");
const css = read("packages/ui/src/styles/globals.css");
const tokens = (block) =>
  Object.fromEntries([...css.match(block)[1].matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})\b/gi)].map(([, name, hex]) => [name, hex]));
const light = tokens(/^:root \{([\s\S]*?)^\}/m);
const dark = { ...light, ...tokens(/^\.dark \{([\s\S]*?)^\}/m) };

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

const channels = (hex) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
const overlay = (top, bottom, alpha) => {
  const under = channels(bottom);
  return `#${channels(top).map((value, i) => Math.round(value * alpha + under[i] * (1 - alpha)).toString(16).padStart(2, "0")).join("")}`;
};
const assertReadable = (text, surface) => {
  const ratio = contrast(text, surface);
  assert.ok(ratio >= 4.5, `${text} 對 ${surface} 只有 ${ratio.toFixed(2)}`);
};

const TEXTS = ["foreground", "muted-foreground", "placeholder", "err-text", "info", "warning", "success-foreground"];
const SURFACES = ["card", "popover", "background", "muted"];
const PAIRS = [
  ["info", "info-muted"],
  ["info-foreground", "info-muted"],
  ["success-foreground", "success-muted"],
  ["warning", "warning-muted"],
  ["destructive-foreground", "destructive-muted"],
  ["primary-muted-foreground", "primary-muted"],
  ["card", "destructive-foreground"],
  ["primary-foreground", "primary"],
];

for (const [mode, theme, hoverAlpha] of [["淺色", light, 0.1], ["深色", dark, 0.2]]) {
  describe(`${mode}文字對比至少 4.5:1`, () => {
    for (const [text, surface] of [...TEXTS.flatMap((text) => SURFACES.map((surface) => [text, surface])), ...PAIRS]) {
      it(`${text} 在 ${surface} 上`, () => assertReadable(theme[text], theme[surface]));
    }

    it("未選分頁籤在軌道上", () => {
      const percent = Number(read("packages/ui/src/components/ui/tabs.tsx").match(/var\(--heading\)_(\d+)%,var\(--background\)/)[1]);
      assertReadable(theme["muted-foreground"], overlay(theme.heading, theme.background, percent / 100));
    });

    it("選單刪除項在一般與聚焦底色上", () => {
      assertReadable(theme["destructive-foreground"], theme.popover);
      assertReadable(theme["destructive-foreground"], overlay(theme.destructive, theme.popover, hoverAlpha));
    });
  });
}

describe("小字不用對比不足的 destructive", () => {
  for (const file of ["form.tsx", "questionnaire.tsx", "dropdown-menu.tsx", "context-menu.tsx", "menubar.tsx", "trace.tsx"]) {
    it(file, () => {
      const source = read(`packages/ui/src/components/ui/${file}`);
      assert.match(source, /text-(err-text|destructive-foreground)/);
      assert.doesNotMatch(source, /text-destructive(?!-)/);
    });
  }
});
