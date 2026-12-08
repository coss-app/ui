---
"@coss-app/ui": minor
---

**預設外觀變動**：`TabsList` 由置中改靠左，窄版可橫向捲動，`Tabs` 根節點加 `min-w-0`；消費端若寫了 `TabsList className="w-full"`，分頁籤原本置中，現在靠左，要置中請自行加 `justify-center`（並接受溢出時左側捲不到）。

另外：`Input`、`Textarea`、`NativeSelect` 補 `pointer-coarse:text-base`，iOS 聚焦不再放大頁面；`Skeleton` 預設 `aria-hidden`。
