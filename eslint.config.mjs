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

const restricted = (pattern, message) => [
  { selector: `Literal[value=/${pattern}/]`, message },
  { selector: `TemplateElement[value.raw=/${pattern}/]`, message },
];

const textSize = restricted(
  "\\btext-\\[(13px|0\\.8125rem|25px|1\\.5625rem|40px|2\\.5rem)\\]",
  "13／25／40px 字級用 text-13／text-25／text-40，不寫任意值。",
);

const defaultShadow = restricted(
  "(?<![\\w-])shadow(-(2xs|xs|sm|md|lg|xl|2xl))?(?![\\w-])",
  "陰影只用 shadow-menu／shadow-tab／shadow-float（DESIGN.md「陰影與層次」）。",
);

const tracking = restricted("(?<![\\w-])-?tracking-((tighter|tight|normal|wide|wider|widest)(?![\\w-])|\\[|\\()", "字距一律 0，不用 tracking-*（DESIGN.md「Typography Rules」）。");

const pureWhite = restricted(
  "(?<![\\w-])(text|bg)-white(?![\\w-])",
  "用 text-primary-foreground／bg-primary-foreground 等語意 token，不用 text-white／bg-white。",
);

const radixState = restricted(
  "(?<![\\w-])data-\\[state=(open|closed|hidden|visible|on|off|active|inactive|checked|unchecked)\\]",
  "Base UI 的狀態屬性是 data-open、data-checked…，不是 data-[state=…]。",
);

const mediumWeight = [
  { selector: "Literal[value=/\\bfont-medium\\b/]", message: "font-medium 只給日期格、圖表數值與 Kbd；其他用 400 或 600（DESIGN.md「Typography Rules」）。" },
  { selector: "TemplateElement[value.raw=/\\bfont-medium\\b/]", message: "font-medium 只給日期格、圖表數值與 Kbd；其他用 400 或 600（DESIGN.md「Typography Rules」）。" },
];

const portalClick = {
  selector:
    "JSXAttribute[name.name='onClick']:has(CallExpression[callee.property.name='closest']):not(:has(CallExpression[callee.object.property.name='currentTarget'][callee.property.name='contains']))",
  message: "Popover、Drawer 內的點擊會經 React 冒泡到外層；依 target 判斷前先用 currentTarget.contains(target) 排除。",
};

const react19Only = {
  selector:
    "MemberExpression[object.name='React'][property.name=/^(use|useEffectEvent|useActionState|useOptimistic|Activity)$/]",
  message: "套件支援 React 18.2 以上，不用 React 19 才有的 API。",
};

const movingWithoutSlot = {
  selector:
    "JSXOpeningElement:not([name.name=/Icon$/]):not(:has(> JSXAttribute[name.name='data-slot'])):has(Literal[value=/(?<![\\w-])transition(?![\\w-])|(?<![\\w-])transition-(transform|\\[[^\\]]*(transform|translate|scale|rotate|width|height|top|left|right|bottom|padding|margin))/])",
  message: "會位移或改尺寸的元素要有 data-slot，globals.css 的減少動態規則才管得到。",
};

const uiSyntax = [
  movingWithoutSlot,
  asChild,
  nestedComponents,
  portalClick,
  react19Only,
  ...fontWeight,
  ...transitionAll,
  ...textSize,
  ...defaultShadow,
  ...tracking,
  ...pureWhite,
  ...radixState,
];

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
          paths: [
            { name: "cn", message: "改用 @/lib/utils 的 cn。" },
            { name: "@base-ui/react", message: "整包入口會載入全部組件；改用子路徑 @base-ui/react/<組件>。" },
            { name: "react-day-picker/locale", message: "整包入口會載入全部語系；改用 react-day-picker/locale/<語系>。" },
          ],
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
