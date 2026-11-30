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
    { code: '<div className="data-[state=selected]:bg-info-subtle" />', errors: 1 },
    { code: '<div className="data-[range-start=true]:bg-info" />', errors: 1 },
    { code: '<div className="group-data-checked/choice:border-info" />', errors: 1 },
    { code: '<div className="hover:bg-success-muted" />', errors: 1 },
    { code: '<div className="aria-expanded:bg-success-muted" />', errors: 1 },
    { code: "<div className={`data-checked:bg-info`} />", errors: 1 },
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
