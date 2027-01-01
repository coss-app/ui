# @coss-app/ui

## 0.9.1

### Patch Changes

- 5cb21b9: 系統設定「減少動態」時，組件只保留淡入與顏色變化：側欄、手風琴、`TraceCollapsible`、`NavigationMenu`、`Switch`、`Carousel` 等不再滑動或逐格改變尺寸。
- 84d4b65: `Combobox` 與 `DatePicker` 只載入用到的 Base UI 組件與繁中語系，縮短開發伺服器、測試與 SSR 的載入時間並降低記憶體用量。
- 24f0e91: 修正 `DatePicker`：點月曆的年月選單或空白處時，焦點不再跳到輸入框（`InputGroupAddon` 不再處理浮層內的點擊）；受控的 `value` 變回 `undefined`（例如表單 `reset()`）時會清空；只給很晚的 `min` 或很早的 `max` 時，月曆不再空白。

  修正 `DataTable`：資料變少後按一次上一頁就會換頁；`manual` 模式的目前頁已不存在時，以最後一頁呼叫 `onPaginationChange`；`manual` 沒給 `rowCount` 時可以往下翻，且不顯示錯誤的總筆數；前端模式下已不在 `data` 裡的列（篩掉或刪除）會移出選取，並呼叫 `onRowSelectionChange`。

- 48c14f8: 修正 `DataTable` 排序遇到無效日期時順序錯亂（改當空值處理）。

  修正 `SidebarProvider` 的 Ctrl／⌘ ＋ B 會搶走富文字編輯器的粗體；`SidebarMenuSubButton` 的目前頁面補上 `aria-current="page"`；`SidebarRail` 在表單內不再送出表單。

  修正 `Progress` 的 `value={null}` 只顯示空軌道，現在會有由左往右移動的長條；減少動態時改為淡入淡出。

  修正 `ChartContainer` 的 `id` 含句點等符號時顏色失效。

## 0.9.0

### Minor Changes

- 29adf7c: - 新增 `typography` 組件（長文排版）與 `text-25`、`text-40` 字級 token。
  - 修正 `cn` 把 `text-13` 當成文字色：Label、Badge、選單分組標題、Message、側欄分組標題等回到規範的 13px，小號側欄項目保留文字色。專案自己的 `cn` 請改用 `@coss-app/ui/lib/utils`。
  - 對比：Button `destructive` 的 hover 改用深珊瑚底；Avatar 徽章改用主色藍底。
  - 陰影改用 `shadow-menu`／`shadow-tab`；移除快捷鍵文字的字距。
  - `lint.json` 的禁粗體規則擴及 `Typography*`。

## 0.8.1

### Patch Changes

- 6121fb3: `Calendar` 在父層重繪時沿用原有的 DOM，不再整個重建；週數改用列標題 `<th>`，並移除誤寫進 DOM 的 `week` 屬性。`useIsMobile` 在用戶端首次渲染就回傳正確結果，手機不再先畫一次桌面版，斷點也與 Tailwind 的 `md` 一致。
- 0061a10: 修正組件錯誤：直向 `Tabs`、`ToggleGroup` 可用上下鍵移動；`Slider` 傳單一數值時只顯示一個滑塊；`Carousel` 內的輸入欄位可用左右鍵移動游標，卸載時清掉 `reInit` 監聽；`FieldError` 沒有訊息時不輸出空的提示；`CommandDialog` 關閉時頁面不再留下隱藏標題；`ToggleGroup` 傳 `style` 不再失去間距；點 `InputGroupAddon` 可聚焦多行輸入框；`CodeBlockCopyButton` 改為中文，且在沒有剪貼簿功能的環境不再出錯；程式碼上色載入失敗後可重試。直向 `Tabs` 的軌道改為 10px 圓角，選中項不再被裁切。可及性：`Combobox` 的展開、清除、移除鈕補上名稱；`outline` 按鈕的深色文字與 hover 文字、`DatePicker` 的「今天」、`DataTable` 的手機排序選項提高對比到 4.5:1 以上。
- 9895179: **淺色外觀變動**：`placeholder` 由 `#8f9bc8` 加深為 `#5e6aa3`，在白底、頁面底與輸入框底上的對比都達 4.5:1；用到 `text-placeholder` 的表頭、選單分組標題、次要圖示、空狀態說明一併變深。`FormMessage`、`QuestionnaireError` 的錯誤文字與出錯時的 `FormLabel` 改用 `err-text`（淺色 `#c7334e`）。`Pagination` 停用的箭頭加 50% 透明，與可用狀態仍分得開。
- 9ff41e0: `Slider` 的 `aria-label` 會傳到滑塊；兩個以上的滑塊依序加註編號，螢幕閱讀器可分辨。
- 50b034a: **外觀變動**：文字對比補到 4.5:1。淺色 `info` 改為 `#0062f5`、`warning` 改為 `#b84d00`、`success-foreground` 改為 `#007e41`，狀態標籤、連結、提示的文字與圖示略為變深；圖表色不變。深色 `placeholder` 由 `#6f79a8` 提亮為 `#8b94c1`。`DropdownMenu`、`ContextMenu`、`Menubar` 的刪除項，以及 `Trace`、`Attachment`、`CodeBlock` 的錯誤文字改用 `destructive-foreground`（淺色 `#c7334e`、深色 `#ff9aac`）。`Trace` 的說明文字改用 `placeholder` 色。`Tabs` 軌道底色略為變淡，未選項目的文字達標。

## 0.8.0

### Minor Changes

- 95b6342: globals.css 更新：新增 `nav-inactive`、`err-text`、`cap-border` 三個色彩 token；`shadow-menu`、`shadow-tab`、`shadow-float` 在深色模式改為黑色陰影；`stat-4` 深色改為 `#6f79a8`；`FieldError` 文字固定用 `err-text`，不再能用 `className` 改色。移除沒有組件使用的 `info-subtle`、`star`、`viewer`、`viewer-foreground`、`banner-blue`、`banner-purple`、`banner-black`、`banner-foreground`、`shadow-picker` 與 `animate-reveal`。

## 0.7.0

### Minor Changes

- b4d8bf7: 新增 `DataTable`（以 TanStack Table 9 為底）：排序、分頁、勾選、欄位顯示設定、合計列、載入骨架與空狀態，手機自動改成卡片列表。預設在前端排序分頁，`manual` 改由後端處理。
- 5f4dba6: 新增 `DatePicker`：可直接輸入或從月曆選日期，`calendar="ad" | "roc"` 切換西元／民國顯示與輸入，值固定是西元 `yyyy-MM-dd`；支援 `min`、`max`，手機自動改用底部 Drawer。另提供 `@coss-app/ui/lib/date-text`（日期文字解析、格式化與 `getDateError` 檢查）。錯誤訊息由表單顯示，元件只標示錯誤狀態。

### Patch Changes

- 5f4dba6: 修正 `Calendar`：方向鍵可以移動日期（日期格的 ref 先前沒有接到按鈕）；每列第一天或最後一天選中時，兩側圓角一致。

## 0.6.1

### Patch Changes

- a81b2c2: SidebarMenuButton 在 isActive 時加上 aria-current="page"，輔助技術可辨識目前頁面

## 0.6.0

### Minor Changes

- 6e7e843: 新增字級 token `text-13`（0.8125rem），取代 `text-[13px]`／`text-[0.8125rem]`；組件內部已改用。消費端遷移：`grep -rlE 'text-\[(13px|0\.8125rem)\]' src | xargs sed -i -E 's/text-\[(13px|0\.8125rem)\]/text-13/g'`，之後 `shadcn/no-arbitrary-values` 可維持 `error`。

## 0.5.0

### Minor Changes

- 91753b2: **預設外觀變動**：`Button` 內的圖示整體縮小一級，預設與 `lg` 由 20px 改 16px，`sm` 由 16px 改 14px，`xs` 由 14px 改 12px（`icon-*` 同步）。消費端若自己寫了 `size-*` 不受影響；要維持舊大小，在圖示加 `className="size-5"`。`Button` base 另外加了 `relative`，粗指標下以 `::before` 把點擊區撐到 44px（視覺不變；`ButtonGroup`、`Pagination`、`Calendar` 日期格除外）。
- 91753b2: **預設版面與文字變動**：

  - `DialogContent` 由 grid 改 flex 並加 `max-h-[calc(100dvh-2rem)]`：內容超長時標題與 footer 固定，內容區自行加 `min-h-0 overflow-y-auto` 捲動。若在 `DialogContent` 上寫了 `grid grid-cols-*`，請確認版面。
  - `DialogFooter showCloseButton` 的「Close」改「關閉」；`CommandDialog` 預設標題與說明改中文（「指令面板」「搜尋要執行的指令」）；`Sidebar` 的標題與切換鈕、`Breadcrumb` 的 `aria-label`、`Carousel` 的 `aria-roledescription` 改中文。消費端的測試若用英文字串查元素，請更新。

- 91753b2: **預設外觀變動**：`TabsList` 由置中改靠左，窄版可橫向捲動，`Tabs` 根節點加 `min-w-0`；消費端若寫了 `TabsList className="w-full"`，分頁籤原本置中，現在靠左，要置中請自行加 `justify-center`（並接受溢出時左側捲不到）。

  另外：`Input`、`Textarea`、`NativeSelect` 補 `pointer-coarse:text-base`，iOS 聚焦不再放大頁面；`Skeleton` 預設 `aria-hidden`。

## 0.4.1

### Patch Changes

- 37af71c: switch、accordion、navigation-menu、toggle、sidebar rail 的 `transition-all` 改為列出實際變化的屬性；sheet 進出場曲線改為 ease-out

## 0.4.0

### Minor Changes

- **破壞性**：主色由品牌綠改為藍，選中狀態由資訊藍改為主色。

  - 主色 `primary`、`primary-hover`、`primary-disabled`、`brand`、`sidebar-primary`、`sidebar-accent` 系列改為藍；`background`、`sidebar` 底色微調為 `#f0f2fa`。消費端若寫死綠色強調，請自行確認。
  - 勾選框、單選、開關、滑桿、日期選中、分段切換、選項卡、questionnaire 選中、表格選中列、外框按鈕 hover 與選單選中項改用 `primary`／`primary-muted`。消費端若用 `bg-info`、`text-info` 自做選中樣式，請改成 `bg-primary`、`bg-primary-muted text-primary-muted-foreground`；連結與資訊提示仍用 `info`。
  - 成功色維持綠色：淺色 `success-foreground` 改為 `#008746`；成功 toast 圖示改用 `success-foreground`。要表示成功請用 `success-*`，不要用 `primary`。
  - 新增 token：`primary-muted`、`primary-muted-foreground`、`selection`、`category-1`～`category-5`（含 `-muted`）。
  - 新增 lint 規則 `coss/selected-uses-primary`（repo 內部使用）。

### Patch Changes

- 83c74cc: 移除 `globals.css`、`shadcn-tailwind.css` 與組件內的註釋，行為不變；`shadcn-tailwind.css` 的 MIT 出處聲明移至 `LICENSE` 的第三方聲明。

## 0.3.0

### Minor Changes

- bccc5d0: `globals.css`：`<html>` 預設加上 `scrollbar-gutter: stable`，預留捲軸槽。篩選、分頁、展開收合、載入完成讓頁面在「可捲動／不可捲動」之間切換時，內容不再橫向跳動（只影響 Windows、Linux 等固定捲軸的環境）。短頁右側會固定留一條捲軸寬的空白；要取消可在專案樣式加 `html { scrollbar-gutter: auto }`。

### Patch Changes

- 不再讓使用端安裝 `shadcn` CLI：`globals.css` 唯一用到的 `shadcn/tailwind.css` 改為套件內建的 `shadcn-tailwind.css`，`shadcn` 移到 devDependencies。使用端 `npm audit` 不再因 `ts-morph → minimatch`、`@shadcn/registry → deepmerge` 出現 7 筆無法自行修正的弱點。樣式與 class 不變。
- 2b8cf01: Toast：手機版（底部置中）與桌面版（左下角）的切換斷點由 `sm`（640px）改為 `md`（768px），與其他元件及 UX 規則的手機斷點一致。

## 0.2.0

### Minor Changes

- 3cd7fee: 新增 `@coss-app/ui/lint.json`：給 `@shadcn/lint`（ESLint／Oxlint）使用的設計規範規則，檢查 `className` 只放版面、顏色只用語意 token、不寫任意值。

## 0.1.2

### Patch Changes

- 改用 npm trusted publishing（GitHub OIDC）發佈，版本附上 provenance 來源證明。

## 0.1.1

### Patch Changes

- 改發佈到 npmjs 公開套件（MIT），安裝不再需要 GitHub token 與 `.npmrc`。

## 0.1.0

### Minor Changes

- 703e3b4: 改用 Base UI（shadcn base-nova），補齊 code-block、questionnaire、toast、trace，並依 DESIGN.md 套用色彩 token 與組件樣式。

  - 破壞性：組件 API 改為 Base UI，`asChild` 改用 `render`；不再依賴 `radix-ui`、`vaul`。
  - globals.css 改為靛藍＋品牌綠 token，新增 `success-*`、`warning-*`、`destructive-*`、`info-subtle`、`overlay` 色與 `shadow-menu`／`shadow-picker`／`shadow-tab`／`shadow-float`。
  - Button 新增 `neutral` variant 與 `block` size；Badge 新增 `info`／`success`／`warning`；Alert 新增 `success`／`warning`；Pagination 新增 `PaginationInfo`。
