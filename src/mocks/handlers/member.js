import { createLogins, createPermissions, roles, systems } from '@/mocks/fixtures/member'
import { createUsers } from '@/mocks/fixtures/users'

import { fail, nextId, ok } from './helpers'
import { http } from './secured'

const permissions = createPermissions()
const { successful, failed } = createLogins()

// 封鎖名單：userId -> { note, status }，status 為 false 代表封鎖中
const blocked = new Map(
  createUsers()
    .slice(0, 4)
    .map((u, i) => [
      u.userId,
      {
        userId: u.userId,
        name: u.name,
        note: `違規行為 ${i + 1}`,
        status: false,
        updatedAt: u.updatedAt,
      },
    ]),
)

export const memberHandlers = [
  // ---- 權限 ----
  http.get('/api/Permissions/users', () => ok(permissions)),
  http.get('/api/Permissions/systems', () => ok({ systems })),
  http.get('/api/Permissions/roles', () => ok({ roles })),

  // 新增使用者角色
  http.post('/api/users/roles', async ({ request }) => {
    const { userId, systemId, roleId } = await request.json()
    const system = systems.find((s) => s.systemId === systemId)
    const role = roles.find((r) => r.roleId === roleId)
    const exist = permissions.find((p) => p.userId === userId)
    if (!system || !role) return fail('系統或角色不存在', 400)
    permissions.push({
      mappingId: nextId(permissions, 'mappingId'),
      userId,
      userName: exist?.userName || `測試會員${userId}`,
      systemId,
      systemName: system.systemName,
      roleId,
      roleName: role.roleName,
      updatedAt: new Date().toISOString(),
    })
    return ok(null, '新增成功')
  }),

  // 刪除使用者角色（路徑中的 id 是 mappingId）
  http.delete('/api/users/:mappingId/roles', ({ params }) => {
    const i = permissions.findIndex((p) => String(p.mappingId) === params.mappingId)
    if (i === -1) return fail('找不到權限設定', 404)
    permissions.splice(i, 1)
    return ok(null, '刪除成功')
  }),

  // ---- 封鎖名單 ----
  http.get('/api/Permissions/block/users', () => ok([...blocked.values()])),
  http.patch('/api/Permissions/block/users/:id', async ({ params, request }) => {
    const userId = Number(params.id)
    const { note, status } = await request.json()
    if (status === true) {
      blocked.delete(userId) // status true 代表解除封鎖
    } else {
      const old = blocked.get(userId)
      blocked.set(userId, {
        userId,
        name: old?.name || `測試會員${userId}`,
        note,
        status: false,
        updatedAt: new Date().toISOString(),
      })
    }
    return ok(null, '更新成功')
  }),

  // ---- 登入紀錄 ----
  http.get('/api/Auth/logins/successful', () =>
    ok({ data: successful, pagination: { page: 1, total: successful.length } }),
  ),
  http.get('/api/Auth/logins/failed', () =>
    ok({ data: failed, pagination: { page: 1, total: failed.length } }),
  ),
]
