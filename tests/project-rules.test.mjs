import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => fs.readFileSync(path.join(ROOT, file), "utf8");
const list = (dir) => fs.readdirSync(path.join(ROOT, dir));

describe("文件與原始碼一致", () => {
  it("globals.css 的每個色碼都寫在 DESIGN.md", () => {
    const design = read("DESIGN.md").toLowerCase();
    const missing = [...read("packages/ui/src/styles/globals.css").matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})\b/gi)]
      .filter(([, , hex]) => !design.includes(hex.toLowerCase()))
      .map(([, name, hex]) => `${name} ${hex}`);
    assert.deepEqual(missing, []);
  });

  it("design-rules.md「色彩」提到的 token 都存在", () => {
    const section = read("plugins/coss-ui/skills/coss-ui/references/design-rules.md").match(/^## 色彩$([\s\S]*?)^## /m)[1];
    const tokens = new Set([...read("packages/ui/src/styles/globals.css").matchAll(/^\s*--(?:color-)?([\w-]+):/gm)].map((match) => match[1]));
    const missing = [...section.matchAll(/`([a-z][a-z0-9-]*)`/g)]
      .map((match) => match[1])
      .filter((name) => name !== "black" && !tokens.has(name) && !tokens.has(name.replace(/^(bg|text|border)-/, "")));
    assert.deepEqual(missing, []);
  });

  it("文件寫的組件數等於實際組件數", () => {
    const actual = list("packages/ui/src/components/ui").filter((file) => file.endsWith(".tsx")).length;
    for (const file of ["README.md", "plugins/coss-ui/skills/coss-ui/SKILL.md", "apps/storybook/stories/docs/01-home.mdx"]) {
      const counts = [...read(file).matchAll(/(\d+) 個(?: Base UI )?組件/g)].map((match) => Number(match[1]));
      assert.ok(counts.length > 0, file);
      for (const count of counts) assert.equal(count, actual, file);
    }
  });

  it("README 列出每個 rule 與 hook", () => {
    const readme = read("README.md");
    for (const dir of [".claude/rules", ".claude/hooks"]) {
      for (const file of list(dir)) assert.ok(readme.includes(`./${dir}/${file}`), file);
    }
  });

  it("ux-rules.md 的章節在文件站 10-ux-rules.mdx 都有", () => {
    const sections = [...read("plugins/coss-ui/skills/coss-ui/references/ux-rules.md").matchAll(/^## (?!1\. )\d+\. (.+)$/gm)].map((match) => match[1]);
    assert.ok(sections.length >= 12);
    const headings = new Set([...read("apps/storybook/stories/docs/10-ux-rules.mdx").matchAll(/^## (.+)$/gm)].map((match) => match[1]));
    assert.deepEqual(sections.filter((section) => !headings.has(section)), []);
  });
});

describe("規則檔要求的設定", () => {
  it("文件站的分類順序與 skill 索引一致", () => {
    const order = JSON.parse(read("scripts/build-manifest.mjs").match(/const CATEGORY_ORDER = (\[[^\]]*\]);/)[1]);
    const preview = read("apps/storybook/.storybook/preview.tsx");
    const sorted = [...preview.matchAll(/^ {10}"([^"]+)",$/gm)].map((match) => match[1]);
    assert.deepEqual(sorted, ["使用手冊", "Foundations", ...order]);
  });

  it("globals.css 掃描組件目錄，--font-sans 帶後備值", () => {
    const css = read("packages/ui/src/styles/globals.css");
    assert.match(css, /^@source "\.\.\/components";$/m, "消費端 Tailwind 靠 @source 掃描 dist 內的 class");
    assert.match(css, /--font-sans:\s*var\(--font-sans, "Inter"\)/, "沒有後備值會自我參照成循環，整條 font-family 失效");
  });

  it("plugin.json 不設 version", () => {
    const plugin = JSON.parse(read("plugins/coss-ui/.claude-plugin/plugin.json"));
    assert.equal("version" in plugin, false, "無 version 時以 git commit 判斷更新，每次改動都拿得到");
  });
});

describe("發佈設定", () => {
  it("套件的 exports 路徑沒有減少", () => {
    const { exports } = JSON.parse(read("packages/ui/package.json"));
    for (const key of ["./components/*", "./lib/*", "./hooks/*", "./globals.css", "./lint.json"]) assert.ok(exports[key], key);
  });

  it("release.yml 保留 OIDC 權限與支援 trusted publishing 的 npm", () => {
    const workflow = read(".github/workflows/release.yml");
    assert.match(workflow, /^\s+id-token: write$/m);
    const [, major, minor, patch] = workflow.match(/npm install -g npm@\^(\d+)\.(\d+)\.(\d+)/)?.map(Number) ?? [];
    assert.ok(major > 11 || (major === 11 && (minor > 5 || (minor === 5 && patch >= 1))));
  });

  it("docs.yml 使用的 secret 名稱不變", () => {
    const names = new Set([...read(".github/workflows/docs.yml").matchAll(/secrets\.(\w+)/g)].map((match) => match[1]));
    assert.deepEqual([...names], ["CLOUDFLARE_API_TOKEN"]);
  });
});

describe("skill 檢查腳本", () => {
  it("check-usage.mjs 的每條規則在測試裡有樣本", () => {
    const ids = [...read("plugins/coss-ui/skills/coss-ui/scripts/check-usage.mjs").matchAll(/^\s+id: "([\w-]+)"/gm)].map((match) => match[1]);
    assert.ok(ids.length > 0);
    const samples = read("tests/check-usage.test.mjs");
    assert.deepEqual(ids.filter((id) => !samples.includes(`["${id}",`)), []);
  });
});
