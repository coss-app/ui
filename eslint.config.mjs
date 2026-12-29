import css from "@eslint/css";
import { plugin as shadcn } from "@shadcn/lint";
import tsParser from "@typescript-eslint/parser";
import { defineConfig } from "eslint/config";
import { tailwind4 } from "tailwind-csstree";
import coss from "./eslint-rules/index.mjs";
import policy from "./packages/ui/lint.json" with { type: "json" };

const FONT_WEIGHT = "/\\bfont-(bold|extrabold|black)\\b/";

const asChild = {
  selector: "JSXAttribute[name.name='asChild']",
  message: "Base UI 用 render prop 組合，不用 asChild。",
};

const nestedComponents = {
  selector: "JSXAttribute[name.name='components'] :matches(ArrowFunctionExpression, FunctionExpression)",
  message: "components 的組件在模組層級定義；寫在 render 內每次都是新型別，會整個卸載重建並遺失焦點。",
};

const fontWeight = [
  { selector: `Literal[value=${FONT_WEIGHT}]`, message: "字重只用 400／500／600，不用 font-bold／extrabold／black。" },
  { selector: `TemplateElement[value.raw=${FONT_WEIGHT}]`, message: "字重只用 400／500／600，不用 font-bold／extrabold／black。" },
];

const transitionAll = [
  { selector: "Literal[value=/\\btransition-(all(?![\\w-])|\\[all[,_\\]])/]", message: "不用 transition-all，列出實際變化的屬性（transition-[background-color,box-shadow]）。" },
  { selector: "TemplateElement[value.raw=/\\btransition-(all(?![\\w-])|\\[all[,_\\]])/]", message: "不用 transition-all，列出實際變化的屬性（transition-[background-color,box-shadow]）。" },
];

const textSize13 = [
  { selector: "Literal[value=/\\btext-\\[(13px|0\\.8125rem)\\]/]", message: "13px 字級用 text-13，不寫 text-[13px]／text-[0.8125rem]。" },
  { selector: "TemplateElement[value.raw=/\\btext-\\[(13px|0\\.8125rem)\\]/]", message: "13px 字級用 text-13，不寫 text-[13px]／text-[0.8125rem]。" },
];

const mediumWeight = [
  { selector: "Literal[value=/\\bfont-medium\\b/]", message: "font-medium 只給日期格、圖表數值與 Kbd；其他用 400 或 600（DESIGN.md「Typography Rules」）。" },
  { selector: "TemplateElement[value.raw=/\\bfont-medium\\b/]", message: "font-medium 只給日期格、圖表數值與 Kbd；其他用 400 或 600（DESIGN.md「Typography Rules」）。" },
];

const uiSyntax = [asChild, nestedComponents, ...fontWeight, ...transitionAll, ...textSize13];

export default defineConfig([
  { ignores: ["**/storybook-static/**", "**/dist/**", "**/node_modules/**", "**/.cache/**"] },
  {
    linterOptions: { noInlineConfig: true },
    plugins: { shadcn, coss },
  },
  {
    files: ["**/*.{ts,tsx,mts}"],
    languageOptions: {
      parser: tsParser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  {
    files: ["**/*.{ts,tsx,mts,mjs}"],
    rules: { "coss/no-comments": "error" },
  },
  {
    files: ["**/*.css"],
    plugins: { css },
    language: "css/css",
    languageOptions: { customSyntax: tailwind4, tolerant: true },
    rules: { "coss/no-comments": "error" },
  },
  {
    files: ["apps/storybook/stories/**/*.{ts,tsx}"],
    settings: policy.settings,
    rules: policy.rules,
  },
  ...policy.overrides,
  {
    files: ["apps/storybook/stories/foundations/*.stories.tsx"],
    rules: { "shadcn/no-arbitrary-values": "off", "shadcn/no-inline-styles": "off" },
  },
  {
    files: ["apps/storybook/stories/navigation-menu.stories.tsx"],
    rules: { "shadcn/require-static-classes": "off" },
  },
  {
    files: ["apps/storybook/stories/**/*.tsx"],
    rules: { "coss/menu-label-in-group": "error", "coss/overlay-close-path": "error" },
  },
  {
    files: ["packages/ui/src/components/**/*.tsx"],
    rules: { "coss/selected-uses-primary": "error" },
  },
  {
    files: ["packages/ui/src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": ["error", ...uiSyntax, ...mediumWeight],
      "no-restricted-imports": [
        "error",
        {
          paths: [{ name: "cn", message: "改用 @/lib/utils 的 cn。" }],
          patterns: [
            { group: ["./*", "../*"], message: "組件內部 import 一律用 @/…。" },
            { group: ["@radix-ui/*", "radix-ui"], message: "組件是 Base UI，不是 Radix。" },
          ],
        },
      ],
    },
  },
  {
    files: ["packages/ui/src/components/ui/{calendar,chart,kbd}.tsx"],
    rules: { "no-restricted-syntax": ["error", ...uiSyntax] },
  },
  {
    files: ["apps/storybook/stories/*.stories.tsx"],
    rules: {
      "no-restricted-syntax": ["error", asChild, nestedComponents],
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            { group: ["@/*", "**/packages/ui/**"], message: "story 以消費端路徑 import：@coss-app/ui/components/<name>。" },
          ],
        },
      ],
    },
  },
]);
