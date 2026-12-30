# 設計規範（消費端版）

摘自 repo 的 `DESIGN.md` 與組件樣式慣例，只留「組合組件時要做的決定」。色碼與 token 名稱見 [tokens.md](tokens.md)；組件本身已套好這些規則。

## 色彩

- 主色藍 `primary`：主要動作按鈕、選中與勾選狀態（勾選框、單選、開關、滑桿、日期）、目前所在位置（側欄選中項、進度）。選中的淡底用 `bg-primary-muted`＋`text-primary-muted-foreground`；表格選中列用 `bg-selection`。其他保持中性。
- 資訊藍 `info`：連結、資訊提示、處理中。選中狀態一律用 `primary`，不用 `info`；成功狀態用 `success-*` 綠色。
- 單據類別用 `category-1`～`category-5` 搭配 `-muted` 淡底（`bg-category-1-muted text-category-1`）。
- 灰階全部帶靛藍調：用 `foreground`／`muted-foreground`／`placeholder`／`border`；不用 `gray-*`、`slate-*`、`black`。
- 底色與字色成對使用，不混搭：
  - `bg-primary` ↔ `text-primary-foreground`（白）
  - `bg-success-muted` ↔ `text-success-foreground`
  - `bg-info-muted` ↔ `text-info-foreground` 或 `text-info`
  - `bg-warning-muted` ↔ `text-warning`
  - `bg-destructive-muted` ↔ `text-destructive-foreground`
  - `bg-muted`／`bg-secondary` ↔ `text-foreground` 或 `text-muted-foreground`
- 對比：`placeholder` 用於 placeholder、表頭、時間戳記、次要圖示，不放主要資訊；`border-strong` 對比不足，只用於框線，不當文字色。`warning-bright`（亮橘）對比不足：不放白字、不單獨當文字色。
- 資訊不只靠顏色：每個狀態同時有文字或圖示（Badge 帶文字、Alert 帶圖示）。

## 按鈕

| 場景 | 用法 |
| --- | --- |
| 頁面層級或彈窗確認 | `<Button>`（預設，膠囊形）。一個畫面一個；彈窗內主要按鈕靠右 |
| 卡片內滿寬表單送出 | `<Button size="block">`（10px 圓角） |
| 次要動作（取消、返回） | `variant="outline"` |
| 上傳、附件等輔助動作 | `variant="secondary"` |
| 表格列上的動作 | `variant="neutral"`（小一號、7px 圓角） |
| 圖示鈕、關閉鈕 | `variant="ghost" size="icon"`，必加 `aria-label` |
| 刪除、結束等破壞性動作 | `variant="destructive"` |
| 文字連結式動作 | `variant="link"` |

- 載入中：`<Spinner data-icon="inline-start" />`＋進行式文字（「送出中…」）；顯示時機見 [ux-rules.md](ux-rules.md)「9. 載入、回饋與錯誤狀態」。
- 停用用 `disabled`，不自己改色（主要鈕換淡藍，其他半透明）。
- 圖示用 `lucide-react`，不自訂尺寸；`data-icon="inline-start"` 放文字前、`"inline-end"` 放文字後。

## 表單

- label 在輸入框上方，間距 8px（`gap-2`）；欄位之間 16–20px（`gap-4`／`gap-5`）。
- 輸入框高 40px、淡霧灰底、無預設框線；聚焦才出現框線並轉白底，錯誤時紅框。不自己加 `border`。
- 錯誤用組件機制：`aria-invalid`＋`FieldError`（14/600）／`FormMessage`（14/400），文字都是 `err-text` 深珊瑚，不自己拼 `text-red-500`。
- 說明文字用 `FieldDescription`／`FormDescription`；placeholder 只放範例值。
- 送出鈕：送出中停用，Spinner 時機見 [ux-rules.md](ux-rules.md)。
- 驗證時機、送出失敗的焦點、`autocomplete`、停用說明等行為見 [ux-rules.md](ux-rules.md)「6. 表單行為」。

## 文字

- 字體 Inter＋中文系統字，全站只用這一套，不另指定 `font-family`。
- 字重只用 400／500／600：內文 400，標題／按鈕／標籤 600；不用 `font-bold`、`font-extrabold`。
- 字距預設（0），不加 `tracking-*`（只有登入頁品牌副標用 6px 字距）。行高：單行組件 1，多行段落 1.5。

| 層級 | 大小 / 字重 | Tailwind |
| --- | --- | --- |
| 歡迎頁超大標（少用） | 40 / 600 | `text-40 font-semibold` |
| 登入頁品牌名 | 30 / 600 | `text-3xl font-semibold` |
| 大型數字、區塊大標 | 25 / 600 | `text-25 font-semibold` |
| 彈窗標題、詳情頁標題 | 20 / 600 | `text-xl font-semibold` |
| 面板標題 | 18 / 600 | `text-lg font-semibold` |
| 對話內文、空狀態說明 | 16 / 400 | `text-base` |
| 一般內文、輸入、表格內容 | 14 / 400 | `text-sm` |
| 標籤、表單 label、側欄分組標題 | 13 / 600 | `text-13 font-semibold` |
| 中繼資料、訊息時間 | 13 / 400 | `text-13 text-muted-foreground` |
| 表頭、時間戳記 | 12 / 400 | `text-xs text-placeholder` |

長文（知識庫文章、公告、rich text）用 `Typography*` 組件，不自己拼字級。

13px 一律用 `text-13`，不寫 `text-[13px]`／`text-[0.8125rem]`（任意值會被 lint 擋）。舊碼遷移：`grep -rlE 'text-\[(13px|0\.8125rem)\]' src | xargs sed -i -E 's/text-\[(13px|0\.8125rem)\]/text-13/g'`。

標題與大標用 `text-heading`（比內文深一階）。

## 圓角、間距、陰影

- 圓角階層：勾選框 5、中性按鈕 7、面板／輸入框／選單／提示列 10、彈窗與統計卡 25、膠囊給主要／次要按鈕與分頁籤。組件已內建；自己的容器用 `rounded-lg`（10px），不隨意換值。
- 間距以 4px 為單位，常用 4／8／10／16／20／30。面板內距 20（`p-5`）、彈窗內距 30、側欄左右 16。
- 陰影：一般面板不加陰影，靠 `bg-background`（底）與 `bg-card`（白色面板）的明度差分層。只有浮在內容上的東西（選單、彈窗、Toast）有陰影（組件已內建）；自己做的浮層用 `shadow-menu`／`shadow-float`。
- 不替輸入框加預設框線，不替一般面板加外框。
- `className` 範圍：有 variant 的組件（Button、Badge、Alert、Toggle…）只放版面，外觀換 variant／size；其他組件可加排版、語意文字色、`gap-*`；容器類（Card*、ScrollArea、Command、Empty…）可再加內距、邊框、圓角、底色。範圍由 `@coss-app/ui/lint.json` 的 contracts 定義。

## 版面

- App 外框：左側欄 260px＋頂列 60px（晨霧白底）＋白色內容面板，面板四周留 16px。
- 列表頁：面板標題列 → 篩選列（下拉、搜尋靠右）→ 表格 → 底部分頁。
- 三欄詳情：清單約 280px｜內容｜屬性約 260–300px，欄間用 `border` 分隔。
- 窄螢幕、觸控、手機浮層、載入回饋：見 [ux-rules.md](ux-rules.md)。

## 動態

- 自己寫的動畫曲線用 `ease-out`（套件已調成較強的曲線）。
- 減少動態偏好已由 `globals.css` 處理，不另寫。

## Do／Don't

Do
- 文字用 `foreground` 階；底色用 `background`／`card` 的明度差分層。
- 主色藍給主要動作、選中狀態與目前位置；連結與資訊提示用資訊藍；成功用綠色。
- 主要動作膠囊形；容器 10px；大型容器 20–25px。
- 每個狀態同時給顏色與文字／圖示。

Don't
- 純黑文字、無藍調的中性灰、Bold 700。
- 替一般面板加陰影、替輸入框加預設框線。
- 把星等黃、亮橘當狀態色或文字色。
- 在主色藍以外的元素做「主要」強調；一個畫面放多個主要動作鈕。
- 寫 HEX 或 Tailwind 預設色（`bg-green-500`、`text-gray-600`），一律用 token。
