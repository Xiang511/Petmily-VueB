// 客服系統路由（常見問題、Q&A 記錄、電子報、Line Bot）
export default [
  {
    path: 'faq',
    name: 'admin-faqlist',
    component: () => import('@/views/Support/FaqList.vue'),
    meta: {
      title: '常見問題 | PawsPort',
    },
  },
  {
    path: 'qa',
    name: 'admin-qalist',
    component: () => import('@/views/Support/QAList.vue'),
    meta: {
      title: 'Q&A記錄 | PawsPort',
    },
  },
  {
    path: 'enewsletter',
    name: 'admin-enewsletterlist',
    component: () => import('@/views/Support/ENewsletterList.vue'),
    meta: {
      title: '電子報專區 | PawsPort',
    },
  },
  {
    path: 'linebot',
    name: 'admin-linebotlist',
    component: () => import('@/views/Support/LineBotList.vue'),
    meta: {
      title: 'Line Bot | PawsPort',
    },
  },
]
