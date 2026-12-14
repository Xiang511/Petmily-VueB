import { authHandlers } from './auth'
import { communityHandlers } from './community'
import { gameHandlers } from './game'
import { memberHandlers } from './member'
import { petHandlers } from './pet'
import { supportHandlers } from './support'
import { userHandlers } from './users'

// 新增模組時在這裡加入；開啟 mock 時沒有 handler 的 /api 請求會報錯（見 main.js）
export const handlers = [
  ...authHandlers,
  ...userHandlers,
  ...memberHandlers,
  ...gameHandlers,
  ...petHandlers,
  ...communityHandlers,
  ...supportHandlers,
]
