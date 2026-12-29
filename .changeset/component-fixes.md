---
"@coss-app/ui": patch
---

修正組件錯誤：直向 `Tabs`、`ToggleGroup` 可用上下鍵移動；`Slider` 傳單一數值時只顯示一個滑塊；`Carousel` 內的輸入欄位可用左右鍵移動游標，卸載時清掉 `reInit` 監聽；`FieldError` 沒有訊息時不輸出空的提示；`CommandDialog` 關閉時頁面不再留下隱藏標題；`ToggleGroup` 傳 `style` 不再失去間距；點 `InputGroupAddon` 可聚焦多行輸入框；`CodeBlockCopyButton` 改為中文，且在沒有剪貼簿功能的環境不再出錯；程式碼上色載入失敗後可重試。直向 `Tabs` 的軌道改為 10px 圓角，選中項不再被裁切。可及性：`Combobox` 的展開、清除、移除鈕補上名稱；`outline` 按鈕的深色文字與 hover 文字、`DatePicker` 的「今天」、`DataTable` 的手機排序選項提高對比到 4.5:1 以上。
