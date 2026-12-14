import { createArticles } from '@/mocks/fixtures/community'

import { fail, ok } from './helpers'
import { http } from './secured'

let articles = createArticles()

export const communityHandlers = [
  // ---- 貼文管理 ----
  http.get('/api/Article', () => ok(articles)),
  http.delete('/api/Article/:id', ({ params }) => {
    if (!articles.some((a) => String(a.articleId) === params.id)) return fail('找不到貼文', 404)
    articles = articles.filter((a) => String(a.articleId) !== params.id)
    return ok(null, '已刪除')
  }),
]
