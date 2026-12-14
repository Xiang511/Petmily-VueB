import {
  createArticles,
  createCommunityPermissions,
  createCommunityProfiles,
  createCommunityViolations,
} from '@/mocks/fixtures/community'

import { fail, ok } from './helpers'
import { http } from './secured'

let articles = createArticles()
const profiles = createCommunityProfiles()
const violations = createCommunityViolations()
const permissions = createCommunityPermissions()

export const communityHandlers = [
  // ---- 貼文管理（後端以 PATCH 做軟刪除）----
  http.get('/api/Article', () => ok(articles)),
  http.patch('/api/Article/:id', ({ params }) => {
    if (!articles.some((a) => String(a.articleId) === params.id)) return fail('找不到貼文', 404)
    articles = articles.filter((a) => String(a.articleId) !== params.id)
    return ok(null, '已刪除')
  }),

  // ---- 社群基本資料 / 違規名單 / 權限 ----
  http.get('/api/Community/profiles', () => ok(profiles)),
  http.get('/api/Community/violations', () => ok(violations)),
  http.get('/api/Community/permissions', () => ok(permissions)),
]
