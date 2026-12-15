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
const currentPageTitle = ref('領養紀錄一覽')

// 麵包屑：首頁 > 領養紀錄
const breadcrumbItems = ref([
  { name: '首頁', route: '/dashboard' },
  { name: '領養紀錄', route: '' },
])

// --- 狀態定義 ---
const allRecords = ref([]) // 存放 API 回傳的原始資料
const keyword = ref('') // 搜尋關鍵字
const loading = ref(false) // 載入狀態

// --- 分頁狀態 ---
const currentPage = ref(1)
const pageSize = ref(10)

// --- API 請求方法 ---
const fetchRecords = async () => {
  loading.value = true
  try {
    // 請根據你的 API Controller 路由調整路徑
    const response = await request.get('/AdoptionRecord', {
      params: { keyword: keyword.value },
    })

    allRecords.value = response.data || []
    currentPage.value = 1 // 搜尋後回到第一頁
  } catch (error) {
    console.error('取得領養紀錄失敗:', error)
    notifyError(error, '無法取得資料，請確認後端 API 是否啟動')
  } finally {
    loading.value = false
  }
}

// --- 刪除方法 ---
const deleteRecord = async (id) => {
  if (!(await confirm('確定要刪除這筆領養紀錄嗎?', { danger: true, confirmText: '刪除' }))) return

  try {
    await request.patch(`/AdoptionRecord/${id}`)
    notify.success('刪除成功')
    fetchRecords() // 刷新列表
  } catch (error) {
    console.error('刪除失敗:', error)
    notifyError(error, '刪除失敗')
  }
}

// --- 前端分頁邏輯 ---
const totalPages = computed(() => Math.ceil(allRecords.value.length / pageSize.value))
const paginatedRecords = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return allRecords.value.slice(start, end)
})

// --- 日期格式化工具 (處理 API 回傳的 ISO 字串) ---
const formatDate = (dateString) => {
  if (!dateString) return '---'
  return dateString.split('T')[0]
}

// --- 路由跳轉 ---
const goToCreate = () => router.push({ name: 'admin-adoptcreate' })
const goToEdit = (id) => router.push({ name: 'admin-adoptedit', params: { id } })

onMounted(fetchRecords)
</script>

<template>
  <PageBreadcrumb :pageTitle="currentPageTitle" :items="breadcrumbItems" />

  <div
    class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
    <CardHeader title="領養紀錄列表" subtitle="預設顯示10筆資料">
      <div class="flex gap-2">
        <input
          v-model="keyword"
          type="text"
          placeholder="搜尋名稱或關鍵字..."
          class="shadow-theme-xs focus:border-brand-300 focus:ring-brand-500/10 h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 placeholder:text-gray-400 focus:ring-3 focus:outline-hidden sm:w-[300px] dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30"
          @keyup.enter="fetchRecords" />
        <BaseButton variant="info" class="h-11" @click="fetchRecords">查詢</BaseButton>
      </div>
      <BaseButton icon class="h-11 w-11" @click="goToCreate" title="新增領養紀錄">
        <Plus class="h-5 w-5" />
      </BaseButton>
    </CardHeader>

    <div class="overflow-x-auto">
      <table class="w-full table-auto text-left">
        <thead class="bg-gray-50 dark:bg-gray-800">
          <tr class="border-b dark:border-gray-700">
            <th class="px-4 py-3 font-medium text-gray-700 dark:text-white">ID</th>
            <th class="px-4 py-3 font-medium text-gray-700 dark:text-white">領養人名稱</th>
            <th class="px-4 py-3 font-medium text-gray-700 dark:text-white">寵物ID</th>
            <th class="px-4 py-3 font-medium text-gray-700 dark:text-white">申請日期</th>
            <th class="px-4 py-3 font-medium text-gray-700 dark:text-white">領養日期</th>
            <th class="px-4 py-3 font-medium text-gray-700 dark:text-white">狀態</th>
            <th class="py-3 pr-0 pl-4 text-right font-medium text-gray-700 dark:text-white">
              操作
            </th>
          </tr>
        </thead>
        <tbody v-if="!loading">
          <tr
            v-for="item in paginatedRecords"
            :key="item.adoptionId"
            class="border-b hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-white/[0.02]">
            <td class="px-4 py-4 text-sm">{{ item.adoptionId }}</td>
            <td class="px-4 py-4 text-sm font-medium">{{ item.name }}</td>
            <td class="px-4 py-4 text-sm">{{ item.petId }}</td>
            <td class="px-4 py-4 text-sm">{{ formatDate(item.applyDate) }}</td>
            <td class="px-4 py-4 text-sm">{{ formatDate(item.adoptDate) }}</td>
            <td class="px-4 py-4 text-sm">
              <BaseTag size="sm" :variant="item.status === '待審核' ? 'warning' : 'success'">
                {{ item.status }}
              </BaseTag>
            </td>
            <td class="py-4 pr-0 pl-4 text-right text-sm">
              <div class="flex items-center justify-end gap-2">
                <BaseButton variant="info" icon @click="goToEdit(item.adoptionId)">
                  <EditIcon />
                </BaseButton>
                <BaseButton variant="danger" icon @click="deleteRecord(item.adoptionId)">
                  <Trash2 />
                </BaseButton>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="loading" class="py-20 text-center text-gray-500">讀取中...</div>
      <div v-else-if="allRecords.length === 0" class="py-20 text-center text-gray-500">
        尚無領養紀錄
      </div>
    </div>

    <div class="mt-6 flex items-center justify-between">
      <p class="text-sm text-gray-600 dark:text-gray-400">
        顯示第 {{ (currentPage - 1) * pageSize + 1 }} 到
        {{ Math.min(currentPage * pageSize, allRecords.length) }} 筆，共 {{ allRecords.length }} 筆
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
