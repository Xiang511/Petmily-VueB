<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'

import BaseButton from '@/components/base/ui/BaseButton.vue'

const props = defineProps({
  // 大號狀態碼，例如 404
  code: { type: String, default: '' },
  // 色調：info（品牌綠）、danger（紅）
  tone: { type: String, default: 'info' },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  // 使用者原本嘗試開啟的網址，有值才顯示
  path: { type: String, default: '' },
})

const router = useRouter()

// 有上一頁的歷史紀錄才顯示「回上一頁」，直接開網址進來時沒有可回去的頁面
const canGoBack = computed(() => !!window.history.state?.back)

const codeClass = computed(() =>
  props.tone === 'danger'
    ? 'text-error-600 dark:text-error-400'
    : 'text-brand-success-500 dark:text-brand-success-300',
)

const goBack = () => router.back()
const goHome = () => router.push('/')
</script>

<template>
  <!-- 放在 layout 內容區：高度扣掉 topnav 與內容區 padding，整塊置中、文字靠左 -->
  <div class="flex min-h-[calc(100vh-8rem)] items-center justify-center">
    <div class="flex w-full max-w-2xl flex-col gap-6 sm:flex-row sm:items-center sm:gap-10">
      <!-- 狀態碼：視覺重心，寬螢幕時右側加分隔線 -->
      <p
        v-if="code"
        class="shrink-0 text-7xl leading-none font-bold tracking-tight sm:border-r sm:border-gray-200 sm:pr-10 sm:text-9xl dark:sm:border-gray-800"
        :class="codeClass">
        {{ code }}
      </p>

      <div class="min-w-0">
        <h1 class="text-2xl font-semibold text-gray-800 dark:text-white/90">{{ title }}</h1>

        <p
          v-if="description"
          class="mt-3 max-w-md text-base leading-relaxed text-balance whitespace-pre-line text-gray-500 dark:text-gray-400">
          {{ description }}
        </p>

        <p
          v-if="path"
          class="mt-4 block w-fit max-w-full truncate rounded-lg border border-gray-200 bg-white px-3 py-2 font-mono text-sm text-gray-500 dark:border-gray-800 dark:bg-white/[0.03] dark:text-gray-400"
          :title="path">
          {{ path }}
        </p>

        <div class="mt-6 flex flex-col gap-3 sm:flex-row">
          <BaseButton class="w-full sm:w-auto" @click="goHome">返回首頁</BaseButton>
          <BaseButton v-if="canGoBack" variant="outline" class="w-full sm:w-auto" @click="goBack">
            回上一頁
          </BaseButton>
        </div>
      </div>
    </div>
  </div>
</template>
