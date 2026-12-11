<script setup>
const props = defineProps({
  pageTitle: {
    type: String,
    required: true,
  },
})
</script>

<template>
  <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
    <h2 class="text-xl font-semibold text-gray-800 dark:text-white/90">
      {{ pageTitle }}
    </h2>
  </div>
</template>
