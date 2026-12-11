<script setup>
// 定義 Props
const props = defineProps({
  pageTitle: String,
  items: {
    type: Array,
    default: () => [],
  },
})
</script>

<template>
  <div class="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <h2 class="text-xl font-semibold text-gray-800 dark:text-white/90">
      {{ pageTitle }}
    </h2>
  </div>
</template>
