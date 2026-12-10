// 錯誤頁路由，掛在 /dashboard 的 children 底下
export default [
  {
    path: 'error-404',
    name: 'admin-error-404',
    component: () => import('@/views/Errors/FourZeroFour.vue'),
    meta: {
      title: '404 找不到頁面',
    },
  },
  {
    path: 'error-403',
    name: 'admin-error-403',
    component: () => import('@/views/Errors/Forbidden.vue'),
    meta: {
      title: '403 權限不足',
    },
  },
]
