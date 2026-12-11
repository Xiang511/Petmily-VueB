<script setup>
import BaseButton from '@/components/base/ui/BaseButton.vue'
import CardHeader from '@/components/common/CardHeader.vue'
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
// 1. 引入自訂 axios 攔截器
import request from '@/api/axios'
import PageBreadcrumb from '@/components/Pet/PageBreadcrumb.vue'
import { EditIcon, Trash2, FileText, Plus } from 'lucide-vue-next'
import { notify, notifyError } from '@/composables/useNotify'
import { confirm } from '@/composables/useConfirm'

// --- 狀態定義 ---
const currentPageTitle = ref('寵物資料一覽表')
const breadcrumbItems = ref([
  { name: '首頁', route: '/dashboard' },
  { name: '寵物資料一覽表', route: '' }, // 當前頁面不需路由
])
const allPets = ref([]) // 存放 API 回傳的原始資料
const keyword = ref('') // 搜尋關鍵字
const loading = ref(false) // 載入狀態控制

// --- 分頁狀態 ---
const currentPage = ref(1)
const pageSize = ref(10)

const router = useRouter()

// --- API 請求方法 ---
const fetchPets = async () => {
  loading.value = true
  try {
    // Axios 自動處理 JSON 轉換，且支援 params 參數寫法
    // 假設你的 API 基礎路徑在專案中已設定好，或使用完整路徑
    const response = await request.get('/Pet', {
      params: { keyword: keyword.value },
    })

    // 攔截器已解包 { success, data, message }，response.data 即為寵物清單
    allPets.value = response.data || []
    currentPage.value = 1
  } catch (error) {
    // 業務失敗與 4xx/5xx 錯誤都會進到這裡
    console.error('取得資料失敗:', error.message)
    notifyError(error, '無法取得資料，請稍後再試')
  } finally {
    loading.value = false
  }
}

// --- 刪除方法 ---
const deletePet = async (id) => {
  if (!(await confirm('確定要刪除嗎?', { danger: true, confirmText: '刪除' }))) return

  try {
    // 後端回傳 NoContent (204) 或 success，Axios 都判定為成功
    await request.patch(`/Pet/${id}`)
    notify.success('刪除成功')
    fetchPets() // 刷新列表
  } catch (error) {
    console.error('刪除失敗:', error)
    notifyError(error, '刪除失敗')
  }
}

// --- 前端分頁邏輯 ---
const totalPages = computed(() => Math.ceil(allPets.value.length / pageSize.value))
const paginatedPets = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return allPets.value.slice(start, end)
})

// --- 路由跳轉 ---
const goToCreate = () => router.push({ name: 'admin-petcreate' })
const goToEdit = (id) => router.push({ name: 'admin-petedit', params: { id } })

onMounted(fetchPets)
</script>

<template>
  <PageBreadcrumb :pageTitle="currentPageTitle" :items="breadcrumbItems" />

  <div
    class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
    <CardHeader title="寵物資料列表" subtitle="預設顯示10筆資料">
      <div class="flex gap-2">
        <input
          v-model="keyword"
          type="text"
          placeholder="搜尋名稱..."
          class="shadow-theme-xs focus:border-brand-300 focus:ring-brand-500/10 h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 placeholder:text-gray-400 focus:ring-3 focus:outline-hidden sm:w-[300px] dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30"
          @keyup.enter="fetchPets" />
        <BaseButton variant="info" class="h-11" @click="fetchPets">查詢</BaseButton>
      </div>
      <BaseButton icon class="h-11 w-11" @click="goToCreate" title="新增寵物資料">
        <Plus class="h-5 w-5" />
      </BaseButton>
    </CardHeader>

    <div class="overflow-x-auto">
      <table class="w-full text-left">
        <thead class="bg-gray-50 dark:bg-gray-800">
          <tr class="text-center">
            <th class="px-4 py-3">ID</th>
            <th class="px-4 py-3">寵物名稱</th>
            <th class="px-4 py-3">花色</th>
            <th class="px-4 py-3">狀態</th>
            <th class="py-3 pr-0 pl-4 text-right">操作</th>
          </tr>
        </thead>
        <tbody v-if="!loading">
          <tr
            v-for="item in paginatedPets"
            :key="item.petId"
            class="border-b text-center transition-colors hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-white/[0.02]">
            <td class="px-4 py-3">{{ item.petId }}</td>
            <td class="px-4 py-3">{{ item.name }}</td>
            <td class="px-4 py-3">{{ item.coatColor }}</td>
            <td class="px-4 py-3">{{ item.currentStatus }}</td>
            <td class="py-3 pr-0 pl-4 text-right">
              <div class="flex items-center justify-end gap-2">
                <BaseButton variant="info" icon @click="goToEdit(item.petId)">
                  <EditIcon />
                </BaseButton>
                <BaseButton variant="danger" icon @click="deletePet(item.petId)">
                  <Trash2 />
                </BaseButton>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="loading" class="py-10 text-center">載入中...</div>
    </div>

    <div class="mt-4 flex items-center justify-between text-sm">
      <span>共 {{ allPets.length }} 筆資料</span>
      <div class="flex gap-2">
        <BaseButton
          variant="outline"
          size="sm"
          :disabled="currentPage === 1"
          @click="currentPage--">
          上一頁
        </BaseButton>
        <span>{{ currentPage }} / {{ totalPages }}</span>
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
