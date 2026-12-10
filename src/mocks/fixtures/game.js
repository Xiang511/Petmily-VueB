import { daysAgo, pick } from './utils'

export const createSkins = () =>
  ['貓咪帽', '狗狗圍巾', '小黃鴨', '魔法披風', '太空頭盔', '蝴蝶結'].map((skinName, i) => ({
    skinId: i + 1,
    skinName,
    description: `${skinName}造型，讓毛孩更有型`,
    price: (i + 1) * 50,
    isAvailable: i % 4 !== 3,
    skinImage: '',
  }))

export const createQuestions = () =>
  Array.from({ length: 10 }, (_, i) => {
    const isQuiz = i % 2 === 0
    return {
      gameId: i + 1,
      gameName: pick(['寵物知識', '飼養常識', '健康小學堂'], i),
      questions: isQuiz ? `第 ${i + 1} 題：貓咪可以吃巧克力嗎？` : `第 ${i + 1} 題：以下何者正確？`,
      answersDetail: '巧克力對貓狗有毒，請勿餵食。',
      answers: isQuiz ? 0 : 1,
      isActive: i % 5 !== 4,
      rewards: 10 + (i % 3) * 5,
      type: isQuiz ? '問答' : '選擇',
    }
  })

export const createPlayers = (skins) =>
  Array.from({ length: 12 }, (_, i) => {
    const owned = skins.slice(0, (i % 4) + 1).map((s, idx) => ({
      skinId: s.skinId,
      skinName: s.skinName,
      skinImage: s.skinImage,
      enable: idx === 0,
    }))
    return {
      playerId: i + 1,
      userName: `玩家${i + 1}`,
      createTime: daysAgo(60 - i),
      currentPoint: 100 + i * 37,
      lastPlayedDate: daysAgo(i),
      maxGameId: (i % 5) + 1,
      skinCount: owned.length,
      ownedSkins: owned,
    }
  })

export const createPlayerLogs = (playerId) => ({
  consumptionLogs: [
    { amount: -50, description: '購買造型：貓咪帽', transactionDate: daysAgo(5 + playerId) },
    { amount: -100, description: '購買造型：魔法披風', transactionDate: daysAgo(2 + playerId) },
  ],
  pointLogs: [
    { amount: 10, description: '答題獎勵', transactionDate: daysAgo(4) },
    { amount: 20, description: '每日簽到', transactionDate: daysAgo(1) },
  ],
})
