<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import {
  User,
  MessageCircleMore,
  NotebookPen,
  Gamepad2Icon,
  UsersRound,
  Dog,
  Cat,
  Settings,
} from 'lucide-vue-next'

import {
  GridIcon,
  PieChartIcon,
  ChevronDownIcon,
  HorizontalDots,
} from '@/components/base/icons'

import { useSidebar } from '@/composables/useSidebar'
import SidebarWidget from './SidebarWidget.vue'

const route = useRoute()

const { isExpanded, isMobileOpen, isHovered, openSubmenu } = useSidebar()

const menuGroups = [
  {
    title: '選單',
    items: [
      {
        icon: UsersRound,
        name: '會員',
        subItems: [
          { name: '基本資料', path: '/dashboard/member' },
          { name: '違規名單', path: '/dashboard/Blocklist' },
          { name: '權限管理', path: '/dashboard/permissions' },
        ],
      },
      {
        icon: Dog,
        name: '寵物',
        subItems: [
          { name: '寵物資訊一覽', path: '/dashboard/pet', pro: false },
          { name: '寵物健康護照', path: '/dashboard/passport', pro: false },
          { name: '領養記錄一覽', path: '/dashboard/adoption', pro: false },
          { name: '寵物走失紀錄', path: '/dashboard/missingreport', pro: false },
        ],
      },
      {
        icon: Gamepad2Icon,
        name: '遊戲',
        subItems: [
          { name: '題庫管理', path: '/dashboard/questions', pro: false },
          { name: '玩家管理', path: '/dashboard/players', pro: false },
          { name: '商店管理', path: '/dashboard/shop', pro: false },
        ],
      },
      {
        icon: NotebookPen,
        name: '社群',
        subItems: [
          { name: '貼文管理', path: '/dashboard/article-list', pro: false },
          { name: '基本資料', path: '/dashboard/community-profile', pro: false },
          { name: '違規名單', path: '/dashboard/community-violation', pro: false },
          { name: '權限管理', path: '/dashboard/community-permissions', pro: false },
        ],
      },
      {
        icon: MessageCircleMore,
        name: '客服',
        subItems: [
          { name: '常見問題', path: '/dashboard/faq', pro: false },
          { name: 'QA記錄', path: '/dashboard/qa', pro: false },
          { name: '電子報', path: '/dashboard/enewsletter', pro: false },
          { name: 'LINE BOT', path: '/dashboard/linebot', pro: false },
        ],
      },
    ],
  },
  {
    title: '其他',
    items: [
      {
        icon: Settings,
        name: '系統設定',
        subItems: [
          { name: '登入活動', path: '/dashboard/log-activity', pro: false },
          // { name: 'Bar Chart', path: '/dashboard/bar-chart', pro: false },
        ],
      },
    ],
  },
]

const isActive = (path) => route.path === path

const toggleSubmenu = (groupIndex, itemIndex) => {
  const key = `${groupIndex}-${itemIndex}`
  openSubmenu.value = openSubmenu.value === key ? null : key
}

const isAnySubmenuRouteActive = computed(() => {
  return menuGroups.some((group) =>
    group.items.some(
      (item) => item.subItems && item.subItems.some((subItem) => isActive(subItem.path)),
    ),
  )
})

const isSubmenuOpen = (groupIndex, itemIndex) => {
  const key = `${groupIndex}-${itemIndex}`
  return (
    openSubmenu.value === key ||
    (isAnySubmenuRouteActive.value &&
      menuGroups[groupIndex].items[itemIndex].subItems?.some((subItem) => isActive(subItem.path)))
  )
}

const startTransition = (el) => {
  el.style.height = 'auto'
  const height = el.scrollHeight
  el.style.height = '0px'
  el.offsetHeight // force reflow
  el.style.height = height + 'px'
}

const endTransition = (el) => {
  el.style.height = ''
}
</script>

<template>
  <aside
    :class="[
      'fixed top-0 left-0 z-99999 mt-16 flex h-screen flex-col bg-brand-success-950 px-5 text-white transition-all duration-300 ease-in-out lg:mt-0 dark:border-r dark:border-gray-800 dark:bg-gray-900',
      {
        'lg:w-[290px]': isExpanded || isMobileOpen || isHovered,
        'lg:w-[90px]': !isExpanded && !isHovered,
        'w-[290px] translate-x-0': isMobileOpen,
        '-translate-x-full': !isMobileOpen,
        'lg:translate-x-0': true,
      },
    ]"
    @mouseenter="!isExpanded && (isHovered = true)"
    @mouseleave="isHovered = false">
    <div
      :class="[
        'border-brand-success-50/20 -mx-5 mb-6 flex h-[77px] shrink-0 items-center border-b px-5',
        !isExpanded && !isHovered ? 'lg:justify-center' : 'justify-start',
      ]">
      <router-link to="/dashboard" class="flex items-center gap-3">
        <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15">
          <Cat class="h-5 w-5 text-white" />
        </span>
        <span
          v-if="isExpanded || isHovered || isMobileOpen"
          class="inline-block text-xl font-bold text-white">
          Petmily
        </span>
      </router-link>
    </div>
    <div class="no-scrollbar flex flex-col overflow-y-auto duration-300 ease-linear">
      <nav class="mb-6">
        <div class="flex flex-col gap-4">
          <div v-for="(menuGroup, groupIndex) in menuGroups" :key="groupIndex">
            <h2
              :class="[
                'text-brand-success-100 mb-4 flex text-xs leading-[20px]',
                !isExpanded && !isHovered ? 'lg:justify-center' : 'justify-start',
              ]">
              <template v-if="isExpanded || isHovered || isMobileOpen">
                {{ menuGroup.title }}
              </template>
              <HorizontalDots v-else />
            </h2>
            <ul class="flex flex-col gap-4">
              <li v-for="(item, index) in menuGroup.items" :key="item.name">
                <button
                  v-if="item.subItems"
                  @click="toggleSubmenu(groupIndex, index)"
                  :class="[
                    'menu-item group w-full',
                    {
                      'menu-item-active': isSubmenuOpen(groupIndex, index),
                      'menu-item-inactive': !isSubmenuOpen(groupIndex, index),
                    },
                    !isExpanded && !isHovered ? 'lg:justify-center' : 'lg:justify-start',
                  ]">
                  <span
                    :class="[
                      isSubmenuOpen(groupIndex, index)
                        ? 'menu-item-icon-active'
                        : 'menu-item-icon-inactive',
                    ]">
                    <component :is="item.icon" />
                  </span>
                  <span v-if="isExpanded || isHovered || isMobileOpen" class="menu-item-text">
                    {{ item.name }}
                  </span>
                  <ChevronDownIcon
                    v-if="isExpanded || isHovered || isMobileOpen"
                    :class="[
                      'ml-auto h-5 w-5 transition-transform duration-200',
                      {
                        'rotate-180 text-white': isSubmenuOpen(groupIndex, index),
                      },
                    ]" />
                </button>
                <router-link
                  v-else-if="item.path"
                  :to="item.path"
                  :class="[
                    'menu-item group',
                    {
                      'menu-item-active': isActive(item.path),
                      'menu-item-inactive': !isActive(item.path),
                    },
                  ]">
                  <span
                    :class="[
                      isActive(item.path) ? 'menu-item-icon-active' : 'menu-item-icon-inactive',
                    ]">
                    <component :is="item.icon" />
                  </span>
                  <span v-if="isExpanded || isHovered || isMobileOpen" class="menu-item-text">
                    {{ item.name }}
                  </span>
                </router-link>
                <transition
                  @enter="startTransition"
                  @after-enter="endTransition"
                  @before-leave="startTransition"
                  @after-leave="endTransition">
                  <div
                    v-show="
                      isSubmenuOpen(groupIndex, index) && (isExpanded || isHovered || isMobileOpen)
                    ">
                    <ul class="mt-2 ml-9 space-y-1">
                      <li v-for="subItem in item.subItems" :key="subItem.name">
                        <router-link
                          :to="subItem.path"
                          :class="[
                            'menu-dropdown-item',
                            {
                              'menu-dropdown-item-active': isActive(subItem.path),
                              'menu-dropdown-item-inactive': !isActive(subItem.path),
                            },
                          ]">
                          {{ subItem.name }}
                          <span class="ml-auto flex items-center gap-1">
                            <span
                              v-if="subItem.new"
                              :class="[
                                'menu-dropdown-badge',
                                {
                                  'menu-dropdown-badge-active': isActive(subItem.path),
                                  'menu-dropdown-badge-inactive': !isActive(subItem.path),
                                },
                              ]">
                              new
                            </span>
                            <span
                              v-if="subItem.pro"
                              :class="[
                                'menu-dropdown-badge',
                                {
                                  'menu-dropdown-badge-active': isActive(subItem.path),
                                  'menu-dropdown-badge-inactive': !isActive(subItem.path),
                                },
                              ]">
                              pro
                            </span>
                          </span>
                        </router-link>
                      </li>
                    </ul>
                  </div>
                </transition>
              </li>
            </ul>
          </div>
        </div>
      </nav>
      <!-- <SidebarWidget v-if="isExpanded || isHovered || isMobileOpen" /> -->
    </div>
  </aside>
</template>
