// 會員管理路由（基本資料、違規名單、權限、登入活動），掛在 /dashboard 的 children 底下
export default [
  {
    path: '',
    name: 'admin-ecommerce',
    component: () => import('@/views/Member/MemberList.vue'),
    meta: {
      title: '儀表板 | Petmily',
    },
  },
  {
    path: 'member',
    name: 'admin-memberlist',
    component: () => import('@/views/Member/MemberList.vue'),
    meta: {
      title: '基本資料 | Petmily',
    },
  },
  {
    path: 'blocklist',
    name: 'admin-blocklist',
    component: () => import('@/views/Member/BlockList.vue'),
    meta: {
      title: '違規名單 | Petmily',
    },
  },
  {
    path: 'permissions',
    name: 'admin-permissions',
    component: () => import('@/views/Member/Permissions.vue'),
    meta: {
      title: '權限管理 | Petmily',
    },
  },
  {
    path: 'log-activity',
    name: 'admin-logactivity',
    component: () => import('@/views/Member/LogActivity.vue'),
    meta: {
      title: '登入活動 | Petmily',
    },
  },
]
