import { createApp } from 'vue'

import { createPinia } from 'pinia'

import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'

import vue3GoogleLogin, { googleSdkLoaded } from 'vue3-google-login'

import App from './App.vue'
import './assets/css/main.css'
import router from './router'
import { useAuthStore } from './stores/auth'
import { googleOAuthConfig } from './service/google/google-oauth'

// 開發模式且 VITE_USE_MOCK=true 時啟動 MSW，須在任何 API 請求之前完成
async function enableMock() {
  if (import.meta.env.DEV && import.meta.env.VITE_USE_MOCK === 'true') {
    const { worker } = await import('./mocks/browser')
    await worker.start({
      // 開啟 mock 時 /api 只使用 mock 資料：沒有對應 handler 的 API 請求直接報錯，不會轉發到真後端
      // 非 /api 的請求（靜態資源、地圖圖磚、Google SDK 等）照常放行
      onUnhandledRequest(request, print) {
        if (new URL(request.url).pathname.startsWith('/api')) print.error()
      },
    })
  }
}

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

const app = createApp(App)

app.use(pinia)
app.use(router)

// 初始化 Google Login（禁用 One Tap 自動彈出）
app.use(vue3GoogleLogin, {
  clientId: googleOAuthConfig.clientId,
  scope: googleOAuthConfig.scope,
  auto_select: false,
  cancel_on_tap_outside: true,
})

// GSI 腳本載入後立即取消自動 One Tap 提示
googleSdkLoaded((google) => {
  google.accounts.id.cancel()
  google.accounts.id.disableAutoSelect()
})

enableMock().then(() => {
  // 向後端確認登入狀態（不阻擋畫面載入，需要登入的路由會在守衛中等待結果）
  useAuthStore(pinia).initAuth()
  app.mount('#app')
})
