# Performance baseline

Updated: 2026-11-30 11:30
Source report: reports/2026-11-30-1055.md

## Measurement method

靜態程式碼掃描（grep `transition-all`、`will-change`、`animate-*`）；組件庫無頁面，未量測執行期影格。Storybook dev server，reduced-motion 模擬。

## Metrics

| Page / component | Metric                                             | Value | Notes                                              |
| ---------------- | -------------------------------------------------- | ----- | -------------------------------------------------- |
| packages/ui      | Dropped frames during animation                    | 未驗證 | 無執行期量測                                       |
| packages/ui      | Longest frame (ms)                                 | 未驗證 | 無執行期量測                                       |
| packages/ui      | Animations triggering layout                       | 0     | from code；sidebar rail 改為 left/right 過渡後仍屬 absolute 定位，rail 僅 hover 顯示 |
| packages/ui      | `transition-all` 使用數                            | 0     | from code；本輪由 6 降為 0，並以 lint 擋回          |
| packages/ui      | `will-change` 使用數                               | 0     | from code                                          |
