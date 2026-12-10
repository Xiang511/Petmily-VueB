import { daysAgo, pick } from './utils'

export const createArticles = () =>
  Array.from({ length: 8 }, (_, i) => ({
    articleId: i + 1,
    articleid: i + 1,
    title: `毛孩日常分享 #${i + 1}`,
    userName: `作者${(i % 3) + 1}`,
    createAt: daysAgo(i * 2),
    categoryName: pick(['飼養心得', '領養故事', '醫療保健'], i),
    status: i % 3,
    image: '',
  }))

export const createFaqs = () =>
  Array.from({ length: 14 }, (_, i) => ({
    faqId: i + 1,
    faqid: i + 1,
    questionType: pick(['帳號問題', '領養流程', '遊戲相關'], i),
    question: `常見問題 ${i + 1}：如何使用這個功能？`,
    answer: '請至會員中心依步驟操作，若仍有問題請聯絡客服。',
    note: '',
    status: pick(['已發佈', '待發佈', '已下架'], i),
    createAt: daysAgo(i),
  }))

export const createNewsletters = () =>
  Array.from({ length: 12 }, (_, i) => ({
    newsLetterId: i + 1,
    newsletterId: i + 1,
    title: `電子報第 ${i + 1} 期`,
    summary: '本期精選領養與照護資訊',
    content: '<p>這是電子報內容</p>',
    category: pick(['最新消息', '活動公告', '照護小知識'], i),
    status: pick(['已發送', '預約發送', '草稿', '已下架'], i),
    image: '',
    note: '',
    publishDate: daysAgo(i * 3),
  }))

export const createQas = () =>
  Array.from({ length: 13 }, (_, i) => ({
    qaid: i + 1,
    userId: i + 1,
    questionType: pick(['帳號問題', '領養流程', '遊戲相關', '其他'], i),
    questionDate: daysAgo(i),
    chiefComplaint: `使用上遇到問題 ${i + 1}`,
    subject: `使用上遇到問題 ${i + 1}`,
    chatContent: '請問該如何處理？謝謝。',
    csname: i % 2 ? '客服小美' : '',
    replyContent: i % 2 ? '已為您處理，請再確認。' : '',
    replyDate: i % 2 ? daysAgo(i - 1 > 0 ? i - 1 : 0) : '',
    note: pick(['追蹤中', '已結案', ''], i),
    score: i % 2 ? (i % 5) + 1 : null,
  }))

export const createLineMessages = () =>
  Array.from({ length: 12 }, (_, i) => ({
    id: i + 1,
    userId: 100 + i,
    chatContent: `LINE 訊息 ${i + 1}：請問可以領養嗎？`,
    chatDate: daysAgo(i),
    status: i % 3 === 0 ? '已回覆' : '未回覆',
  }))
