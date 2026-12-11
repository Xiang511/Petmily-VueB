import { HttpResponse, http as mswHttp } from 'msw'

import { ROLE_LEVEL } from '@/mocks/fixtures/accounts'
import { getCurrentUser } from '@/mocks/jwt'

const fail = (message, status) => HttpResponse.json({ success: false, message }, { status })

// 權限管理相關路徑只有 Admin 可存取（含 GET）
// 注意 /api/users/roles（小寫）是權限管理，/api/Users（大寫）是會員資料，兩者不同
const ADMIN_ONLY = /^\/api\/(Permissions(\/|$)|users\/)/

// 依 HTTP 方法與路徑決定所需等級
//   GET → Viewer，POST / PUT → Editor，PATCH / DELETE（前端用來刪除或封鎖）→ Admin
const requiredLevel = (method, path) => {
  if (ADMIN_ONLY.test(path)) return ROLE_LEVEL.Admin
  if (method === 'GET') return ROLE_LEVEL.Viewer
  if (method === 'POST' || method === 'PUT') return ROLE_LEVEL.Editor
  return ROLE_LEVEL.Admin
}

// 包裝 resolver：先驗 JWT（401），再驗角色（403），通過才進入原本的 handler
const secure = (method, path, resolver) => (info) => {
  const user = getCurrentUser()
  if (!user) return fail('未登入或登入已過期', 401)
  if ((ROLE_LEVEL[user.role] ?? 0) < requiredLevel(method, path)) {
    return fail('你沒有執行此操作的權限', 403)
  }
  return resolver(info)
}

// 與 msw 的 http 同介面；除了 Auth 以外的 handler 都改用這個
export const http = {
  get: (path, resolver) => mswHttp.get(path, secure('GET', path, resolver)),
  post: (path, resolver) => mswHttp.post(path, secure('POST', path, resolver)),
  put: (path, resolver) => mswHttp.put(path, secure('PUT', path, resolver)),
  patch: (path, resolver) => mswHttp.patch(path, secure('PATCH', path, resolver)),
  delete: (path, resolver) => mswHttp.delete(path, secure('DELETE', path, resolver)),
}
