import { http } from 'msw'

import { buildAccount } from '@/mocks/fixtures/accounts'
import { clearTokenCookie, getCurrentUser, setTokenCookie, signToken } from '@/mocks/jwt'

import { fail, ok } from './helpers'

// 簽發 JWT 並寫入 cookie，回傳前端需要的 user 資料
const issueLogin = (email) => {
  const account = buildAccount(email)
  setTokenCookie(
    signToken({
      sub: String(account.userId),
      name: account.name,
      email: account.email,
      role: account.role,
    }),
  )
  return account
}

// 第一步到第二步之間暫存 Email（真實後端用 sessionId 對應）
let pendingEmail = ''

export const authHandlers = [
  // 確認登入狀態：驗證 JWT，過期或沒有 token 回 401
  http.get('/api/Auth/me', () => {
    const user = getCurrentUser()
    if (!user) return fail('尚未登入', 401)
    return ok({
      user: {
        userId: Number(user.sub),
        name: user.name,
        photo: '',
        email: user.email,
        role: user.role,
      },
    })
  }),

  // 第一步：帳密只要有填就通過，並要求驗證碼（驗證碼固定 123456）
  // Email 前綴決定角色：viewer@ / editor@ / guest@，其餘為 Admin
  http.post('/api/Auth/login/request-code', async ({ request }) => {
    const { email, password } = await request.json()
    if (!email || !password) return fail('請輸入帳號密碼', 400)
    pendingEmail = email
    return ok({ sessionId: 'mock-session' }, '驗證碼已發送（Mock：123456）')
  }),

  // 第二步：驗證碼固定 123456，成功後簽發 JWT
  http.post('/api/Auth/login/verify-code', async ({ request }) => {
    const body = await request.json()
    if (body.verificationCode !== '123456') return fail('驗證碼錯誤或已過期', 400)
    const user = issueLogin(body.email || pendingEmail || 'admin@mock.com')
    return ok({ user }, '登入成功')
  }),

  // Google 登入：不驗證 token，一律以 Admin 登入
  http.post('/api/Auth/google-login', () =>
    ok({ user: issueLogin('google@mock.com') }, 'Google 登入成功'),
  ),

  http.post('/api/Auth/logout', () => {
    clearTokenCookie()
    return ok(null, '已登出')
  }),
]
