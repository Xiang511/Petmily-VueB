<script setup>
import { ref, onMounted } from 'vue'
import request from '@/api/axios'
import BaseButton from '@/components/base/ui/BaseButton.vue'
import { EditIcon, Trash2 } from 'lucide-vue-next'
import CardHeader from '@/components/common/CardHeader.vue'
import BaseTag from '@/components/base/ui/BaseTag.vue'

//存放文章的陣列
const Articles = ref([])

//取得文章資料
//async=表示這是非同步函式
//await=表示在取得資料前先不要讀下一行(先停在這裡)
const FetchArticles = async () => {
  //確認可以連後端api
  //data=後端傳來的資料包
  try {
    const response = await request.get('/Article')
    console.log('API 回傳資料結構：', response.data)
    Articles.value = response.data
  } catch (error) {
    console.error('無法取得文章：', error)
  }
}

//定義status
const StatusMap = {
  0: '草稿',
  1: '公開',
  2: '私人',
}
//狀態對應 BaseTag 的 variant（草稿=neutral、公開=success、私人=info）
const StatusVariantMap = {
  0: 'neutral',
  1: 'success',
  2: 'info',
}
const GetStatusVariant = (status) => {
  return StatusVariantMap[status] || 'neutral'
}
const GetStatusLabel = (status) => {
  return StatusMap[status] || '未知狀態'
}

//打開網頁就自動執行(取得文章資料)
onMounted(() => {
  FetchArticles()
})
</script>

<template>
  <div class="mb-6">
    <h2 class="text-xl font-semibold text-gray-800 dark:text-white/90">貼文管理</h2>
  </div>

  <div
    class="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
    <div class="px-5 pt-5">
      <CardHeader title="貼文列表" :subtitle="`共 ${Articles.length} 筆資料`" />
    </div>
    <div class="custom-scrollbar max-w-full overflow-x-auto">
      <table class="min-w-full">
        <thead>
          <tr class="border-b border-gray-200 dark:border-gray-700">
            <th class="w-1/12 px-5 py-3 text-left sm:px-6">
              <p class="text-theme-xs font-medium text-gray-500">首圖</p>
            </th>
            <th class="w-3/12 px-5 py-3 text-left sm:px-6">
              <p class="text-theme-xs font-medium text-gray-500">標題/作者</p>
            </th>
            <th class="w-2/12 px-5 py-3 text-left sm:px-6">
              <p class="text-theme-xs font-medium text-gray-500">發文日期</p>
            </th>
            <th class="w-2/12 px-5 py-3 text-left sm:px-6">
              <p class="text-theme-xs font-medium text-gray-500">狀態</p>
            </th>
            <th class="w-2/12 px-5 py-3 text-left sm:px-6">
              <p class="text-theme-xs font-medium text-gray-500">分類</p>
            </th>
            <th class="w-2/12 px-5 py-3 text-left sm:px-6">
              <p class="text-theme-xs font-medium text-gray-500">功能</p>
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
          <!-- 這裡統一使用小寫 article 變數名，避免混淆 -->
          <tr
            v-for="article in Articles"
            :key="article.articleId || article.articleid"
            class="border-t border-gray-100">
            <!-- 首圖 -->
            <td class="px-5 py-4 sm:px-6">
              <div class="flex items-center gap-3">
                <div
                  class="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-gray-100 text-lg">
                  🍕
                </div>
              </div>
            </td>

            <!-- 標題/作者 -->
            <td class="px-5 py-4 sm:px-6">
              <div>
                <span class="text-theme-sm block font-medium text-gray-800">
                  {{ article.title }}
                </span>
                <span class="text-theme-xs block text-gray-500">
                  {{ article.userName }}
                </span>
              </div>
            </td>

            <!-- 發文日期 -->
            <td class="px-5 py-4 sm:px-6">
              <p class="text-theme-sm text-gray-500">
                {{ new Date(article.createAt).toLocaleDateString() }}
              </p>
            </td>

            <!-- 狀態 -->
            <td class="px-5 py-4 sm:px-6">
              <BaseTag :variant="GetStatusVariant(article.status)" size="sm">
                {{ GetStatusLabel(article.status) }}
              </BaseTag>
            </td>

            <!-- 分類 -->
            <td class="px-5 py-4 sm:px-6">
              <p class="text-theme-sm text-gray-500">
                {{ article.categoryName }}
              </p>
            </td>

            <!-- 功能 -->
            <td class="px-5 py-4 sm:px-6">
              <div class="flex items-center gap-2">
                <BaseButton variant="info" icon title="編輯">
                  <EditIcon class="h-5 w-5" />
                </BaseButton>
                <BaseButton variant="danger" icon title="刪除">
                  <Trash2 class="h-5 w-5" />
                </BaseButton>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
/* Add any additional styles here if needed */
</style>
