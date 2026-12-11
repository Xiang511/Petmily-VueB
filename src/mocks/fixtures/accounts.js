// 角色等級：數字越大權限越高
export const ROLE_LEVEL = { None: 0, Viewer: 1, Editor: 2, Admin: 3 }

// 依 Email 前綴決定角色，其餘一律視為 Admin（方便平常開發）：
//   viewer@...  只能 GET
//   editor@...  可 GET、POST、PUT，不能刪除（PATCH、DELETE）與管理權限
//   guest@...   可登入，但沒有任何系統權限，所有 API 回 403
export const resolveRole = (email = '') => {
  const prefix = email.trim().toLowerCase().split('@')[0]
  if (prefix === 'viewer') return 'Viewer'
  if (prefix === 'editor') return 'Editor'
  if (prefix === 'guest') return 'None'
  return 'Admin'
}

export const buildAccount = (email) => {
  const role = resolveRole(email)
  const prefix = email.split('@')[0] || 'admin'
  return {
    userId: 9000 + (ROLE_LEVEL[role] ?? 0),
    name: `Mock ${prefix}`,
    photo: '',
    email,
    role,
  }
}
