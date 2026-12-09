<script setup>
import { RouterView, useRoute } from 'vue-router'

import ConfirmDialog from '@/components/base/ui/ConfirmDialog.vue'
import ToastContainer from '@/components/base/ui/ToastContainer.vue'

const route = useRoute()
</script>

<template>
  <RouterView :key="route.fullPath" />
  <!-- 全域提示與確認視窗，供 useNotify / useConfirm 使用 -->
  <ToastContainer />
  <ConfirmDialog />
</template>
