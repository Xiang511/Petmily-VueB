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
