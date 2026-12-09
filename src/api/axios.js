import axios from 'axios'

import router from '@/router'
import { notify } from '@/composables/useNotify'
import { useAuthStore } from '@/stores/auth'

// 同時有多個請求 401 時，用來避免重複處理
let handling401 = false

// 建立 Axios 實例
const service = axios.create({
  baseURL: '/api', // 使用相對路徑，透過 Vite 代理轉發到後端
  timeout: 15000,
  // 開啟後瀏覽器會自動帶上同網域的 HttpOnly Cookie
  withCredentials: true,
})

// 請求攔截器（調試用）
service.interceptors.request.use(
  (config) => {
    console.log(' 發送請求:', config.method?.toUpperCase(), config.url)
    return config
  },
  (error) => Promise.reject(error),
)

// 回應攔截器
service.interceptors.response.use(
  (response) => {
    // 後端統一包裝 { success, data, message }：
    //  - success === false（HTTP 200 的業務失敗）→ 轉成 reject，呼叫端統一用 catch 處理
    //  - success === true → 解包，讓呼叫端的 res.data 直接是內層資料
    const body = response.data
    if (body && typeof body === 'object' && !Array.isArray(body) && 'success' in body) {
      if (body.success === false) {
        const err = new Error(body.message || '操作失敗')
        err.response = response
        err.isBusinessError = true
        return Promise.reject(err)
      }
      response.message = body.message
      response.data = body.data
    }
    return response
  },
  (error) => {
    console.log(' 請求失敗:', error.config?.url, error.response?.status)

    // 把後端回傳的錯誤訊息放到 error.message，呼叫端統一讀 err.message
    const serverMsg = error.response?.data?.message
    if (serverMsg) error.message = serverMsg

    // 使用者主動取消（AbortController）不是錯誤，不需提示
    if (axios.isCancel(error)) return Promise.reject(error)

    // 網路中斷、逾時、伺服器錯誤：呼叫端通常無法處理，由攔截器統一提示
    // 請求設定 silent: true 可略過（例如 /Auth/me 的背景檢查）
    if (!error.config?.silent) {
      const status = error.response?.status
      if (!error.response) {
        const isTimeout = error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT'
        const offline = typeof navigator !== 'undefined' && navigator.onLine === false
        const message = offline
          ? '網路已中斷，請檢查連線後再試'
          : isTimeout
            ? '連線逾時，請稍後再試'
            : '無法連線到伺服器，請稍後再試'
        notify.error(message, { key: 'network-error' })
        error.handled = true
      } else if (status >= 500) {
        notify.error('伺服器發生錯誤，請稍後再試', { key: 'server-error' })
        error.handled = true
      }
    }

    const currentPath = window.location.pathname

    // 401 未認證：清除登入資訊並跳到後台登入頁
    // skipAuthRedirect：用於「確認是否已登入」的請求，未登入是正常結果，不需跳轉
    // 多個請求同時 401 時，只處理第一個，避免重複清除與重複導頁
    if (error.response?.status === 401 && !error.config?.skipAuthRedirect && !handling401) {
      handling401 = true
      error.handled = true
      useAuthStore().clearLoginInfo()
      if (currentPath !== '/dashboard/login') {
        router.push('/dashboard/login').finally(() => {
          handling401 = false
        })
      } else {
        handling401 = false
      }
    }

    // 403 權限不足：
    //  - 讀取頁面資料（GET）→ 整頁導向 403 頁，因為這一頁本來就不該被看到
    //  - 操作類請求（新增、修改、刪除）→ 留在原頁，只跳 toast
    //  - skipForbiddenRedirect：GET 請求也不要導頁（例如搜尋、局部資料），改跳 toast
    if (error.response?.status === 403) {
      error.handled = true
      const isPageLoad = error.config?.method?.toLowerCase() === 'get'
      if (isPageLoad && !error.config?.skipForbiddenRedirect) {
        if (currentPath !== '/dashboard/error-403') router.push('/dashboard/error-403')
      } else {
        notify.error('你沒有執行此操作的權限', { key: 'forbidden' })
      }
    }

    return Promise.reject(error)
  },
)

export default service
