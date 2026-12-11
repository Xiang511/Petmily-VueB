import {
  createArticles,
  createFaqs,
  createLineMessages,
  createNewsletters,
  createQas,
} from '@/mocks/fixtures/support'

import { fail, getParam, nextId, ok, paginate } from './helpers'
import { http } from './secured'

const articles = createArticles()
const faqs = createFaqs()
const newsletters = createNewsletters()
const qas = createQas()
const lineMessages = createLineMessages()

const countBy = (list, fn) =>
  list.reduce((acc, row) => {
    const key = fn(row)
    acc[key] = (acc[key] || 0) + 1
    return acc
  }, {})

// 帶 id 別名的欄位同步（前端同時讀 faqId / faqid）
const withFaqId = (row) => ({ ...row, faqid: row.faqId })
const withNewsId = (row) => ({ ...row, newsletterId: row.newsLetterId })

export const supportHandlers = [
  // ---- 社群文章 ----
  http.get('/api/Article', () => ok(articles)),

  // ---- LINE Bot ----
  http.get('/api/LineBot', ({ request }) => {
    const { items, totalPages } = paginate(lineMessages, getParam(request, 'page', 1))
    return ok({ items, totalPages })
  }),
  http.post('/api/LineBot/:id/reply', ({ params }) => {
    const msg = lineMessages.find((m) => String(m.id) === params.id)
    if (!msg) return fail('找不到訊息', 404)
    msg.status = '已回覆'
    return ok(null, '回覆成功')
  }),

  // ---- FAQ ----
  http.get('/api/Support/Faq', ({ request }) => {
    const page = paginate(
      faqs,
      getParam(request, 'page', 1),
      Number(getParam(request, 'pageSize', 10)),
    )
    return ok(page)
  }),
  http.post('/api/Support/Faq', async ({ request }) => {
    const b = await request.json()
    const faqId = nextId(faqs, 'faqId')
    faqs.unshift(withFaqId({ ...b, faqId, status: '待發佈', createAt: new Date().toISOString() }))
    return ok(null, '新增成功')
  }),
  http.put('/api/Support/Faq/:id', async ({ params, request }) => {
    const faq = faqs.find((f) => String(f.faqId) === params.id)
    if (!faq) return fail('找不到 FAQ', 404)
    Object.assign(faq, await request.json())
    return ok(null, '更新成功')
  }),
  http.patch('/api/Support/Faq/:id', ({ params }) => {
    const i = faqs.findIndex((f) => String(f.faqId) === params.id)
    if (i === -1) return fail('找不到 FAQ', 404)
    faqs.splice(i, 1)
    return ok(null, '刪除成功')
  }),

  // ---- 電子報 ----
  http.get('/api/ENewsletter', ({ request }) => {
    const { items, totalPages } = paginate(newsletters, getParam(request, 'page', 1))
    return ok({ items, totalPages })
  }),
  http.post('/api/ENewsletter', async ({ request }) => {
    const b = await request.json()
    const newsLetterId = nextId(newsletters, 'newsLetterId')
    newsletters.unshift(withNewsId({ ...b, newsLetterId, publishDate: new Date().toISOString() }))
    return ok(null, '新增成功')
  }),
  http.put('/api/ENewsletter/:id', async ({ params, request }) => {
    const n = newsletters.find((x) => String(x.newsLetterId) === params.id)
    if (!n) return fail('找不到電子報', 404)
    Object.assign(n, await request.json())
    return ok(null, '更新成功')
  }),
  http.patch('/api/ENewsletter/:id', ({ params }) => {
    const i = newsletters.findIndex((x) => String(x.newsLetterId) === params.id)
    if (i === -1) return fail('找不到電子報', 404)
    newsletters.splice(i, 1)
    return ok(null, '刪除成功')
  }),

  // ---- 客服 QA ----（Dashboard 要放在 :id 之前）
  http.get('/api/Support/Dashboard', () =>
    ok({
      questionTypeStats: countBy(qas, (q) => q.questionType),
      statusStats: countBy(qas, (q) => q.note || '未處理'),
    }),
  ),
  http.get('/api/Support/Qa', ({ request }) => ok(paginate(qas, getParam(request, 'page', 1)))),
  http.put('/api/Support/Qa/:id', async ({ params, request }) => {
    const qa = qas.find((q) => String(q.qaid) === params.id)
    if (!qa) return fail('找不到 QA', 404)
    const b = await request.json()
    Object.assign(qa, b, { replyDate: new Date().toISOString() })
    return ok(null, '回覆成功')
  }),
]
