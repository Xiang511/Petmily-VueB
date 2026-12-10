import { createRouter, createWebHistory } from 'vue-router'

import { useAuthStore } from '@/stores/auth'

import authRoutes from './modules/auth'
import errorRoutes from './modules/errors'
import petRoutes from './modules/pet'
import memberRoutes from './modules/member'
import gameRoutes from './modules/game'
import communityRoutes from './modules/community'
import supportRoutes from './modules/support'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'admin-home',
      redirect: '/dashboard',
    },
    ...authRoutes,
    {
      path: '/dashboard',
      name: 'admin-dashboard',
      component: () => import('@/layouts/default.vue'),
      children: [...errorRoutes, ...petRoutes, ...memberRoutes,...gameRoutes,...communityRoutes,...supportRoutes],
    },
    // 全局 404：直接在後台 layout 內顯示 404，保留使用者原本的網址（不 redirect）
    {
      path: '/:pathMatch(.*)*',
      component: () => import('@/layouts/default.vue'),
      children: [
        {
          path: '',
          name: 'not-found',
          component: () => import('@/views/Errors/FourZeroFour.vue'),
          meta: { title: '404 找不到頁面' },
        },
      ],
    },
  ],
})

// 不需登入即可瀏覽的頁面（登入、註冊）
const publicPaths = ['/dashboard/login', '/signup']

router.beforeEach(async (to) => {
  const authStore = useAuthStore()

  // 設置頁面標題
  if (to.meta.title) {
    document.title = to.meta.title
  }

  // 除了登入、註冊頁以外都需要登入
  // 登入狀態以後端 /Auth/me 的結果為準，這裡先等它確認完成
  if (!publicPaths.includes(to.path)) {
    await authStore.initAuth()
    if (!authStore.isLoggedIn) {
      return '/dashboard/login'
    }
  }

  return true
})

export default router
