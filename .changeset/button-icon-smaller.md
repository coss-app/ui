---
"@coss-app/ui": minor
---

**預設外觀變動**：`Button` 內的圖示整體縮小一級，預設與 `lg` 由 20px 改 16px，`sm` 由 16px 改 14px，`xs` 由 14px 改 12px（`icon-*` 同步）。消費端若自己寫了 `size-*` 不受影響；要維持舊大小，在圖示加 `className="size-5"`。`Button` base 另外加了 `relative`，粗指標下以 `::before` 把點擊區撐到 44px（視覺不變；`ButtonGroup`、`Pagination`、`Calendar` 日期格除外）。
