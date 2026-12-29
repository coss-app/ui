---
"@coss-app/ui": patch
---

`Calendar` 在父層重繪時沿用原有的 DOM，不再整個重建；週數改用列標題 `<th>`，並移除誤寫進 DOM 的 `week` 屬性。`useIsMobile` 在用戶端首次渲染就回傳正確結果，手機不再先畫一次桌面版，斷點也與 Tailwind 的 `md` 一致。
