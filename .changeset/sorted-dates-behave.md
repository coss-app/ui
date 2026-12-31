---
"@coss-app/ui": patch
---

修正 `DataTable` 排序遇到無效日期時順序錯亂（改當空值處理）。

修正 `SidebarProvider` 的 Ctrl／⌘＋B 會搶走富文字編輯器的粗體；`SidebarMenuSubButton` 的目前頁面補上 `aria-current="page"`；`SidebarRail` 在表單內不再送出表單。

修正 `Progress` 的 `value={null}` 只顯示空軌道，現在會有由左往右移動的長條；減少動態時改為淡入淡出。

修正 `ChartContainer` 的 `id` 含句點等符號時顏色失效。
