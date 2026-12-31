import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { plugin as shadcn } from "@shadcn/lint";
import tsParser from "@typescript-eslint/parser";
import { ESLint } from "eslint";
import policy from "../packages/ui/lint.json" with { type: "json" };

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const filePath = fileURLToPath(new URL("../apps/storybook/x.tsx", import.meta.url));

const eslint = new ESLint({
  cwd: ROOT,
  overrideConfigFile: true,
  overrideConfig: [
    {
      files: ["**/*.tsx"],
      languageOptions: { parser: tsParser, parserOptions: { ecmaFeatures: { jsx: true } } },
      plugins: { shadcn },
      settings: policy.settings,
      rules: policy.rules,
    },
  ],
});

const lint = async (file, name, classes) => {
  const imports = file ? `import { ${name} } from "@coss-app/ui/components/${file}";\n` : "";
  const [result] = await eslint.lintText(`${imports}export const a = <${name} className="${classes}" />;\n`, { filePath });
  return result.messages.map((message) => message.ruleId);
};

describe("發佈的 lint.json 與 SKILL.md 硬規則 6、7 一致", () => {
  const cases = [
    ["button", "Button", "mt-4 w-full", []],
    ["button", "Button", "p-4", ["shadcn/no-restyle"]],
    ["button", "Button", "bg-primary", ["shadcn/no-restyle"]],
    ["button", "Button", "rounded-lg", ["shadcn/no-restyle"]],
    ["badge", "Badge", "px-4", ["shadcn/no-restyle"]],
    ["card", "Card", "border p-4", []],
    ["card", "CardContent", "p-4", []],
    ["card", "CardTitle", "text-lg text-muted-foreground", []],
    ["empty", "Empty", "rounded-lg bg-muted p-4", []],
    [null, "div", "border-border bg-primary text-muted-foreground", []],
    [null, "div", "bg-[#ffffff]", ["shadcn/no-arbitrary-values"]],
    [null, "div", "bg-gray-500", ["shadcn/no-raw-colors"]],
  ];

  for (const [file, name, classes, expected] of cases) {
    it(`${name} 的 ${classes}：${expected.length ? "擋下" : "放行"}`, async () => {
      assert.deepEqual(await lint(file, name, classes), expected);
    });
  }
});
