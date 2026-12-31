import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "packages/ui/src");

let failShikiOnce = false;

const flakyShiki = {
  name: "flaky-shiki",
  enforce: "pre",
  resolveId: (id) => (id === "shiki/core" ? "\0flaky-shiki" : null),
  load: (id) =>
    id === "\0flaky-shiki"
      ? `export async function createHighlighterCore({ themes }) {
          await Promise.all(themes);
          if (globalThis.__failShikiOnce()) throw new Error("載入失敗");
          return { getLoadedLanguages: () => [], loadLanguage: async () => {} };
        }`
      : null,
};

let server;
const load = (file) => server.ssrLoadModule(path.join(SRC, file));
const component = (name) => load(`components/ui/${name}.tsx`);
const count = (html, text) => html.split(text).length - 1;

before(async () => {
  globalThis.__failShikiOnce = () => {
    const fail = failShikiOnce;
    failShikiOnce = false;
    return fail;
  };
  server = await createServer({
    root: path.join(ROOT, "packages/ui"),
    configFile: false,
    appType: "custom",
    logLevel: "error",
    cacheDir: path.join(ROOT, ".cache/vite-test"),
    plugins: [flakyShiki],
    resolve: { alias: [{ find: /^@\//, replacement: `${SRC}/` }] },
    ssr: { noExternal: ["shiki"] },
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  });
});

after(async () => {
  await server?.close();
  delete globalThis.__failShikiOnce;
});

describe("組件實際渲染", () => {
  it("Typography 可用 render 換標籤，外觀與標題層級分開", async () => {
    const { TypographyH1, TypographyList } = await component("typography");
    const title = renderToStaticMarkup(h(TypographyH1, { size: "hero", render: h("p") }, "歡迎"));
    assert.match(title, /^<p [^>]*class="[^"]*text-40/);
    assert.match(renderToStaticMarkup(h(TypographyList, { render: h("ol") })), /^<ol /);
  });

  it("Label 與 Badge 合併後保留 13px 字級與文字色", async () => {
    const { Label } = await component("label");
    const { Badge } = await component("badge");
    for (const html of [renderToStaticMarkup(h(Label, null, "負責人")), renderToStaticMarkup(h(Badge, null, "處理中"))]) {
      assert.match(html, /\btext-13\b/);
      assert.match(html, /\btext-(foreground|muted-foreground)\b/);
    }
  });

  it("Progress 沒有值時長條仍看得到", async () => {
    const { Progress } = await component("progress");
    const indicator = (value) => renderToStaticMarkup(h(Progress, { value })).match(/<div[^>]*data-slot="progress-indicator"[^>]*>/)[0];
    assert.match(indicator(null), / data-indeterminate=""/);
    assert.match(indicator(null), /data-indeterminate:w-2\/5/);
    assert.match(indicator(40), /width:40%/);
  });

  it("側欄子選單目前頁面有 aria-current", async () => {
    const { SidebarMenuSubButton } = await component("sidebar");
    assert.match(renderToStaticMarkup(h(SidebarMenuSubButton, { isActive: true, href: "/a" }, "甲")), /aria-current="page"/);
    assert.doesNotMatch(renderToStaticMarkup(h(SidebarMenuSubButton, { href: "/a" }, "甲")), /aria-current/);
  });

  it("Chart 的 id 含符號時，顏色選擇器仍有效", async () => {
    const { ChartStyle } = await component("chart");
    const html = renderToStaticMarkup(h(ChartStyle, { id: 'chart-a.b"c', config: { open: { color: "red" } } }));
    assert.ok(html.includes('[data-chart="chart-a.b\\"c"] {'), html);
  });

  it("Slider 的滑塊數等於值的個數", async () => {
    const { Slider } = await component("slider");
    const thumbs = (props) => count(renderToStaticMarkup(h(Slider, props)), 'data-slot="slider-thumb"');
    assert.equal(thumbs({ value: 40 }), 1);
    assert.equal(thumbs({ defaultValue: 40 }), 1);
    assert.equal(thumbs({}), 1);
    assert.equal(thumbs({ defaultValue: [20, 80] }), 2);
  });

  it("Slider 的 aria-label 傳到每個滑塊", async () => {
    const { Slider } = await component("slider");
    const names = (props) =>
      (renderToStaticMarkup(h(Slider, { "aria-label": "門檻", ...props })).match(/<input[^>]*>/g) ?? []).map(
        (input) => input.match(/aria-label="([^"]*)"/)?.[1],
      );
    assert.deepEqual(names({ defaultValue: [40] }), ["門檻"]);
    assert.deepEqual(names({ defaultValue: [20, 80] }), ["門檻（1／2）", "門檻（2／2）"]);
  });

  it("Tabs 直向時方向傳到 Base UI", async () => {
    const { Tabs, TabsList, TabsTrigger } = await component("tabs");
    const html = renderToStaticMarkup(
      h(Tabs, { orientation: "vertical", defaultValue: "a" }, h(TabsList, null, h(TabsTrigger, { value: "a" }, "基本"))),
    );
    assert.match(html, /role="tablist"[^>]*aria-orientation="vertical"|aria-orientation="vertical"[^>]*role="tablist"/);
  });

  it("ToggleGroup 自訂 style 時保留間距變數", async () => {
    const { ToggleGroup } = await component("toggle-group");
    const html = renderToStaticMarkup(h(ToggleGroup, { spacing: 3, style: { width: 200 } }));
    assert.match(html, /style="--gap:3;width:200px"/);
  });

  it("FieldError 沒有訊息時不輸出空的 alert，只有一則時不用清單", async () => {
    const { FieldError } = await component("field");
    const render = (errors) => renderToStaticMarkup(h(FieldError, { errors }));
    assert.equal(render([]), "");
    assert.equal(render([undefined, { message: "" }]), "");
    assert.doesNotMatch(render([undefined, { message: "必填" }, { message: "必填" }]), /<li/);
    assert.equal(count(render([{ message: "必填" }, undefined, { message: "太短" }]), "<li"), 2);
  });

  it("CommandDialog 關閉時不留下標題", async () => {
    const { CommandDialog } = await component("command");
    assert.equal(renderToStaticMarkup(h(CommandDialog, { open: false }, "內容")), "");
  });

  it("Calendar 的週數是列標題，不把物件寫進 DOM", async () => {
    const { Calendar } = await component("calendar");
    const html = renderToStaticMarkup(h(Calendar, { showWeekNumber: true, month: new Date(2026, 11, 1) }));
    assert.doesNotMatch(html, /\[object Object\]/);
    assert.match(html, /<th[^>]*scope="row"/);
  });

  it("Combobox 只有圖示的按鈕都有名稱", async () => {
    const { Combobox, ComboboxInput } = await component("combobox");
    const html = renderToStaticMarkup(
      h(Combobox, { items: ["甲"], defaultValue: "甲" }, h(ComboboxInput, { showClear: true })),
    );
    const buttons = html.match(/<button[^>]*>/g) ?? [];
    assert.equal(buttons.length, 2);
    for (const button of buttons) assert.match(button, /aria-label="[^"]+"/);
  });
});

describe("程式碼上色", () => {
  it("語言名稱撞到物件內建屬性時視為不支援", async () => {
    const { loadHighlighter } = await load("lib/highlighter.tsx");
    assert.equal(await loadHighlighter("constructor"), null);
    assert.equal(await loadHighlighter("toString"), null);
  });

  it("第一次載入失敗後可以重試", async () => {
    const { loadHighlighter } = await load("lib/highlighter.tsx");
    failShikiOnce = true;
    await assert.rejects(loadHighlighter("ansi"), /載入失敗/);
    assert.ok(await loadHighlighter("ansi"));
  });
});
