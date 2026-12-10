import { http } from 'msw'

import { mockAdmin } from '../fixtures/users'
import { fail, ok } from './helpers'

// 以記憶體變數模擬 HttpOnly Cookie 登入狀態（重新整理頁面後 worker 仍在，狀態會保留到關閉分頁）
let loggedIn = sessionStorage.getItem('mock-logged-in') === '1'
const setLogin = (v) => {
  loggedIn = v
  sessionStorage.setItem('mock-logged-in', v ? '1' : '0')
}

export const authHandlers = [
  // 確認登入狀態
  http.get('/api/Auth/me', () => (loggedIn ? ok({ user: mockAdmin }) : fail('尚未登入', 401))),

  // 第一步：帳密只要有填就通過，並要求驗證碼（驗證碼固定 123456）
  http.post('/api/Auth/login/request-code', async ({ request }) => {
    const { email, password } = await request.json()
    if (!email || !password) return fail('請輸入帳號密碼', 400)
    return ok({ sessionId: 'mock-session' }, '驗證碼已發送（Mock：123456）')
  }),

  // 第二步：驗證碼固定 123456
  http.post('/api/Auth/login/verify-code', async ({ request }) => {
    const body = await request.json()
    if (body.verificationCode !== '123456') return fail('驗證碼錯誤或已過期', 400)
    setLogin(true)
    return ok({ user: mockAdmin }, '登入成功')
  }),

  // Google 登入：不驗證 token，直接視為成功
  http.post('/api/Auth/google-login', () => {
    setLogin(true)
    return ok({ user: mockAdmin }, 'Google 登入成功')
  }),

  http.post('/api/Auth/logout', () => {
    setLogin(false)
    return ok(null, '已登出')
  }),
]
