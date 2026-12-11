<script setup>
/**
 * 卡片標題列：左側為列表名稱與副標題，右側（slot）放搜尋、新增等操作
 * 樣式沿用會員系統的表格標題列
 */
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
})
</script>

<template>
  <div class="mb-4 flex flex-wrap items-center justify-between gap-4">
    <div>
      <h3 class="py-2 text-left text-lg font-semibold text-gray-800 dark:text-white/90">
        {{ title }}
      </h3>
      <p v-if="subtitle" class="text-sm text-gray-500 dark:text-gray-400">{{ subtitle }}</p>
    </div>
    <div v-if="$slots.default" class="flex items-center gap-2">
      <slot />
    </div>
  </div>
</template>
