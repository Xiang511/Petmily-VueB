import axios from 'axios'

import router from '@/router'
import { useAuthStore } from '@/stores/auth'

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

    const currentPath = window.location.pathname

    // 401 未認證：清除登入資訊並跳到後台登入頁
    // skipAuthRedirect：用於「確認是否已登入」的請求，未登入是正常結果，不需跳轉
    if (error.response?.status === 401 && !error.config?.skipAuthRedirect) {
      useAuthStore().clearLoginInfo()
      if (currentPath !== '/dashboard/login') {
        router.push('/dashboard/login')
      }
    }

    // 403 權限不足：跳到後台 403 頁
    if (error.response?.status === 403 && currentPath !== '/dashboard/error-403') {
      router.push('/dashboard/error-403')
    }

    return Promise.reject(error)
  },
)

export default service
