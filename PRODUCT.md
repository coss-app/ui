# @coss-app/ui 產品說明

coss 公司的 React 組件庫，把公司設計規範做成可直接安裝的組件。

| 項目     | 內容                                                                                                           |
| -------- | -------------------------------------------------------------------------------------------------------------- |
| 使用者   | coss 各 React 專案的開發者，以及在這些專案寫畫面的 AI agent                                                    |
| 主要情境 | 後台與營運介面；範例以客服工單系統為主（工單、客戶、客服人員、SLA）                                            |
| 語言     | 組件內建文字與文件皆為繁體中文（台灣）                                                                         |
| 技術前提 | React 18.2 以上或 19、Tailwind CSS v4                                                                           |
| 授權     | MIT，公開發佈在 npmjs                                                                                           |

## 提供什麼

- **組件**：`@coss-app/ui/components/*`，Base UI 版 shadcn/ui 套上公司樣式，支援深色模式。
- **設計 token**：`@coss-app/ui/globals.css`，唯一來源。
- **設計規範 lint**：`@coss-app/ui/lint.json`，給消費端的 `@shadcn/lint`。
- **文件站**：[ui.coss.com.tw](https://ui.coss.com.tw)，範例、import 寫法、使用手冊。
- **AI agent skill**：`plugins/coss-ui`，組件選型、設計與 UX 規則。

## 相關文件

- 視覺規範：[DESIGN.md](./DESIGN.md)
- 安裝與維護：[README.md](./README.md)
- 安全：[SECURITY.md](./SECURITY.md)
- 版本紀錄：[CHANGELOG.md](./packages/ui/CHANGELOG.md)
