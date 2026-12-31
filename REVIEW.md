# Review 指引

## 不要回報

- CI 已強制的項目：lint（含 `coss/no-comments`、`lint.json`、`transition-all` 規則）、型別錯誤（packages/ui、文件站、`patterns.md` 的 tsx 區塊）、測試失敗、`manifest --check`、`check:deps`、`check:shadcn-css`、html／yml 註釋、`tests/project-rules.test.mjs`（色碼與 `DESIGN.md`、組件數、`exports` 路徑、`release.yml` 權限與 npm 版本、`docs.yml` secrets、`check-usage` 樣本）、`tests/lint-policy.test.mjs`（`lint.json` 與 `SKILL.md` 硬規則 6、7）。
- 產生檔與上游複本：`references/components.md`、`references/tokens.md`、`package-lock.json`、`packages/ui/CHANGELOG.md`、`packages/ui/src/styles/shadcn-tailwind.css`、`storybook-static/`。

## 嚴重度

- Important 只用在會破壞消費端的問題：公開 API（組件 export、props、`exports` 路徑、token 名稱）不相容卻沒有對應的 changeset 與 semver，或發佈流程（`release.yml`、trusted publishing）會失敗、secrets 外洩。
- 每次 review 最多回報 5 個 Nit。

## 優先檢查

lint 與測試沒有涵蓋，或只涵蓋一部分：

- 發佈檔（`globals.css`、組件、`lint.json`、LICENSE）有變動要附 changeset，且 patch／minor／major 與實際相容性相符；不相容變更（刪組件、改 export 或 token 名稱）在 0.x 是 minor，1.0 之後是 major，且要寫明遷移方式。
- UX 規則有三處內容要一起改（測試只比對章節標題）：skill 的 `ux-rules.md`、文件站 `10-ux-rules.mdx`、`DESIGN.md` 的摘要連結；`design-rules.md`、`decision-guide.md` 只放連結，不重述規則。
- `check-usage.mjs` 的 `RULES`／`FILE_RULES` 與 `SKILL.md` 硬規則同步。
- `scripts/*.mjs`、`.claude/hooks/*.mjs`、`eslint-rules/` 不做型別檢查，只靠 `tests/` 與 lint：hook 的錯誤處理（壞 symlink、缺 `node_modules`）與 `exit 2` 才會阻擋，其他非零結束碼不阻擋。
