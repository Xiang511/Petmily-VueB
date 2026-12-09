import { reactive } from 'vue'

// 模組層級的單例狀態：所有呼叫端共用同一份提示清單
const toasts = reactive([])
let seed = 0

// 預設顯示時間（毫秒），錯誤訊息停留較久
const DEFAULT_DURATION = { success: 2500, info: 3000, warning: 4000, error: 5000 }

/**
 * 顯示一則提示
 * @param {'success'|'error'|'warning'|'info'} type 類型
 * @param {string} message 顯示文字
 * @param {{ duration?: number, key?: string }} options key 相同的提示在顯示期間不重複出現
 */
function push(type, message, options = {}) {
  const key = options.key
  if (key && toasts.some((t) => t.key === key)) return

  const id = ++seed
  // duration 交給 ToastContainer 的倒數條動畫計時，動畫結束即移除；0 表示不會自動關閉
  const duration = options.duration ?? DEFAULT_DURATION[type]
  toasts.push({ id, type, message, key, duration })
  return id
}

function remove(id) {
  const index = toasts.findIndex((t) => t.id === id)
  if (index !== -1) toasts.splice(index, 1)
}

// 非元件環境（例如 axios 攔截器）也能直接 import 使用
export const notify = {
  success: (message, options) => push('success', message, options),
  error: (message, options) => push('error', message, options),
  warning: (message, options) => push('warning', message, options),
  info: (message, options) => push('info', message, options),
}

/**
 * 在 catch 中顯示錯誤提示
 * 攔截器已處理（已跳 toast 或已導頁）的錯誤會標記 error.handled，這裡就不再重複提示
 * @param {Error} error catch 到的錯誤
 * @param {string} message 要顯示的文字
 */
export function notifyError(error, message) {
  if (error?.handled) return
  notify.error(message)
}

export function useNotify() {
  return { toasts, notify, remove }
}
