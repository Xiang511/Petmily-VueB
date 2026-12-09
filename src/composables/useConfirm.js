import { reactive } from 'vue'

// 單例狀態：由 ConfirmDialog.vue 渲染
const state = reactive({
  visible: false,
  title: '',
  message: '',
  confirmText: '確定',
  cancelText: '取消',
  // danger 會使用紅色確認按鈕，適用刪除等操作
  danger: false,
})

let resolver = null

/**
 * 開啟確認視窗，回傳 Promise<boolean>
 * 用法：if (!(await confirm('確定要刪除嗎？', { danger: true }))) return
 * @param {string} message 內容
 * @param {{ title?: string, confirmText?: string, cancelText?: string, danger?: boolean }} options
 */
export function confirm(message, options = {}) {
  // 若上一個確認視窗尚未回應，視為取消
  if (resolver) resolver(false)

  Object.assign(state, {
    title: '請確認',
    confirmText: '確定',
    cancelText: '取消',
    danger: false,
    ...options,
    message,
    visible: true,
  })

  return new Promise((resolve) => {
    resolver = resolve
  })
}

function settle(result) {
  state.visible = false
  if (resolver) resolver(result)
  resolver = null
}

export function useConfirm() {
  return {
    state,
    confirm,
    accept: () => settle(true),
    cancel: () => settle(false),
  }
}
