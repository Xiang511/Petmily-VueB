// Pet 系統路由：寵物、領養、護照、走失
export default [
  {
    path: 'pet',
    name: 'admin-petlist',
    component: () => import('@/views/Pet/PetList.vue'),
    meta: {
      title: '寵物資訊 | PawsPort',
    },
  },
  {
    path: 'pet/create',
    name: 'admin-petcreate',
    component: () => import('@/views/Pet/PetCreate.vue'),
    meta: {
      title: '新增寵物資料 | PawsPort',
    },
  },
  {
    path: 'pet/edit/:id',
    name: 'admin-petedit',
    component: () => import('@/views/Pet/PetEdit.vue'),
    meta: {
      title: '修改寵物資料 | PawsPort',
    },
  },
  {
    path: 'adoption',
    name: 'admin-adoptionlist',
    component: () => import('@/views/Pet/AdoptList.vue'),
    meta: {
      title: '領養記錄 | PawsPort',
    },
  },
  {
    path: 'adoption/create',
    name: 'admin-adoptcreate',
    component: () => import('@/views/Pet/AdoptCreate.vue'),
    meta: {
      title: '新增領養紀錄 | PawsPort',
    },
  },
  {
    path: 'adoption/edit/:id',
    name: 'admin-adoptedit',
    component: () => import('@/views/Pet/AdoptEdit.vue'),
    meta: {
      title: '修改領養紀錄 | PawsPort',
    },
  },
  {
    path: 'passport',
    name: 'admin-passportlist',
    component: () => import('@/views/Pet/PassportList.vue'),
    meta: {
      title: '寵物健康護照 | PawsPort',
    },
  },
  {
    path: 'passport/detail/:id',
    name: 'admin-passportdetails',
    component: () => import('@/views/Pet/PassportDetails.vue'),
    meta: {
      title: '健康護照詳情 | PawsPort',
    },
  },
  {
    path: 'passport/create',
    name: 'admin-passportcreate',
    component: () => import('@/views/Pet/PassportCreate.vue'),
    meta: {
      title: '新增健康護照 | PawsPort',
    },
  },
  {
    path: 'passport/edit/:id',
    name: 'admin-passportedit',
    component: () => import('@/views/Pet/PassportEdit.vue'),
    meta: {
      title: '修改健康護照 | PawsPort',
    },
  },
  {
    path: 'missingreport',
    name: 'admin-missinglist',
    component: () => import('@/views/Pet/MissingList.vue'),
    meta: {
      title: '寵物走失紀錄 | PawsPort',
    },
  },
  {
    path: 'missingreport/create',
    name: 'admin-missingcreate',
    component: () => import('@/views/Pet/MissingCreate.vue'),
    meta: {
      title: '新增走失紀錄 | PawsPort',
    },
  },
  {
    path: 'missingreport/edit/:id',
    name: 'admin-missingedit',
    component: () => import('@/views/Pet/MissingEdit.vue'),
    meta: {
      title: '修改走失紀錄 | PawsPort',
    },
  },
]
