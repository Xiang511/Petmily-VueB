import { HttpResponse } from 'msw'

// 對齊後端統一包裝格式 { success, data, message }
export const ok = (data = null, message = '') => HttpResponse.json({ success: true, data, message })

export const fail = (message, status = 400) =>
  HttpResponse.json({ success: false, message }, { status })
