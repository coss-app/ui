---
"@coss-app/ui": minor
---

**預設版面與文字變動**：

- `DialogContent` 由 grid 改 flex 並加 `max-h-[calc(100dvh-2rem)]`：內容超長時標題與 footer 固定，內容區自行加 `min-h-0 overflow-y-auto` 捲動。若在 `DialogContent` 上寫了 `grid grid-cols-*`，請確認版面。
- `DialogFooter showCloseButton` 的「Close」改「關閉」；`CommandDialog` 預設標題與說明改中文（「指令面板」「搜尋要執行的指令」）；`Sidebar` 的標題與切換鈕、`Breadcrumb` 的 `aria-label`、`Carousel` 的 `aria-roledescription` 改中文。消費端的測試若用英文字串查元素，請更新。
