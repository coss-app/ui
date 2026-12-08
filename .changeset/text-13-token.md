---
"@coss-app/ui": minor
---

新增字級 token `text-13`（0.8125rem），取代 `text-[13px]`／`text-[0.8125rem]`；組件內部已改用。消費端遷移：`grep -rlE 'text-\[(13px|0\.8125rem)\]' src | xargs sed -i -E 's/text-\[(13px|0\.8125rem)\]/text-13/g'`，之後 `shadcn/no-arbitrary-values` 可維持 `error`。
