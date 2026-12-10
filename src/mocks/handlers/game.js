import {
  createPlayerLogs,
  createPlayers,
  createQuestions,
  createSkins,
} from '@/mocks/fixtures/game'

import { fail, getParam, nextId, ok } from './helpers'
import { http } from './secured'

const skins = createSkins()
const questions = createQuestions()
const players = createPlayers(skins)

export const gameHandlers = [
  // ---- 商店造型 ----
  http.get('/api/Shop', () => ok(skins)),
  http.post('/api/Shop', async ({ request }) => {
    const b = await request.json()
    skins.push({
      skinId: nextId(skins, 'skinId'),
      skinName: b.SkinName,
      description: b.Description,
      price: b.Price,
      isAvailable: b.IsAvailable,
      skinImage: b.ImageBase64 || '',
    })
    return ok(null, '新增成功')
  }),
  http.put('/api/Shop/:id', async ({ params, request }) => {
    const skin = skins.find((s) => String(s.skinId) === params.id)
    if (!skin) return fail('找不到造型', 404)
    const b = await request.json()
    Object.assign(skin, {
      skinName: b.SkinName,
      description: b.Description,
      price: b.Price,
      isAvailable: b.IsAvailable,
      skinImage: b.ImageBase64 || skin.skinImage,
    })
    return ok(null, '更新成功')
  }),
  http.delete('/api/Shop/:id', ({ params }) => {
    const i = skins.findIndex((s) => String(s.skinId) === params.id)
    if (i === -1) return fail('找不到造型', 404)
    skins.splice(i, 1)
    return ok(null, '刪除成功')
  }),

  // ---- 題庫 ----
  http.get('/api/Questions', () => ok({ questionContent: questions })),
  http.post('/api/Questions', async ({ request }) => {
    const b = await request.json()
    questions.push({
      gameId: nextId(questions, 'gameId'),
      gameName: b.GameName,
      questions: b.Questions,
      answersDetail: b.AnswersDetail,
      answers: b.Answers,
      isActive: b.IsActive,
      rewards: b.Rewards,
      type: b.Type,
    })
    return ok(null, '新增成功')
  }),
  http.put('/api/Questions/:id', async ({ params, request }) => {
    const q = questions.find((x) => String(x.gameId) === params.id)
    if (!q) return fail('找不到題目', 404)
    const b = await request.json()
    Object.assign(q, {
      gameName: b.GameName,
      questions: b.Questions,
      answersDetail: b.AnswersDetail,
      answers: b.Answers,
      isActive: b.IsActive,
      rewards: b.Rewards,
      type: b.Type,
    })
    return ok(null, '更新成功')
  }),
  http.delete('/api/Questions/:id', ({ params }) => {
    const i = questions.findIndex((x) => String(x.gameId) === params.id)
    if (i === -1) return fail('找不到題目', 404)
    questions.splice(i, 1)
    return ok(null, '刪除成功')
  }),

  // ---- 玩家 ----（search 要放在 :id 之前）
  http.get('/api/Player/search', ({ request }) => {
    const k = getParam(request, 'query').toLowerCase()
    return ok({ data: players.filter((p) => p.userName.toLowerCase().includes(k)) })
  }),
  http.get('/api/Player', () => ok({ data: players })),
  http.get('/api/Player/:id/logs', ({ params }) => ok(createPlayerLogs(Number(params.id)))),
  http.put('/api/Player/:id', async ({ params, request }) => {
    const p = players.find((x) => String(x.playerId) === params.id)
    if (!p) return fail('找不到玩家', 404)
    const b = await request.json()
    p.currentPoint = b.Point
    p.ownedSkins.forEach((s) => (s.enable = b.Enable && s.skinId === b.SkinId))
    return ok(null, '更新成功')
  }),
  http.delete('/api/Player/:id', ({ params }) => {
    const i = players.findIndex((x) => String(x.playerId) === params.id)
    if (i === -1) return fail('找不到玩家', 404)
    players.splice(i, 1)
    return ok(null, '刪除成功')
  }),
]
