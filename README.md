# Petmily-VueB
Petmily-Vue 網站後台

## Mock 後端資料（MSW）

後端尚未就緒時，可用 [MSW](https://mswjs.io/) 在瀏覽器攔截 `/api` 請求並回傳假資料。

1. 把 `.env.development` 的 `VITE_USE_MOCK` 改成 `true`（建議放在 `.env.development.local`，不進版控）
2. `npm run dev`
3. 假登入：任意帳密，驗證碼固定 `123456`

```
src/mocks/
├── browser.js          # setupWorker
├── fixtures/           # 假資料
└── handlers/           # 依模組拆分的 API handler，於 index.js 彙整
```

沒有對應 handler 的請求會直接轉發到真後端（`onUnhandledRequest: 'bypass'`）。正式 build 不會載入 MSW。
