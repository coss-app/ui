import { describe, it } from "node:test";
import assert from "node:assert/strict";
import css from "@eslint/css";
import { ESLint, RuleTester } from "eslint";
import { tailwind4 } from "tailwind-csstree";
import coss from "../eslint-rules/index.mjs";

RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester({
  languageOptions: { ecmaVersion: "latest", sourceType: "module", parserOptions: { ecmaFeatures: { jsx: true } } },
});

tester.run("coss/no-comments", coss.rules["no-comments"], {
  valid: ["const a = 1;", "const s = '// not a comment';", "const t = `/* nor this */`;"],
  invalid: [
    { code: "// line\nconst a = 1;", errors: 1 },
    { code: "const a = 1; /* block */", errors: 1 },
    { code: "/** doc */\nexport const a = 1;", errors: 1 },
    { code: "const a = <div>{/* jsx */}</div>;", errors: 1 },
    { code: "// a\n// b\nconst a = 1;", errors: 2 },
  ],
});

tester.run("coss/menu-label-in-group", coss.rules["menu-label-in-group"], {
  valid: [
    "<DropdownMenuGroup><DropdownMenuLabel>x</DropdownMenuLabel></DropdownMenuGroup>",
    "<DropdownMenuRadioGroup><DropdownMenuLabel>x</DropdownMenuLabel></DropdownMenuRadioGroup>",
    "<ContextMenuGroup><div><ContextMenuLabel>x</ContextMenuLabel></div></ContextMenuGroup>",
    "<MenubarGroup><MenubarLabel>x</MenubarLabel></MenubarGroup>",
    "<Label>x</Label>",
  ],
  invalid: [
    { code: "<DropdownMenuContent><DropdownMenuLabel>x</DropdownMenuLabel></DropdownMenuContent>", errors: 1 },
    { code: "<ContextMenuLabel>x</ContextMenuLabel>", errors: 1 },
    { code: "<MenubarContent><MenubarLabel>x</MenubarLabel></MenubarContent>", errors: 1 },
  ],
});

tester.run("coss/selected-uses-primary", coss.rules["selected-uses-primary"], {
  valid: [
    '<div className="data-checked:border-primary data-checked:bg-primary" />',
    '<div className="has-data-checked:bg-primary-muted aria-pressed:text-primary-muted-foreground" />',
    '<a className="text-info hover:underline" />',
    '<div className="bg-info-muted text-info-foreground" />',
    '<div className="hover:bg-primary-muted aria-expanded:bg-primary-muted" />',
    '<div className="bg-success-muted text-success-foreground" />',
    "<div className={`data-checked:bg-primary`} />",
  ],
  invalid: [
    { code: '<div className="data-checked:bg-info" />', errors: 1 },
    { code: '<div className="aria-invalid:data-checked:border-info" />', errors: 1 },
    { code: '<div className="has-data-checked:bg-info-muted has-data-checked:border-info/40" />', errors: 2 },
    { code: '<div className="aria-pressed:text-info" />', errors: 1 },
    { code: '<div className="data-[state=selected]:bg-info-muted" />', errors: 1 },
    { code: '<div className="data-[range-start=true]:bg-info" />', errors: 1 },
    { code: '<div className="group-data-checked/choice:border-info" />', errors: 1 },
    { code: '<div className="hover:bg-success-muted" />', errors: 1 },
    { code: '<div className="aria-expanded:bg-success-muted" />', errors: 1 },
    { code: "<div className={`data-checked:bg-info`} />", errors: 1 },
  ],
});

tester.run("coss/overlay-close-path", coss.rules["overlay-close-path"], {
  valid: [
    "<AlertDialogContent><AlertDialogFooter><AlertDialogCancel>取消</AlertDialogCancel></AlertDialogFooter></AlertDialogContent>",
    "<DrawerContent><DrawerFooter><DrawerClose>取消</DrawerClose></DrawerFooter></DrawerContent>",
    "<DialogContent><DialogTitle>x</DialogTitle></DialogContent>",
    "<DialogContent showCloseButton={false}><DialogFooter showCloseButton /></DialogContent>",
    "<DialogContent showCloseButton={false}><DialogClose>取消</DialogClose></DialogContent>",
    "<SheetContent showCloseButton={false}><SheetClose>關閉</SheetClose></SheetContent>",
    "<DialogContent showCloseButton={false}><TicketForm variant=\"dialog\" /></DialogContent>",
    "<DrawerContent>{children}</DrawerContent>",
    "<DrawerContent>{items.map((i) => <DrawerClose key={i}>取消</DrawerClose>)}</DrawerContent>",
    "<DrawerContent>{open && <DrawerFooter><DrawerClose>關閉</DrawerClose></DrawerFooter>}</DrawerContent>",
    'import { Shared } from "./shared";\n<DrawerContent><Shared /></DrawerContent>',
  ],
  invalid: [
    { code: 'import { AlertDialogTitle } from "@coss-app/ui/components/alert-dialog";\n<AlertDialogContent><AlertDialogTitle>x</AlertDialogTitle></AlertDialogContent>', errors: 1 },
    { code: 'import { DrawerTitle } from "@coss-app/ui/components/drawer";\n<DrawerContent><DrawerTitle>x</DrawerTitle></DrawerContent>', errors: 1 },
    { code: 'import { DialogTitle } from "@coss-app/ui/components/dialog";\n<DialogContent showCloseButton={false}><DialogTitle>x</DialogTitle></DialogContent>', errors: 1 },
    { code: 'import { SheetTitle } from "@coss-app/ui/components/sheet";\n<SheetContent showCloseButton={false}><SheetTitle>x</SheetTitle></SheetContent>', errors: 1 },
    { code: "<DrawerContent>{items.map((i) => <div key={i}>{i}</div>)}</DrawerContent>", errors: 1 },
    { code: 'import { PlusIcon } from "lucide-react";\n<DrawerContent><PlusIcon /></DrawerContent>', errors: 1 },
    { code: 'import { ToggleGroup } from "@coss-app/ui/components/toggle-group";\n<DrawerContent><ToggleGroup /></DrawerContent>', errors: 1 },
  ],
});

describe("coss/no-comments（CSS）", () => {
  const eslint = new ESLint({
    overrideConfigFile: true,
    overrideConfig: [
      {
        files: ["**/*.css"],
        plugins: { css, coss },
        language: "css/css",
        languageOptions: { customSyntax: tailwind4, tolerant: true },
        rules: { "coss/no-comments": "error" },
      },
    ],
  });

  it("擋下 CSS 註釋", async () => {
    const [result] = await eslint.lintText("/* c */\n:root { --a: #fff; }\n", { filePath: "x.css" });
    assert.equal(result.messages.length, 1);
  });

  it("放行含 Tailwind v4 語法、無註釋的 CSS", async () => {
    const source = '@source "../components";\n@custom-variant dark (&:is(.dark *));\n@theme inline { --color-a: var(--a); }\n';
    const [result] = await eslint.lintText(source, { filePath: "x.css" });
    assert.equal(result.messages.length, 0);
  });
});

describe("transition-all（專案設定）", () => {
  const eslint = new ESLint({ cwd: new URL("..", import.meta.url).pathname });
  const file = new URL("../packages/ui/src/components/ui/x.tsx", import.meta.url).pathname;
  const lint = async (source) => (await eslint.lintText(source, { filePath: file }))[0].messages;

  it("擋下 transition-all 與 transition-[all]，含模板字串", async () => {
    assert.equal((await lint('export const a = "flex transition-all";\n')).length, 1);
    assert.equal((await lint('export const a = "flex transition-[all]";\n')).length, 1);
    assert.equal((await lint("export const a = `flex transition-all`;\n")).length, 1);
    assert.equal((await lint('export const a = "transition-[all_150ms]";\n')).length, 1);
    assert.equal((await lint('export const a = "transition-[all,color]";\n')).length, 1);
  });

  it("放行列出屬性的 transition", async () => {
    assert.equal((await lint('export const a = "transition-[background-color,box-shadow] transition-colors";\n')).length, 0);
  });
});

describe("components 屬性內不定義組件（專案設定）", () => {
  const eslint = new ESLint({ cwd: new URL("..", import.meta.url).pathname });
  const lint = async (source, file) => (await eslint.lintText(source, { filePath: new URL(file, import.meta.url).pathname }))[0].messages;
  const files = ["../packages/ui/src/components/ui/x.tsx", "../apps/storybook/stories/x.stories.tsx"];

  it("擋下寫在 render 內的組件，放行模組層級的物件", async () => {
    for (const file of files) {
      assert.equal((await lint("export const a = <P components={{ Root: () => null }} />;\n", file)).length, 1, file);
      assert.equal((await lint("export const a = <P components={{ ...parts, ...components }} />;\n", file)).length, 0, file);
    }
  });
});

describe("組件原始碼的執行環境（專案設定）", () => {
  const eslint = new ESLint({ cwd: new URL("..", import.meta.url).pathname });
  const filePath = new URL("../packages/ui/src/components/ui/x.tsx", import.meta.url).pathname;
  const lint = async (source) => (await eslint.lintText(source, { filePath }))[0].messages;

  it("依 target 判斷的 onClick 要先排除浮層冒泡上來的點擊", async () => {
    const handler = (guard) => `export const a = <div onClick={(e) => { if (${guard}e.target.closest("button")) return; focus(); }} />;\n`;
    assert.equal((await lint(handler(""))).length, 1);
    assert.equal((await lint(handler("!e.currentTarget.contains(e.target) || "))).length, 0);
  });

  it("會位移或改尺寸的元素要有 data-slot", async () => {
    const element = (slot, classes) => `export const a = <div ${slot} className={cn("${classes}", b)} />;\n`;
    for (const classes of ["transition-transform", "transition duration-200", "transition-[opacity,width]"]) {
      assert.equal((await lint(element("", classes))).length, 1, classes);
      assert.equal((await lint(element('data-slot="x"', classes))).length, 0, classes);
    }
    assert.equal((await lint(element("", "transition-colors transition-[background-color,border-color]"))).length, 0);
  });

  it("擋下 React 18 沒有的 API", async () => {
    assert.equal((await lint("export const a = () => React.useEffectEvent(() => {});\n")).length, 1);
    assert.equal((await lint("export const a = () => React.useEffect(() => {});\n")).length, 0);
  });
});

describe("組件不從整包入口 import（專案設定）", () => {
  const eslint = new ESLint({ cwd: new URL("..", import.meta.url).pathname });
  const filePath = new URL("../packages/ui/src/components/ui/x.tsx", import.meta.url).pathname;
  const count = async (source) => (await eslint.lintText(`import { a } from "${source}";\nexport const b = a;\n`, { filePath }))[0].messages.length;

  it("擋下整包入口，放行子路徑", async () => {
    for (const source of ["@base-ui/react", "react-day-picker/locale"]) assert.equal(await count(source), 1, source);
    for (const source of ["@base-ui/react/combobox", "react-day-picker/locale/zh-TW", "react-day-picker"]) assert.equal(await count(source), 0, source);
  });
});

describe("font-medium（專案設定）", () => {
  const eslint = new ESLint({ cwd: new URL("..", import.meta.url).pathname });
  const lint = async (name) =>
    (await eslint.lintText('export const a = "text-sm font-medium";\n', { filePath: new URL(`../packages/ui/src/components/ui/${name}`, import.meta.url).pathname }))[0].messages;

  it("一般組件擋下，日期格放行", async () => {
    assert.equal((await lint("x.tsx")).length, 1);
    assert.equal((await lint("calendar.tsx")).length, 0);
  });
});

describe("組件原始碼的樣式規則（專案設定）", () => {
  const eslint = new ESLint({ cwd: new URL("..", import.meta.url).pathname });
  const count = async (classes, name) => {
    const filePath = new URL(`../packages/ui/src/components/ui/${name}`, import.meta.url).pathname;
    const [result] = await eslint.lintText(`export const a = "${classes}";\n`, { filePath });
    return result.messages.length;
  };

  const cases = [
    ["預設陰影", ["shadow", "shadow-sm", "shadow-lg", "dark:shadow-xl", "group-data-[viewport=false]/menu:shadow"], ["shadow-menu shadow-tab shadow-float shadow-none", "shadow-[0_0_0_1px_var(--border)] drop-shadow-lg"]],
    ["字距", ["tracking-widest", "sm:tracking-tight", "tracking-[6px]"], ["text-sm", "tracking-number"]],
    ["純白 class", ["text-white", "hover:bg-white"], ["text-primary-foreground bg-primary-foreground"]],
    ["Radix 狀態選擇器", ["data-[state=open]:flex", "data-[state=hidden]:fade-out"], ["data-[state=selected]:bg-muted data-open:flex", "group-data-[state=done]/x:flex"]],
    ["25px、40px 任意字級", ["text-[25px]", "text-[40px]", "text-[2.5rem]"], ["text-25 text-40"]],
  ];

  for (const [name, bad, good] of cases) {
    it(`擋下${name}`, async () => {
      for (const file of ["x.tsx", "calendar.tsx"]) {
        for (const classes of bad) assert.equal(await count(classes, file), 1, `${file} ${classes}`);
        for (const classes of good) assert.equal(await count(classes, file), 0, `${file} ${classes}`);
      }
    });
  }
});
