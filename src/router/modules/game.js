// 遊戲管理路由（題庫、玩家、商店），掛在 /dashboard 的 children 底下
export default [
  {
    path: 'questions',
    name: 'admin-questionlist',
    component: () => import('@/views/Game/QuestionList.vue'),
    meta: {
      title: '題庫管理 | PawsPort',
    },
  },
  {
    path: 'players',
    name: 'admin-playerlist',
    component: () => import('@/views/Game/PlayerList.vue'),
    meta: {
      title: '玩家管理 | PawsPort',
    },
  },
  {
    path: 'shop',
    name: 'admin-shoplist',
    component: () => import('@/views/Game/ShopList.vue'),
    meta: {
      title: '商店管理 | PawsPort',
    },
  },
]
