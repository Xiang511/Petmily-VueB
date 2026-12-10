<script setup>
import ErrorState from '@/components/common/ErrorState.vue'
</script>

<template>
  <ErrorState
    tone="danger"
    code="403"
    title="權限不足"
    :description="'您的帳號沒有權限查看此頁面\n如需使用，請聯絡系統管理員開通權限'" />
</template>
