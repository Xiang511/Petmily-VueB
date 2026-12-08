// 後台管理路由（第一階段：登入、版面與錯誤頁，其餘功能頁隨後陸續搬入）
export default [
  {
    path: '/',
    name: 'admin-home',
    redirect: '/dashboard',
  },
  {
    path: '/dashboard/login',
    name: 'admin-signin',
    component: () => import('@/views/Auth/Signin.vue'),
    meta: {
      title: 'Sign In',
    },
  },
  {
    path: '/signup',
    name: 'admin-signup',
    component: () => import('@/views/Auth/Signup.vue'),
    meta: {
      title: 'Sign Up',
    },
  },
  {
    path: '/dashboard',
    name: 'admin-dashboard',
    component: () => import('@/layouts/default.vue'),
    children: [
      {
        path: 'article-list',
        name: 'admin-article',
        component: () => import('@/views/Community/ArticleList.vue'),
        meta: {
          title: '貼文管理 | PawsPort',
        },
      },
      {
        path: 'error-404',
        name: 'admin-error-404',
        component: () => import('@/views/Errors/FourZeroFour.vue'),
        meta: {
          title: '404 Page',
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
    ],
  },
]
