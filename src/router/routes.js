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
