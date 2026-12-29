# 安全說明

## 通報

目前沒有公開的私下通報窗口。請勿在公開 issue 或 PR 貼出漏洞細節、重現步驟或任何憑證。

## 修正如何送達

修正隨新版本發佈到 npmjs，內容記在 [CHANGELOG.md](./packages/ui/CHANGELOG.md)。

## 發佈與供應鏈

- 只由 `.github/workflows/release.yml` 在 `main` 發佈，走 npm trusted publishing（OIDC），repo 內沒有 npm token。
- 套件附 provenance，可用 `npm audit signatures` 驗證來源。
- `main` 受保護：須走 PR 且 `ci` 通過。
- repo 是公開的：憑證只放 GitHub Actions secrets，`.env*` 已列入 `.gitignore`。

## 使用時注意

- `ChartContainer` 會把 `config` 的鍵與顏色寫進 `<style>`，不要放入未經檢查的使用者輸入。
- `SidebarProvider` 會寫入名為 `sidebar_state` 的 cookie，只記錄側欄開合，不含個人資料。
