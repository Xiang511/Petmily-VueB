<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import request from '@/api/axios'
import { notify, notifyError } from '@/composables/useNotify'
import { confirm } from '@/composables/useConfirm'
import { EditIcon, Trash2, ChevronDown } from 'lucide-vue-next'
import BaseButton from '@/components/base/ui/BaseButton.vue'
import CardHeader from '@/components/common/CardHeader.vue'
import BaseTag from '@/components/base/ui/BaseTag.vue'

const PAGE_SIZE = 10

// 存放文章的陣列
const articles = ref([])
const isLoading = ref(false)

// 搜尋、狀態篩選與分頁
const keyword = ref('')
const statusFilter = ref('')
const currentPage = ref(1)

// 取得文章資料
const fetchArticles = async () => {
  isLoading.value = true
  try {
    const response = await request.get('/Article')
    articles.value = response.data
  } catch (error) {
    notifyError(error, '無法取得文章')
  } finally {
    isLoading.value = false
  }
}

// 定義 status
const statusMap = {
  0: '草稿',
  1: '公開',
  2: '私人',
}
// 狀態對應 BaseTag 的 variant（草稿=neutral、公開=success、私人=info）
const statusVariantMap = {
  0: 'neutral',
  1: 'success',
  2: 'info',
}
const getStatusVariant = (status) => statusVariantMap[status] || 'neutral'
const getStatusLabel = (status) => statusMap[status] || '未知狀態'

// 統一顯示為台灣日期格式 YYYY/MM/DD
const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('zh-TW', {
    timeZone: 'Asia/Taipei',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
}

// 篩選後的清單（標題、作者、分類包含關鍵字，且符合狀態）
const filteredArticles = computed(() => {
  const k = keyword.value.trim().toLowerCase()
  return articles.value.filter((a) => {
    const matchStatus = statusFilter.value === '' || String(a.status) === statusFilter.value
    const matchKeyword =
      !k ||
      [a.title, a.userName, a.categoryName].some((v) =>
        String(v ?? '')
          .toLowerCase()
          .includes(k),
      )
    return matchStatus && matchKeyword
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredArticles.value.length / PAGE_SIZE)))
const pagedArticles = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE
  return filteredArticles.value.slice(start, start + PAGE_SIZE)
})

// 篩選條件改變時回到第一頁
watch([keyword, statusFilter], () => {
  currentPage.value = 1
})

const changePage = (page) => {
  if (page >= 1 && page <= totalPages.value) currentPage.value = page
}

const getArticleId = (article) => article.articleId || article.articleid

// 編輯功能尚未實作，先提示
const handleEdit = () => {
  notify.info('編輯功能開發中')
}

// 刪除文章：確認後呼叫 API，成功後從清單移除
const handleDelete = async (article) => {
  const ok = await confirm(`確定要刪除「${article.title}」嗎？`, {
    title: '刪除貼文',
    confirmText: '刪除',
    danger: true,
  })
  if (!ok) return
  try {
    await request.patch(`/Article/${getArticleId(article)}`)
    articles.value = articles.value.filter((a) => getArticleId(a) !== getArticleId(article))
    if (currentPage.value > totalPages.value) currentPage.value = totalPages.value
    notify.success('已刪除貼文')
  } catch (error) {
    notifyError(error, '刪除失敗')
  }
}

// 打開網頁就自動執行(取得文章資料)
onMounted(fetchArticles)
</script>

<template>
  <div class="mb-6">
    <h2 class="text-xl font-semibold text-gray-800 dark:text-white/90">貼文管理</h2>
  </div>

  <div
    class="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
    <div class="px-5 pt-5">
      <CardHeader title="貼文列表" :subtitle="`共 ${filteredArticles.length} 筆資料`">
        <input
          v-model="keyword"
          type="text"
          placeholder="搜尋標題、作者或分類"
          class="shadow-theme-xs focus:border-brand-300 focus:ring-brand-500/10 h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 placeholder:text-gray-400 focus:ring-3 focus:outline-hidden sm:w-[300px] dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30" />
        <span class="relative block">
          <select
            v-model="statusFilter"
            aria-label="貼文狀態"
            class="shadow-theme-xs focus:border-brand-300 focus:ring-brand-500/10 h-11 w-36 appearance-none rounded-lg border border-gray-300 bg-white pr-10 pl-4 text-sm text-gray-800 focus:ring-3 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white/90">
            <option value="">全部狀態</option>
            <option v-for="(label, value) in statusMap" :key="value" :value="value">
              {{ label }}
            </option>
          </select>
          <ChevronDown
            class="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-gray-500 dark:text-gray-400" />
        </span>
      </CardHeader>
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
            <th class="w-2/12 py-3 pr-5 pl-5 text-right sm:pl-6">
              <p class="text-theme-xs font-medium text-gray-500">功能</p>
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
          <tr v-if="isLoading">
            <td colspan="6" class="py-8 text-center text-gray-500">資料載入中...</td>
          </tr>
          <tr v-else-if="pagedArticles.length === 0">
            <td colspan="6" class="py-8 text-center text-gray-500">目前沒有符合的貼文</td>
          </tr>
          <tr
            v-for="article in pagedArticles"
            :key="getArticleId(article)"
            class="border-t border-gray-100">
            <!-- 首圖 -->
            <td class="px-5 py-4 sm:px-6">
              <div class="flex items-center gap-3">
                <div
                  class="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-gray-100 text-lg">
                  <img
                    v-if="article.mainImageUrl"
                    :src="article.mainImageUrl"
                    :alt="article.title"
                    class="h-full w-full object-cover" />
                  <span v-else>🍕</span>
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
                {{ formatDate(article.createAt) }}
              </p>
            </td>

            <!-- 狀態 -->
            <td class="px-5 py-4 sm:px-6">
              <BaseTag :variant="getStatusVariant(article.status)" size="sm">
                {{ getStatusLabel(article.status) }}
              </BaseTag>
            </td>

            <!-- 分類 -->
            <td class="px-5 py-4 sm:px-6">
              <p class="text-theme-sm text-gray-500">
                {{ article.categoryName }}
              </p>
            </td>

            <!-- 功能 -->
            <td class="py-4 pr-5 pl-5 text-right sm:pl-6">
              <div class="flex items-center justify-end gap-2">
                <BaseButton variant="info" icon title="編輯" @click="handleEdit">
                  <EditIcon class="h-5 w-5" />
                </BaseButton>
                <BaseButton variant="danger" icon title="刪除" @click="handleDelete(article)">
                  <Trash2 class="h-5 w-5" />
                </BaseButton>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 分頁 -->
    <div
      class="flex items-center justify-between border-t border-gray-200 px-5 py-4 sm:px-6 dark:border-gray-700">
      <span class="text-theme-sm text-gray-500">
        目前顯示第
        <span class="font-medium">{{ currentPage }}</span>
        頁，共
        <span class="font-medium">{{ totalPages }}</span>
        頁
      </span>
      <div class="flex gap-2">
        <BaseButton
          variant="outline"
          size="sm"
          :disabled="currentPage === 1"
          @click="changePage(currentPage - 1)">
          上一頁
        </BaseButton>
        <BaseButton
          variant="outline"
          size="sm"
          :disabled="currentPage === totalPages"
          @click="changePage(currentPage + 1)">
          下一頁
        </BaseButton>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Add any additional styles here if needed */
</style>
