# Review 指引

## 不要回報

- CI 已強制的項目：lint（含 `coss/no-comments`、`lint.json`、`transition-all` 規則）、型別錯誤（packages/ui、文件站、`patterns.md` 的 tsx 區塊）、測試失敗、`manifest --check`、`check:deps`、`check:shadcn-css`、html／yml 註釋。
- 產生檔與上游複本：`references/components.md`、`references/tokens.md`、`package-lock.json`、`packages/ui/CHANGELOG.md`、`packages/ui/src/styles/shadcn-tailwind.css`、`storybook-static/`。

## 嚴重度

- Important 只用在會破壞消費端的問題：公開 API（組件 export、props、`exports` 路徑、token 名稱）不相容卻沒有對應的 changeset 與 semver，或發佈流程（`release.yml`、trusted publishing）會失敗、secrets 外洩。
- 每次 review 最多回報 5 個 Nit。

## 優先檢查

lint 與測試沒有涵蓋，或只涵蓋一部分：

- 發佈檔（`globals.css`、組件、`lint.json`、LICENSE）有變動要附 changeset，且 patch／minor／major 與實際相容性相符；刪組件或改 export 名稱是 major。
- `packages/ui/package.json` 的 `exports` 不可無故收窄：消費端以 `@coss-app/ui/components/<name>`、`globals.css`、`lib`、`hooks`、`lint.json` 路徑引用。
- UX 規則有三處要一起改：skill 的 `ux-rules.md`、文件站 `10-ux-rules.mdx`、`DESIGN.md` 的摘要連結；`design-rules.md`、`decision-guide.md` 只放連結，不重述規則。
- `lint.json` 的 contracts 與 `SKILL.md` 硬規則 6、7 同步；`check-usage.mjs` 的 `RULES`／`FILE_RULES` 與 `SKILL.md` 硬規則同步，每條規則在 `tests/check-usage.test.mjs` 有樣本。
- 新增色彩 token 要在 `:root`、`.dark`、`@theme inline` 三處齊備；改了顏色要同步 `DESIGN.md` 的色碼表。
- `scripts/*.mjs`、`.claude/hooks/*.mjs`、`eslint-rules/` 不做型別檢查，只靠 `tests/` 與 lint：hook 的錯誤處理（壞 symlink、缺 `node_modules`）與 `exit 2` 才會阻擋，其他非零結束碼不阻擋。
- 動到 `.github/workflows/**` 時確認 `release.yml` 仍有 `id-token: write` 與 npm ≥ 11.5.1，`docs.yml` 的 secrets 名稱不變。
