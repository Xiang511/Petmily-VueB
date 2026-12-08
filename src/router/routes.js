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
        path: '',
        name: 'admin-ecommerce',
        component: () => import('@/views/Member/MemberList.vue'),
        meta: {
          title: '儀錶板 | PawsPort',
        },
      },
      {
        path: 'member',
        name: 'admin-memberlist',
        component: () => import('@/views/Member/MemberList.vue'),
        meta: {
          title: '基本資料 | PawsPort',
        },
      },
      {
        path: 'blocklist',
        name: 'admin-blocklist',
        component: () => import('@/views/Member/BlockList.vue'),
        meta: {
          title: '違規名單 | PawsPort',
        },
      },
      {
        path: 'permissions',
        name: 'admin-permissions',
        component: () => import('@/views/Member/Permissions.vue'),
        meta: {
          title: '權限管理 | PawsPort',
        },
      },
      {
        path: 'log-activity',
        name: 'admin-logactivity',
        component: () => import('@/views/Member/LogActivity.vue'),
        meta: {
          title: '登入活動 | PawsPort',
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
