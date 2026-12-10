import { authHandlers } from './auth'
import { gameHandlers } from './game'
import { memberHandlers } from './member'
import { petHandlers } from './pet'
import { supportHandlers } from './support'
import { userHandlers } from './users'

// 新增模組時在這裡加入；沒有 handler 的請求會直接 bypass 到真後端
export const handlers = [
  ...authHandlers,
  ...userHandlers,
  ...memberHandlers,
  ...gameHandlers,
  ...petHandlers,
  ...supportHandlers,
]
