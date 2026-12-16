<script setup>
import { ref, onMounted } from 'vue'
import request from '@/api/axios'
import { notifyError } from '@/composables/useNotify'
import CardHeader from '@/components/common/CardHeader.vue'

const rows = ref([])
const isLoading = ref(false)

// 取得資料（目前為 mock，後端 API 完成後再對接）
const fetchRows = async () => {
  isLoading.value = true
  try {
    const response = await request.get('/Community/permissions')
    rows.value = response.data
  } catch (error) {
    notifyError(error, '無法取得資料')
  } finally {
    isLoading.value = false
  }
}

onMounted(fetchRows)
</script>

<template>
  <div class="mb-6">
    <h2 class="text-xl font-semibold text-gray-800 dark:text-white/90">權限管理</h2>
  </div>

  <div
    class="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
    <div class="px-5 pt-5">
      <CardHeader title="權限列表" :subtitle="`共 ${rows.length} 筆資料`" />
    </div>
    <div class="custom-scrollbar max-w-full overflow-x-auto">
      <table class="min-w-full">
        <thead>
          <tr class="border-b border-gray-200 dark:border-gray-700">
            <th class="px-5 py-3 text-left sm:px-6">
              <p class="text-theme-xs font-medium text-gray-500">會員名稱</p>
            </th>
            <th class="px-5 py-3 text-left sm:px-6">
              <p class="text-theme-xs font-medium text-gray-500">角色</p>
            </th>
            <th class="px-5 py-3 text-left sm:px-6">
              <p class="text-theme-xs font-medium text-gray-500">發文權限</p>
            </th>
            <th class="px-5 py-3 text-left sm:px-6">
              <p class="text-theme-xs font-medium text-gray-500">留言權限</p>
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
          <tr v-if="isLoading">
            <td colspan="4" class="py-8 text-center text-gray-500">資料載入中...</td>
          </tr>
          <tr v-else-if="rows.length === 0">
            <td colspan="4" class="py-8 text-center text-gray-500">目前沒有資料</td>
          </tr>
          <tr v-for="row in rows" :key="row.permissionId" class="border-t border-gray-100">
            <td class="px-5 py-4 sm:px-6">
              <p class="text-theme-sm text-gray-500">{{ row.userName }}</p>
            </td>
            <td class="px-5 py-4 sm:px-6">
              <p class="text-theme-sm text-gray-500">{{ row.role }}</p>
            </td>
            <td class="px-5 py-4 sm:px-6">
              <p class="text-theme-sm text-gray-500">{{ row.canPost ? '允許' : '禁止' }}</p>
            </td>
            <td class="px-5 py-4 sm:px-6">
              <p class="text-theme-sm text-gray-500">{{ row.canComment ? '允許' : '禁止' }}</p>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
