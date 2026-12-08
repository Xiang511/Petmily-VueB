// 社群管理路由（貼文管理），掛在 /dashboard 的 children 底下
export default [
  {
    path: 'article-list',
    name: 'admin-article',
    component: () => import('@/views/Community/ArticleList.vue'),
    meta: {
      title: '貼文管理 | PawsPort',
    },
  },
]
