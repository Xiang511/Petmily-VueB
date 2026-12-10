// 模擬 JWT 簽發與驗證（僅供 mock 使用，簽章為假的，不具任何安全性）
const COOKIE_NAME = 'mock_jwt'
const TTL_SECONDS = 60 * 60 // 1 小時，與常見後端設定相近

const b64url = {
  encode: (obj) => {
    const bytes = new TextEncoder().encode(JSON.stringify(obj))
    let bin = ''
    bytes.forEach((b) => (bin += String.fromCharCode(b)))
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  },
  decode: (str) => {
    const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/'))
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0))
    return JSON.parse(new TextDecoder().decode(bytes))
  },
}

// 簽發：header.payload.signature（signature 為固定假值）
export const signToken = (claims, ttl = TTL_SECONDS) => {
  const now = Math.floor(Date.now() / 1000)
  const payload = { iss: 'petmily-mock', iat: now, exp: now + ttl, ...claims }
  return `${b64url.encode({ alg: 'HS256', typ: 'JWT' })}.${b64url.encode(payload)}.mock-signature`
}

// 驗證：回傳 payload，過期或格式錯誤回傳 null
export const verifyToken = (token) => {
  try {
    const [, body, sig] = token.split('.')
    if (sig !== 'mock-signature') return null
    const payload = b64url.decode(body)
    return payload.exp > Math.floor(Date.now() / 1000) ? payload : null
  } catch {
    return null
  }
}

// 真實後端是 HttpOnly Cookie，瀏覽器端寫不出 HttpOnly，這裡用一般 session cookie 代替
export const setTokenCookie = (token) => {
  document.cookie = `${COOKIE_NAME}=${token}; path=/; SameSite=Lax`
}

export const clearTokenCookie = () => {
  document.cookie = `${COOKIE_NAME}=; path=/; max-age=0`
}

export const getTokenFromCookie = () => {
  const hit = document.cookie.split('; ').find((c) => c.startsWith(`${COOKIE_NAME}=`))
  return hit ? hit.slice(COOKIE_NAME.length + 1) : ''
}

// 目前請求的使用者（payload），未登入或過期為 null
export const getCurrentUser = () => verifyToken(getTokenFromCookie())

// 開發除錯用：在 Console 直接操作
//   __mock.token()        看目前 JWT
//   __mock.expire()       讓 token 立即過期（測 401 流程）
//   __mock.setRole('Viewer')  切換目前登入者的角色（測 403 流程）
// 重新簽發時要拿掉舊的 iat / exp，才會套用新的時間
const stripTimes = ({ iat, exp, ...rest }) => rest

export const installDebugHelpers = () => {
  window.__mock = {
    token: () => getTokenFromCookie(),
    payload: () => getCurrentUser(),
    expire: () => {
      const user = getCurrentUser()
      if (user) setTokenCookie(signToken(stripTimes(user), -10))
    },
    setRole: (role) => {
      const user = getCurrentUser()
      if (user) setTokenCookie(signToken({ ...stripTimes(user), role }))
    },
  }
}
