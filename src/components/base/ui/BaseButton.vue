<script setup>
import { computed } from 'vue'
import { Loader2 } from 'lucide-vue-next'

/**
 * 共用按鈕元件
 * - variant：primary / danger / info / outline / ghost
 * - size：sm / md / lg
 * - icon：僅放圖示的按鈕（方形內距）
 * - loading：顯示 spinner 並停用點擊
 * - block：寬度撐滿
 * 其餘屬性（@click、type、title 等）會自動透傳到 <button>
 */
const props = defineProps({
  variant: {
    type: String,
    default: 'primary',
    validator: (v) => ['primary', 'danger', 'info', 'outline', 'ghost'].includes(v),
  },
  size: {
    type: String,
    default: 'md',
    validator: (v) => ['sm', 'md', 'lg'].includes(v),
  },
  type: { type: String, default: 'button' },
  icon: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  block: { type: Boolean, default: false },
})

const base =
  'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all focus:outline-hidden disabled:cursor-not-allowed disabled:opacity-50 enabled:active:scale-95'

const variantClass = {
  primary: 'bg-brand-success-500 hover:bg-brand-success-600 shadow-theme-sm text-white',
  danger: 'bg-brand-error-500 hover:bg-brand-error-600 shadow-theme-sm text-white',
  info: 'bg-brand-info-500 hover:bg-brand-info-600 shadow-theme-sm text-white',
  outline:
    'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/3',
  ghost:
    'p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200',
}

// 一般按鈕尺寸；icon 模式使用方形內距
const sizeClass = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
}
const iconSizeClass = { sm: 'p-1.5', md: 'p-2.5', lg: 'p-3' }

const classes = computed(() => [
  base,
  variantClass[props.variant],
  // ghost 自帶 p-2，不再疊加尺寸內距
  props.variant === 'ghost' ? '' : props.icon ? iconSizeClass[props.size] : sizeClass[props.size],
  props.block ? 'w-full' : '',
])

const isDisabled = computed(() => props.disabled || props.loading)
</script>

<template>
  <button :type="type" :class="classes" :disabled="isDisabled" :aria-busy="loading || undefined">
    <Loader2 v-if="loading" class="size-4 animate-spin" />
    <slot />
  </button>
</template>
