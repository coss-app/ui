# Performance baseline

Updated: 2027-01-01 06:50
Source report: reports/2026-11-30-1055.md

## Measurement method

2026-11-30：靜態程式碼掃描（grep `transition-all`、`will-change`、`animate-*`）；組件庫無頁面，未量測執行期影格。Storybook dev server，reduced-motion 模擬。

2027-01-01：Chromium 開啟 reduced-motion，操作 16 個 story（側欄、手風琴、導覽選單、輪播、Toast、Drawer 等），以 `transitionrun` 事件計算位移與尺寸轉場的種類數。

## Metrics

| Page / component | Metric                                             | Value | Notes                                              |
| ---------------- | -------------------------------------------------- | ----- | -------------------------------------------------- |
| packages/ui      | Dropped frames during animation                    | 未驗證 | 無執行期量測                                       |
| packages/ui      | Longest frame (ms)                                 | 未驗證 | 無執行期量測                                       |
| packages/ui      | Animations triggering layout                       | 0     | from code；sidebar rail 改為 left/right 過渡後仍屬 absolute 定位，rail 僅 hover 顯示 |
| 16 個 story      | 減少動態時仍觸發的位移／尺寸轉場                   | 0     | 由 26 降為 0；`globals.css` 限制轉場屬性，並以 lint 要求 `data-slot` |
| packages/ui      | `transition-all` 使用數                            | 0     | from code；本輪由 6 降為 0，並以 lint 擋回          |
| packages/ui      | `will-change` 使用數                               | 0     | from code                                          |
