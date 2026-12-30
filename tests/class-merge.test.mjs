import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const css = fs.readFileSync(path.join(ROOT, "packages/ui/src/styles/globals.css"), "utf8");
const keys = (namespace) => [...new Set([...css.matchAll(new RegExp(`^\\s*--${namespace}-([a-z0-9]+):`, "gm"))].map((match) => match[1]))];

let server;
let cn;

before(async () => {
  server = await createServer({
    root: path.join(ROOT, "packages/ui"),
    configFile: false,
    appType: "custom",
    logLevel: "error",
    cacheDir: path.join(ROOT, ".cache/vite-test-cn"),
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  });
  ({ cn } = await server.ssrLoadModule(path.join(ROOT, "packages/ui/src/lib/utils.ts")));
});

after(async () => {
  await server?.close();
});

describe("cn 認得 globals.css 的自訂 token", () => {
  it("讀得到自訂的字級與陰影", () => {
    assert.ok(keys("text").includes("13"));
    assert.ok(keys("shadow").includes("menu"));
  });

  const hint = "新的自訂 token 要到 packages/ui/src/lib/utils.ts 的 extendTailwindMerge 註冊";

  it("字級互相覆蓋，且與文字色並存", () => {
    for (const key of keys("text")) {
      assert.equal(cn("text-sm", `text-${key}`), `text-${key}`, hint);
      assert.equal(cn(`text-${key}`, "text-sm"), "text-sm", hint);
      assert.equal(cn(`text-${key}`, "text-foreground"), `text-${key} text-foreground`, hint);
      assert.equal(cn("text-foreground", `text-${key}`), `text-foreground text-${key}`, hint);
    }
  });

  it("陰影互相覆蓋", () => {
    for (const key of keys("shadow")) {
      assert.equal(cn("shadow-sm", `shadow-${key}`), `shadow-${key}`, hint);
      assert.equal(cn(`shadow-${key}`, "shadow-none"), "shadow-none", hint);
    }
  });
});
