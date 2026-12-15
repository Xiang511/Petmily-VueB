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
    mainImageUrl: '',
  }))

// 社群成員基本資料
export const createCommunityProfiles = () =>
  Array.from({ length: 12 }, (_, i) => ({
    profileId: i + 1,
    userName: `社群會員${i + 1}`,
    nickName: pick(['毛爸', '貓奴', '狗狗隊長', '柴柴媽'], i),
    postCount: (i * 7) % 30,
    commentCount: (i * 13) % 80,
    joinAt: daysAgo(i * 9),
  }))

// 社群違規名單
export const createCommunityViolations = () =>
  Array.from({ length: 8 }, (_, i) => ({
    violationId: i + 1,
    userName: `社群會員${i + 3}`,
    reason: pick(['廣告洗版', '不當言論', '重複發文'], i),
    status: pick(['停權中', '已解除', '警告'], i),
    createAt: daysAgo(i * 3),
  }))

// 社群權限
export const createCommunityPermissions = () =>
  Array.from({ length: 6 }, (_, i) => ({
    permissionId: i + 1,
    userName: `社群會員${i + 1}`,
    role: pick(['一般會員', '版主', '管理員'], i),
    canPost: i % 4 !== 3,
    canComment: i % 5 !== 4,
  }))
