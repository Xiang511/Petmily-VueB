<script setup>
import { useRoute } from 'vue-router'

import ErrorState from '@/components/common/ErrorState.vue'

const route = useRoute()
</script>

<template>
  <ErrorState
    code="404"
    title="找不到頁面"
    :description="'您輸入的網址不存在，或頁面已被移動、刪除\n請確認網址是否正確，或回到首頁繼續操作'"
    :path="route.fullPath" />
</template>
