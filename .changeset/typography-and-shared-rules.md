---
"@coss-app/ui": minor
---

- 新增 `typography` 組件（長文排版）與 `text-25`、`text-40` 字級 token。
- 修正 `cn` 把 `text-13` 當成文字色：Label、Badge、選單分組標題、Message、側欄分組標題等回到規範的 13px，小號側欄項目保留文字色。專案自己的 `cn` 請改用 `@coss-app/ui/lib/utils`。
- 對比：Button `destructive` 的 hover 改用深珊瑚底；Avatar 徽章改用主色藍底。
- 陰影改用 `shadow-menu`／`shadow-tab`；移除快捷鍵文字的字距。
- `lint.json` 的禁粗體規則擴及 `Typography*`。
