// 社群管理路由（貼文管理、基本資料、違規名單、權限管理），掛在 /dashboard 的 children 底下
export default [
  {
    path: 'article-list',
    name: 'admin-article',
    component: () => import('@/views/Community/ArticleList.vue'),
    meta: {
      title: '貼文管理 | PawsPort',
    },
  },
  {
    path: 'community-profile',
    name: 'admin-community-profile',
    component: () => import('@/views/Community/ProfileList.vue'),
    meta: {
      title: '社群基本資料 | PawsPort',
    },
  },
  {
    path: 'community-violation',
    name: 'admin-community-violation',
    component: () => import('@/views/Community/ViolationList.vue'),
    meta: {
      title: '社群違規名單 | PawsPort',
    },
  },
  {
    path: 'community-permissions',
    name: 'admin-community-permissions',
    component: () => import('@/views/Community/PermissionList.vue'),
    meta: {
      title: '社群權限管理 | PawsPort',
    },
  },
]
