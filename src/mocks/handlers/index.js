import { authHandlers } from './auth'
import { userHandlers } from './users'

// 新增模組時在這裡加入；沒有 handler 的請求會直接 bypass 到真後端
export const handlers = [...authHandlers, ...userHandlers]
