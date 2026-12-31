---
paths:
  - "packages/ui/src/styles/globals.css"
  - "scripts/token-notes.json"
---

# globals.css（唯一 token 來源）

- 減少動態規則依賴 Base UI 的 `data-slot`／`data-starting-style`／`data-ending-style`（sheet-content、drawer-popup、toast、navigation-menu-*、message-scroller-button）。
- 新增色彩 token：`:root`、`.dark`、`@theme inline` 三處加齊（淺深色同值者在 `scripts/token-notes.json` 標 `sameInDark`），並在該檔寫 `note`；`npm run manifest -- --check` 擋缺漏。
