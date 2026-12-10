<script setup>
import { computed } from 'vue'

/**
 * 共用標籤元件（狀態徽章）
 * - variant：success / info / warning / danger / neutral
 * - size：sm / md
 */
const props = defineProps({
  variant: {
    type: String,
    default: 'neutral',
    validator: (v) => ['success', 'info', 'warning', 'danger', 'neutral'].includes(v),
  },
  size: {
    type: String,
    default: 'md',
    validator: (v) => ['sm', 'md'].includes(v),
  },
})

const variantClass = {
  success:
    'bg-brand-success-500/15 text-brand-success-700 dark:bg-brand-success-500/15 dark:text-brand-success-300',
  info: 'bg-brand-info-500/15 text-brand-info-700 dark:bg-brand-info-500/15 dark:text-brand-info-300',
  warning:
    'bg-brand-warning-500/25 text-warning-700 dark:bg-brand-warning-500/15 dark:text-brand-warning-300',
  danger: 'bg-error-500/10 text-error-600 dark:bg-brand-error-500/15 dark:text-brand-error-300',
  neutral: 'bg-gray-100 text-gray-600 dark:bg-white/5 dark:text-gray-400',
}
const sizeClass = { sm: 'px-2.5 py-0.5 text-xs', md: 'px-3 py-1 text-sm' }

const classes = computed(() => [
  'inline-flex items-center gap-1 rounded-full font-medium whitespace-nowrap',
  variantClass[props.variant],
  sizeClass[props.size],
])
</script>

<template>
  <span :class="classes"><slot /></span>
</template>
