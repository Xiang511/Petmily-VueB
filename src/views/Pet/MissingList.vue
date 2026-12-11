<script setup>
import BaseTag from '@/components/base/ui/BaseTag.vue'
import BaseButton from '@/components/base/ui/BaseButton.vue'
import CardHeader from '@/components/common/CardHeader.vue'
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import request from '@/api/axios'
import PageBreadcrumb from '@/components/Pet/PageBreadcrumb.vue'
import { EditIcon, Trash2, FileText, Plus } from 'lucide-vue-next'
import { notify, notifyError } from '@/composables/useNotify'
import { confirm } from '@/composables/useConfirm'

const router = useRouter()
const currentPageTitle = ref('走失列表')

// 麵包屑
const breadcrumbItems = ref([
  { name: '首頁', route: '/dashboard' },
  { name: '走失列表', route: '' },
])

// --- 狀態定義 ---
const allReports = ref([]) // 原始資料
const keyword = ref('') // 搜尋關鍵字
const loading = ref(false) // 載入狀態

// --- 分頁狀態 ---
const currentPage = ref(1)
const pageSize = ref(10)

// --- API 請求方法 ---
const fetchReports = async () => {
  loading.value = true
  try {
    // 假設後端 API 為 /api/MissingReports
    const response = await request.get('/MissingReports', {
      params: { keyword: keyword.value },
    })

    allReports.value = response.data || []
    currentPage.value = 1
  } catch (error) {
    console.error('取得走失列表失敗:', error)
    notifyError(error, '無法取得資料')
  } finally {
    loading.value = false
  }
}

// --- 刪除方法 ---
const deleteReport = async (id) => {
  if (!(await confirm('確定要刪除這筆走失報告嗎?', { danger: true, confirmText: '刪除' }))) return

  try {
    await request.patch(`/MissingReports/${id}`)
    notify.success('刪除成功')
    fetchReports()
  } catch (error) {
    console.error('刪除失敗:', error)
    notifyError(error, '刪除失敗')
  }
}

// --- 前端分頁與序號計算 ---
const totalPages = computed(() => Math.ceil(allReports.value.length / pageSize.value))
const paginatedReports = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return allReports.value.slice(start, end)
})

// --- 日期格式化 ---
const formatDate = (dateString) => {
  if (!dateString) return '---'
  return dateString.split('T')[0]
}

// --- 跳轉 ---
const goToCreate = () => router.push({ name: 'admin-missingcreate' })
const goToEdit = (id) => router.push({ name: 'admin-missingedit', params: { id } })

onMounted(fetchReports)
</script>

<template>
  <PageBreadcrumb :pageTitle="currentPageTitle" :items="breadcrumbItems" />

  <div
    class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
    <CardHeader title="走失紀錄列表" subtitle="預設顯示10筆資料">
      <div class="flex gap-2">
        <input
          v-model="keyword"
          type="text"
          placeholder="搜尋名稱或地點..."
          class="shadow-theme-xs focus:border-brand-300 focus:ring-brand-500/10 h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 placeholder:text-gray-400 focus:ring-3 focus:outline-hidden sm:w-[300px] dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30"
          @keyup.enter="fetchReports" />
        <BaseButton variant="info" class="h-11" @click="fetchReports">查詢</BaseButton>
      </div>
      <BaseButton icon class="h-11 w-11" @click="goToCreate" title="新增走失資料">
        <Plus class="h-5 w-5" />
      </BaseButton>
    </CardHeader>

    <div class="overflow-x-auto">
      <table class="w-full table-auto text-left">
        <thead class="bg-gray-50 dark:bg-gray-800">
          <tr class="border-b dark:border-gray-700">
            <th class="px-4 py-3 font-medium text-gray-700 dark:text-white">序</th>
            <th class="px-4 py-3 font-medium text-gray-700 dark:text-white">寵物名稱</th>
            <th class="px-4 py-3 font-medium text-gray-700 dark:text-white">走失日期</th>
            <th class="px-4 py-3 font-medium text-gray-700 dark:text-white">地點</th>
            <th class="px-4 py-3 font-medium text-gray-700 dark:text-white">座標 (Lat, Lng)</th>
            <th class="px-4 py-3 font-medium text-gray-700 dark:text-white">狀態</th>
            <th class="py-3 pr-0 pl-4 text-right font-medium text-gray-700 dark:text-white">
              操作
            </th>
          </tr>
        </thead>
        <tbody v-if="!loading">
          <tr
            v-for="(item, index) in paginatedReports"
            :key="item.reportId"
            class="border-b hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-white/[0.02]">
            <td class="px-4 py-4 text-sm">
              {{ (currentPage - 1) * pageSize + index + 1 }}
            </td>
            <td class="px-4 py-4 text-sm font-medium text-gray-800 dark:text-white">
              {{ item.name }} (ID: {{ item.petId }})
            </td>
            <td class="px-4 py-4 text-sm">{{ formatDate(item.lastSeenDate) }}</td>
            <td class="px-4 py-4 text-sm">{{ item.lostLocation }}</td>
            <td class="px-4 py-4 text-xs text-gray-500">
              {{ item.lastSeenLat?.toFixed(4) }}, {{ item.lastSeenLng?.toFixed(4) }}
            </td>
            <td class="px-4 py-4 text-sm">
              <BaseTag size="sm" :variant="item.isActive ? 'danger' : 'success'">
                {{ item.isActive ? '尋找中' : '已結案' }}
              </BaseTag>
            </td>
            <td class="py-4 pr-0 pl-4 text-right text-sm">
              <div class="flex items-center justify-end gap-2">
                <BaseButton variant="info" icon @click="goToEdit(item.reportId)">
                  <EditIcon />
                </BaseButton>
                <BaseButton variant="danger" icon @click="deleteReport(item.reportId)">
                  <Trash2 />
                </BaseButton>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="loading" class="py-20 text-center text-gray-500">讀取中...</div>
      <div v-else-if="allReports.length === 0" class="py-20 text-center text-gray-500">
        尚無走失紀錄
      </div>
    </div>

    <div class="mt-6 flex items-center justify-between">
      <p class="text-sm text-gray-600 dark:text-gray-400">
        顯示第 {{ (currentPage - 1) * pageSize + 1 }} 到
        {{ Math.min(currentPage * pageSize, allReports.length) }} 筆
      </p>
      <div class="flex gap-2">
        <BaseButton
          variant="outline"
          size="sm"
          :disabled="currentPage === 1"
          @click="currentPage--">
          上一頁
        </BaseButton>
        <BaseButton
          variant="outline"
          size="sm"
          :disabled="currentPage === totalPages"
          @click="currentPage++">
          下一頁
        </BaseButton>
      </div>
    </div>
  </div>
</template>
