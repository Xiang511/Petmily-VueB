import { createUsers } from '@/mocks/fixtures/users'

import { fail, ok } from './helpers'
import { http } from './secured'

// 記憶體資料庫：新增、編輯、刪除在重新整理前都有效
const users = createUsers()

export const userHandlers = [
  http.get('/api/Users/Summary', () =>
    ok({
      memberCount: users.length,
      memberMonthSignUp: 3,
      verifyPercentage: Math.round((users.filter((u) => u.isVerify).length / users.length) * 100),
      subscribedMemberCount: users.filter((u) => u.isSubscribe).length,
    }),
  ),

  http.get('/api/Users', () => ok(users)),

  http.put('/api/Users/:id', async ({ params, request }) => {
    const user = users.find((u) => u.userId === Number(params.id))
    if (!user) return fail('找不到會員', 404)
    Object.assign(user, await request.json(), { updatedAt: new Date().toISOString() })
    return ok(user, '更新成功')
  }),

  // 刪除（前端用 PATCH 當軟刪除）
  http.patch('/api/Users/:id', ({ params }) => {
    const index = users.findIndex((u) => u.userId === Number(params.id))
    if (index === -1) return fail('找不到會員', 404)
    users.splice(index, 1)
    return ok(null, '刪除成功')
  }),
]
