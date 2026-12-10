import { HttpResponse } from 'msw'

import { http } from './secured'

// 對齊後端統一包裝格式 { success, data, message }
export const ok = (data = null, message = '') => HttpResponse.json({ success: true, data, message })

export const fail = (message, status = 400) =>
  HttpResponse.json({ success: false, message }, { status })

// 取 query string 參數
export const getParam = (request, key, fallback = '') =>
  new URL(request.url).searchParams.get(key) ?? fallback

// 簡單分頁，回傳 { items, currentPage, totalPages }
export const paginate = (list, page = 1, pageSize = 10) => {
  const currentPage = Math.max(1, Number(page) || 1)
  const start = (currentPage - 1) * pageSize
  return {
    items: list.slice(start, start + pageSize),
    currentPage,
    totalPages: Math.max(1, Math.ceil(list.length / pageSize)),
  }
}

// 關鍵字過濾：任一欄位字串包含 keyword 即符合
export const filterByKeyword = (list, keyword) => {
  const k = String(keyword || '')
    .trim()
    .toLowerCase()
  if (!k) return list
  return list.filter((row) =>
    Object.values(row).some((v) =>
      String(v ?? '')
        .toLowerCase()
        .includes(k),
    ),
  )
}

export const nextId = (list, idKey) => Math.max(0, ...list.map((r) => Number(r[idKey]) || 0)) + 1

/**
 * 產生標準 CRUD handlers（記憶體資料庫）
 *  GET    {base}        列表，支援 ?keyword=
 *  GET    {base}/:id    單筆
 *  POST   {base}        新增
 *  PUT    {base}/:id    修改
 *  PATCH  {base}/:id    軟刪除（前端以 PATCH 當刪除，這裡直接從列表移除）
 */
export const createCrudHandlers = (base, list, idKey) => {
  const find = (id) => list.find((r) => String(r[idKey]) === String(id))
  return [
    http.get(base, ({ request }) => ok(filterByKeyword(list, getParam(request, 'keyword')))),
    http.get(`${base}/:id`, ({ params }) => {
      const row = find(params.id)
      return row ? ok(row) : fail('找不到資料', 404)
    }),
    http.post(base, async ({ request }) => {
      const body = await request.json()
      const row = { ...body, [idKey]: nextId(list, idKey) }
      list.push(row)
      return ok(row, '新增成功')
    }),
    http.put(`${base}/:id`, async ({ params, request }) => {
      const row = find(params.id)
      if (!row) return fail('找不到資料', 404)
      Object.assign(row, await request.json())
      return ok(row, '更新成功')
    }),
    http.patch(`${base}/:id`, ({ params }) => {
      const index = list.findIndex((r) => String(r[idKey]) === String(params.id))
      if (index === -1) return fail('找不到資料', 404)
      list.splice(index, 1)
      return ok(null, '刪除成功')
    }),
  ]
}
