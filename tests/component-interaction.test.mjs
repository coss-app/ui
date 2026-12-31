import { after, afterEach, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";
import { createServer } from "vite";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "packages/ui/src");

const dom = new JSDOM("<!doctype html><body></body>", { pretendToBeVisual: true, url: "http://localhost" });
const { window } = dom;
const { document } = window;

class Observer {
  observe() {}
  unobserve() {}
  disconnect() {}
}

window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
window.ResizeObserver ??= Observer;
window.IntersectionObserver ??= Observer;
window.Element.prototype.getAnimations ??= () => [];
window.Element.prototype.scrollIntoView ??= () => {};
for (const name of Object.getOwnPropertyNames(window)) {
  if (!(name in globalThis)) globalThis[name] = window[name];
}
for (const name of ["Event", "CustomEvent", "MouseEvent", "navigator"]) {
  Object.defineProperty(globalThis, name, { value: window[name], configurable: true, writable: true });
}
globalThis.window = window;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const { act, createElement: h } = await import("react");
const { createRoot } = await import("react-dom/client");

let server;
let root;

const component = (name) => server.ssrLoadModule(path.join(SRC, `components/ui/${name}.tsx`));
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 30)));

async function render(element) {
  if (!root) root = createRoot(document.body.appendChild(document.createElement("div")));
  await act(async () => root.render(element));
}

async function click(target) {
  await act(async () => target.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true })));
  await settle();
}

const button = (name) => document.querySelector(`button[aria-label="${name}"]`);
const text = (slot) => document.querySelector(`[data-slot="${slot}"]`)?.textContent ?? "";

before(async () => {
  server = await createServer({
    root: path.join(ROOT, "packages/ui"),
    configFile: false,
    appType: "custom",
    logLevel: "error",
    cacheDir: path.join(ROOT, ".cache/vite-test-dom"),
    resolve: { alias: [{ find: /^@\//, replacement: `${SRC}/` }] },
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  });
});

afterEach(async () => {
  await act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
});

after(async () => {
  await server?.close();
  window.close();
});

describe("DatePicker", () => {
  it("點月曆的年份選單時，焦點不會跳到輸入框", async () => {
    const { DatePicker } = await component("date-picker");
    await render(h(DatePicker, { defaultValue: "2026-12-28" }));
    await click(button("開啟月曆"));
    const select = document.querySelector('[data-slot="popover-content"] select');
    assert.ok(select);
    select.focus();
    await click(select);
    assert.ok(document.activeElement === select, "焦點位置不對");
  });

  it("點附加區的圖示仍會聚焦輸入框", async () => {
    const { InputGroup, InputGroupAddon, InputGroupInput } = await component("input-group");
    await render(h(InputGroup, null, h(InputGroupInput), h(InputGroupAddon, null, h("span", { id: "unit" }, "元"))));
    await click(document.querySelector("#unit"));
    assert.ok(document.activeElement === document.querySelector("input"), "焦點位置不對");
  });

  it("受控的值變回 undefined 時清空", async () => {
    const { DatePicker } = await component("date-picker");
    let value;
    const element = () => h(DatePicker, { name: "due", value, onValueChange: (next) => (value = next) });
    await render(element());
    await click(button("開啟月曆"));
    await click([...document.querySelectorAll("button")].find((item) => item.textContent === "今天"));
    assert.ok(value);
    await render(element());
    assert.equal(document.querySelector("input[name=due]").value, value);
    value = undefined;
    await render(element());
    assert.equal(document.querySelector("input[name=due]").value, "");
  });

  for (const limits of [{ min: "2090-05-01" }, { max: "1900-05-01" }, { max: "1900-05-01", calendar: "roc" }]) {
    it(`只給 ${JSON.stringify(limits)} 時月曆仍有日期`, async () => {
      const { DatePicker } = await component("date-picker");
      await render(h(DatePicker, limits));
      await click(button("開啟月曆"));
      assert.ok(document.querySelector("button[data-day]:not(:disabled)"));
    });
  }
});

describe("Sidebar", () => {
  it("Ctrl+B 切換側欄，但不搶富文字編輯器與已處理的按鍵", async () => {
    const { SidebarProvider } = await component("sidebar");
    const calls = [];
    await render(
      h(SidebarProvider, { onOpenChange: (open) => calls.push(open) }, h("input"), h("div", { contentEditable: true, suppressContentEditableWarning: true }, h("p", null, "內文"))),
    );
    const press = (target) =>
      act(async () => target.dispatchEvent(new window.KeyboardEvent("keydown", { key: "b", ctrlKey: true, bubbles: true, cancelable: true })));
    await press(document.querySelector("p"));
    const input = document.querySelector("input");
    input.addEventListener("keydown", (event) => event.preventDefault(), { once: true });
    await press(input);
    assert.deepEqual(calls, []);
    await press(input);
    assert.deepEqual(calls, [false]);
  });
});

describe("DataTable", () => {
  const columns = [{ accessorKey: "id", header: "編號" }];
  const items = (count, start = 1) => Array.from({ length: count }, (_, index) => ({ id: String(start + index) }));
  const base = { columns, getRowId: (row) => row.id, label: "工單", defaultPageSize: 10 };

  it("資料變少後，按一次上一頁就換頁", async () => {
    const { DataTable } = await component("data-table");
    await render(h(DataTable, { ...base, data: items(50) }));
    for (let page = 1; page < 5; page++) await click(button("下一頁"));
    assert.match(text("pagination-info"), /41–50/);
    await render(h(DataTable, { ...base, data: items(25) }));
    assert.match(text("pagination-info"), /21–25/);
    await click(button("上一頁"));
    assert.match(text("pagination-info"), /11–20/);
  });

  it("後端分頁的總筆數變少時，通知改查最後一頁；載入中或沒有資料時不通知", async () => {
    const { DataTable } = await component("data-table");
    const calls = [];
    const props = {
      ...base,
      manual: true,
      data: [],
      pagination: { pageIndex: 1, pageSize: 10 },
      onPaginationChange: (next) => calls.push(next),
    };
    await render(h(DataTable, { ...props, rowCount: 0 }));
    await render(h(DataTable, { ...props, rowCount: 10, loading: true }));
    assert.deepEqual(calls, []);
    await render(h(DataTable, { ...props, rowCount: 10 }));
    assert.deepEqual(calls, [{ pageIndex: 0, pageSize: 10 }]);
  });

  it("後端分頁沒給總筆數時可往下翻，且不顯示錯的總數", async () => {
    const { DataTable } = await component("data-table");
    const calls = [];
    const props = { ...base, manual: true, onPaginationChange: (next) => calls.push(next.pageIndex) };
    await render(h(DataTable, { ...props, data: items(10) }));
    assert.equal(text("pagination-info"), "第 1–10 筆");
    await click(button("下一頁"));
    assert.deepEqual(calls, [1]);
    await render(h(DataTable, { ...props, data: items(3, 11) }));
    assert.equal(text("pagination-info"), "第 11–13 筆");
    assert.equal(button("下一頁").disabled, true);
    await render(h(DataTable, { ...props, data: [] }));
    assert.equal(button("上一頁").disabled, false);
  });

  it("已不在資料裡的列會從選取移除並通知；載入中與後端分頁保留", async () => {
    const { DataTable } = await component("data-table");
    const calls = [];
    const props = { ...base, selectable: true, onRowSelectionChange: (next) => calls.push(next) };
    await render(h(DataTable, { ...props, data: items(3) }));
    await click(document.querySelector('[aria-label="選取本頁全部"]'));
    assert.match(text("data-table-selection"), /已選 3 筆/);
    calls.length = 0;
    await render(h(DataTable, { ...props, data: [], loading: true }));
    await render(h(DataTable, { ...props, manual: true, rowCount: 6, data: items(3, 4) }));
    assert.match(text("data-table-selection"), /已選 3 筆/);
    assert.deepEqual(calls, []);
    await render(h(DataTable, { ...props, data: items(3, 3) }));
    assert.match(text("data-table-selection"), /已選 1 筆/);
    assert.deepEqual(calls, [{ 3: true }]);
  });
});
