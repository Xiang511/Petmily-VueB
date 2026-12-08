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
    // 全局 404：後台專案只有後台頁面，一律導向後台 404
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      redirect: '/dashboard/error-404',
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
