---
"@coss-app/ui": minor
---

新增 `DatePicker`：可直接輸入或從月曆選日期，`calendar="ad" | "roc"` 切換西元／民國顯示與輸入，值固定是西元 `yyyy-MM-dd`；支援 `min`、`max`，手機自動改用底部 Drawer。另提供 `@coss-app/ui/lib/date-text`（日期文字解析、格式化與 `getDateError` 檢查）。錯誤訊息由表單顯示，元件只標示錯誤狀態。
