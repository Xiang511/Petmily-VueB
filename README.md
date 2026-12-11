# Petmily-VueB
Petmily-Vue 網站後台

## Mock 後端資料（MSW）

後端尚未就緒時，可用 [MSW](https://mswjs.io/) 在瀏覽器攔截 `/api` 請求並回傳假資料。

1. 把 `.env.development` 的 `VITE_USE_MOCK` 改成 `true`（建議放在 `.env.development.local`，不進版控）
2. `npm run dev`
3. 假登入：任意帳密，驗證碼固定 `123456`。登入會簽發模擬 JWT（存在 `mock_jwt` cookie，1 小時過期），之後每個 API 都會驗證
4. 用 Email 前綴切換角色：`viewer@` 只能讀取、`editor@` 可新增與修改、`guest@` 無任何權限（全部 403），其餘（含 Google 登入）為 Admin
5. Console 可用 `__mock.expire()` 讓 token 過期（測 401）、`__mock.setRole('Viewer')` 切換角色（測 403）

```
src/mocks/
├── browser.js          # setupWorker
├── jwt.js              # 模擬 JWT 簽發與驗證
├── fixtures/           # 假資料
└── handlers/           # 依模組拆分的 API handler，於 index.js 彙整
```

開啟 mock 時 `/api` 只使用 mock 資料：沒有對應 handler 的 API 請求會報錯（Console 會指出缺哪一支），不會轉發到真後端；其他請求（靜態資源等）照常放行。要連真後端請把 `VITE_USE_MOCK` 設為 `false`。正式 build 不會載入 MSW。
