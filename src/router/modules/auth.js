// 登入、註冊路由（不需登入即可瀏覽）
export default [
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
]
