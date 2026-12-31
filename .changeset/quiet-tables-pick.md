---
"@coss-app/ui": patch
---

修正 `DatePicker`：點月曆的年月選單或空白處時，焦點不再跳到輸入框（`InputGroupAddon` 不再處理浮層內的點擊）；受控的 `value` 變回 `undefined`（例如表單 `reset()`）時會清空；只給很晚的 `min` 或很早的 `max` 時，月曆不再空白。

修正 `DataTable`：資料變少後按一次上一頁就會換頁；`manual` 模式的目前頁已不存在時，以最後一頁呼叫 `onPaginationChange`；`manual` 沒給 `rowCount` 時可以往下翻，且不顯示錯誤的總筆數；前端模式下已不在 `data` 裡的列（篩掉或刪除）會移出選取，並呼叫 `onRowSelectionChange`。
