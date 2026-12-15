<script setup>
import BaseTag from '@/components/base/ui/BaseTag.vue'
import { EditIcon, Trash2, FileText, Plus } from 'lucide-vue-next'
import BaseButton from '@/components/base/ui/BaseButton.vue'
import CardHeader from '@/components/common/CardHeader.vue'
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import request from '@/api/axios'
import PageBreadcrumb from '@/components/Pet/PageBreadcrumb.vue'
import { notify, notifyError } from '@/composables/useNotify'
import { confirm } from '@/composables/useConfirm'

const router = useRouter()
const currentPageTitle = ref('寵物健康護照')

// 麵包屑：首頁 > 寵物健康護照
const breadcrumbItems = ref([
  { name: '首頁', route: '/dashboard' },
  { name: '健康護照', route: '' },
])

// --- 狀態定義 ---
const passports = ref([])
const keyword = ref('')
const loading = ref(false)

// --- 分頁狀態 ---
const currentPage = ref(1)
const pageSize = ref(10)

// --- API 請求 ---
const fetchPassports = async () => {
  loading.value = true
  try {
    const response = await request.get('/PassPort', {
      params: { keyword: keyword.value },
    })

    passports.value = response.data || []
    currentPage.value = 1
  } catch (error) {
    console.error('取得護照列表失敗:', error)
    notifyError(error, '讀取資料發生錯誤')
  } finally {
    loading.value = false
  }
}

// --- 刪除方法 ---
const deletePassport = async (id) => {
  if (
    !(await confirm('確定要刪除這筆健康護照紀錄嗎？此動作不可撤回。', {
      danger: true,
      confirmText: '刪除',
    }))
  )
    return

  try {
    await request.patch(`/PassPort/${id}`)
    notify.success('刪除成功')
    fetchPassports()
  } catch (error) {
    console.error('刪除失敗:', error)
    notifyError(error, '刪除失敗，該紀錄可能已被引用')
  }
}

// --- 前端分頁邏輯 ---
const totalPages = computed(() => Math.ceil(passports.value.length / pageSize.value))
const paginatedPassports = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return passports.value.slice(start, end)
})

// --- 日期格式化 ---
const formatDate = (dateString) => {
  if (!dateString) return '---'
  return dateString.split('T')[0]
}

// --- 路由跳轉 ---
const goToCreate = () => router.push({ name: 'admin-passportcreate' })
const goToDetails = (id) => router.push({ name: 'admin-passportdetails', params: { id } })
const goToEdit = (id) => router.push({ name: 'admin-passportedit', params: { id } })

onMounted(fetchPassports)
</script>

<template>
  <PageBreadcrumb :pageTitle="currentPageTitle" :items="breadcrumbItems" />

  <div
    class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
    <CardHeader title="健康護照列表" subtitle="預設顯示10筆資料">
      <div class="flex gap-2">
        <input
          v-model="keyword"
          type="text"
          placeholder="搜尋寵物名稱或紀錄類型..."
          class="shadow-theme-xs focus:border-brand-300 focus:ring-brand-500/10 h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 placeholder:text-gray-400 focus:ring-3 focus:outline-hidden sm:w-[300px] dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30"
          @keyup.enter="fetchPassports" />
        <BaseButton variant="info" class="h-11" @click="fetchPassports">查詢</BaseButton>
      </div>
      <BaseButton icon class="h-11 w-11" @click="goToCreate" title="新增護照紀錄">
        <Plus class="h-5 w-5" />
      </BaseButton>
    </CardHeader>

    <div class="overflow-x-auto">
      <table class="w-full table-auto text-left">
        <thead class="bg-gray-50 dark:bg-gray-800">
          <tr class="border-b dark:border-gray-700">
            <th class="px-4 py-3 font-medium text-gray-700 dark:text-white">ID</th>
            <th class="px-4 py-3 font-medium text-gray-700 dark:text-white">寵物資訊</th>
            <th class="px-4 py-3 font-medium text-gray-700 dark:text-white">體重 (kg)</th>
            <th class="px-4 py-3 font-medium text-gray-700 dark:text-white">紀錄類型</th>
            <th class="px-4 py-3 font-medium text-gray-700 dark:text-white">紀錄日期</th>
            <th class="py-3 pr-0 pl-4 text-right font-medium text-gray-700 dark:text-white">
              操作
            </th>
          </tr>
        </thead>
        <tbody v-if="!loading">
          <tr
            v-for="item in paginatedPassports"
            :key="item.passportId"
            class="border-b hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-white/[0.02]">
            <td class="px-4 py-4 text-sm">{{ item.passportId }}</td>
            <td class="px-4 py-4">
              <div class="flex flex-col">
                <span class="text-sm font-medium text-gray-800 dark:text-white">
                  {{ item.name }}
                </span>
                <span class="text-xs text-gray-500">ID: {{ item.petId }}</span>
              </div>
            </td>
            <td class="px-4 py-4 text-sm">{{ item.weight || '---' }}</td>
            <td class="px-4 py-4 text-sm">
              <BaseTag size="sm" variant="info">
                {{ item.recordType }}
              </BaseTag>
            </td>
            <td class="px-4 py-4 text-sm">{{ formatDate(item.recordDate) }}</td>
            <td class="py-4 pr-0 pl-4 text-right text-sm">
              <div class="flex items-center justify-end gap-2">
                <BaseButton
                  variant="outline"
                  icon
                  title="詳情"
                  @click="goToDetails(item.passportId)">
                  <FileText class="h-5 w-5" />
                </BaseButton>
                <BaseButton variant="info" icon title="編輯" @click="goToEdit(item.passportId)">
                  <EditIcon class="h-5 w-5" />
                </BaseButton>
                <BaseButton
                  variant="danger"
                  icon
                  title="刪除"
                  @click="deletePassport(item.passportId)">
                  <Trash2 class="h-5 w-5" />
                </BaseButton>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="loading" class="py-20 text-center text-gray-500">讀取中...</div>
      <div v-else-if="passports.length === 0" class="py-20 text-center text-gray-500">
        尚無護照資料
      </div>
    </div>

    <div class="mt-6 flex items-center justify-between">
      <p class="text-sm text-gray-600 dark:text-gray-400">
        顯示第 {{ (currentPage - 1) * pageSize + 1 }} 到
        {{ Math.min(currentPage * pageSize, passports.length) }} 筆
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
