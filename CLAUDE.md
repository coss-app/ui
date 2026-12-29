# @coss-app/ui

- 代碼庫是你的，永遠由你開發與維護。
- 每次犯錯，有優先寫成 lint rule；再用測試，自己驗收。
- 規則優先序：Lint（含測試）> `.claude/rules/` > `CLAUDE.md`。能強制的寫 lint，只適用特定路徑的放 rules；互相衝突時以前者為準並修正後者。

`@coss-app/ui`：coss 公司 React 組件庫，shadcn/ui **Base UI 版 base-nova**＋Tailwind v4，發佈到 npmjs（公開，MIT；repo 也是公開）。文件站 [ui.coss.com.tw](https://ui.coss.com.tw)（Storybook），視覺規範 `DESIGN.md`，產品說明 `PRODUCT.md`，安全 `SECURITY.md`。

- npm workspaces：`packages/ui` → `@coss-app/ui`（發佈套件）；`apps/storybook` → `@coss-app/docs`（private；勿命名為 `storybook`：與 npm 套件同名，`changeset version` 誤判依賴版本）。
- CI = `build` ＋ `npm run verify`。hook 自動跑：改檔後 lint 該檔、結束前（檔案有變動時）`verify`；UI 改動另用 `npm run storybook` 實看淺／深色。
- `packages/ui/src/styles/globals.css` 是唯一 token 來源（說明在 `scripts/token-notes.json`）。
- 組件是 Base UI，非 Radix：組合用 `render` prop；需 Slot 行為用 `@base-ui/react/use-render`（見 `form.tsx` 的 `FormControl`）。
- `packages/ui/lint.json` 隨套件發佈給消費端的 `@shadcn/lint`；repo 內部規則在 `eslint.config.mjs` 與 `eslint-rules/`。
- `plugins/coss-ui`：給其他 coss 專案 AI agent 用的 skill。
