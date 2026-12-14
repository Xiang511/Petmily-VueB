import { createArticles } from '@/mocks/fixtures/community'

import { ok } from './helpers'
import { http } from './secured'

const articles = createArticles()

export const communityHandlers = [
  // ---- 貼文管理 ----
  http.get('/api/Article', () => ok(articles)),
]
