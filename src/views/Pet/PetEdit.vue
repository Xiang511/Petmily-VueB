<script setup>
import BaseButton from '@/components/base/ui/BaseButton.vue'
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute, onBeforeRouteUpdate } from 'vue-router'
import request from '@/api/axios'
import PageBreadcrumb from '@/components/Pet/PageBreadcrumb.vue'
import { notify, notifyError } from '@/composables/useNotify'

const router = useRouter()
const route = useRoute() // 用來取得網址參數
const petId = computed(() => route.params.id) // 隨路由參數更新

const currentPageTitle = ref('資料修改')

// 麵包屑：首頁 > 寵物資料一覽表 > 資料修改
const breadcrumbItems = ref([
  { name: '首頁', route: '/dashboard' },
  { name: '寵物資料一覽表', route: '/dashboard/pet' },
  { name: '資料修改', route: '' },
])

// 1. 定義表單資料結構 (包含 PetId)
const form = ref({
  petId: null,
  speciesId: null,
  name: '',
  gender: '',
  size: '',
  coatColor: '',
  photo: '',
  currentStatus: '',
  behavioralTraits: '',
  isHighMaintenance: false,
  note: '',
  createdAt: '',
  isDesex: false,
  updatedAt: new Date().toISOString().split('T')[0],
})

const loading = ref(false)
const fetching = ref(true) // 初始載入狀態

// 2. 取得原始資料 (反填)
const fetchPetData = async (id = petId.value) => {
  try {
    const response = await request.get(`/Pet/${id}`)
    const data = response.data

    if (data) {
      // 將 API 回傳的資料填入 form
      // 注意：如果是日期欄位，需要做 .split('T')[0] 處理才能正確顯示在 <input type="date">
      form.value = {
        ...data,
        createdAt: data.createdAt ? data.createdAt.split('T')[0] : '',
        updatedAt: new Date().toISOString().split('T')[0], // 編輯時更新「最後更新時間」
      }
    } else {
      notify.error('找不到該寵物資料')
      goBack()
    }
  } catch (error) {
    console.error('取得資料失敗:', error)
    notifyError(error, '讀取資料失敗')
    if (error.response?.status === 404) goBack()
  } finally {
    fetching.value = false
  }
}

// 3. 提交修改方法 (PUT)
const handleSubmit = async () => {
  loading.value = true
  try {
    // 業務失敗會被攔截器轉成 reject，走到這裡即代表成功（含 204 NoContent）
    await request.put(`/Pet/${petId.value}`, form.value)
    notify.success('修改成功！')
    router.push({ name: 'admin-petlist' })
  } catch (error) {
    console.error('更新失敗:', error)
    notifyError(error, '修改失敗：' + (error.message || '未知錯誤'))
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.push({ name: 'admin-petlist' })
}

onMounted(fetchPetData)
// 同一元件內切換不同筆資料時，在路由更新前以新 id 重新讀取
onBeforeRouteUpdate((to) => {
  if (to.params.id !== petId.value) fetchPetData(to.params.id)
})
</script>

<template>
  <PageBreadcrumb :pageTitle="currentPageTitle" :items="breadcrumbItems" />

  <div v-if="fetching" class="flex h-40 items-center justify-center">
    <p class="text-lg">資料載入中...</p>
  </div>

  <div
    v-else
    class="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
    <div class="border-b border-gray-200 px-7 py-4 dark:border-gray-800">
      <h3 class="font-medium text-gray-800 dark:text-white/90">修改寵物資訊 (ID: {{ petId }})</h3>
    </div>

    <form @submit.prevent="handleSubmit">
      <div class="p-7">
        <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <label class="mb-2.5 block text-sm font-medium text-gray-800 dark:text-white/90">
              寵物名稱
            </label>
            <input
              v-model="form.name"
              type="text"
              class="focus:border-primary w-full rounded-lg border border-gray-300 bg-transparent px-5 py-3 outline-none dark:border-gray-700"
              required />
          </div>

          <div>
            <label class="mb-2.5 block text-sm font-medium text-gray-800 dark:text-white/90">
              物種編號 (SpeciesId)
            </label>
            <input
              v-model.number="form.speciesId"
              type="number"
              class="focus:border-primary w-full rounded-lg border border-gray-300 bg-transparent px-5 py-3 outline-none dark:border-gray-700" />
          </div>

          <div>
            <label class="mb-2.5 block text-sm font-medium text-gray-800 dark:text-white/90">
              性別
            </label>
            <input
              v-model="form.gender"
              type="text"
              class="focus:border-primary w-full rounded-lg border border-gray-300 bg-transparent px-5 py-3 outline-none dark:border-gray-700" />
          </div>

          <div>
            <label class="mb-2.5 block text-sm font-medium text-gray-800 dark:text-white/90">
              體型
            </label>
            <input
              v-model="form.size"
              type="text"
              class="focus:border-primary w-full rounded-lg border border-gray-300 bg-transparent px-5 py-3 outline-none dark:border-gray-700" />
          </div>

          <div>
            <label class="mb-2.5 block text-sm font-medium text-gray-800 dark:text-white/90">
              花色
            </label>
            <input
              v-model="form.coatColor"
              type="text"
              class="focus:border-primary w-full rounded-lg border border-gray-300 bg-transparent px-5 py-3 outline-none dark:border-gray-700" />
          </div>

          <div>
            <label class="mb-2.5 block text-sm font-medium text-gray-800 dark:text-white/90">
              目前狀態
            </label>
            <input
              v-model="form.currentStatus"
              type="text"
              class="focus:border-primary w-full rounded-lg border border-gray-300 bg-transparent px-5 py-3 outline-none dark:border-gray-700" />
          </div>

          <div class="flex items-center gap-6 pt-4 md:col-span-2">
            <div class="flex items-center gap-2">
              <input
                v-model="form.isHighMaintenance"
                type="checkbox"
                id="highMain"
                class="h-5 w-5" />
              <label for="highMain" class="text-sm font-medium text-gray-800 dark:text-white/90">
                需要高度照護
              </label>
            </div>

            <div class="flex items-center gap-2">
              <input v-model="form.isDesex" type="checkbox" id="isDesex" class="h-5 w-5" />
              <label for="isDesex" class="text-sm font-medium text-gray-800 dark:text-white/90">
                已結紮
              </label>
            </div>
          </div>

          <div class="md:col-span-2">
            <label class="mb-2.5 block text-sm font-medium text-gray-800 dark:text-white/90">
              備註
            </label>
            <textarea
              v-model="form.note"
              rows="4"
              class="focus:border-primary w-full rounded-lg border border-gray-300 bg-transparent px-5 py-3 outline-none dark:border-gray-700"></textarea>
          </div>
        </div>
      </div>
      <div
        class="flex items-center justify-end gap-3 border-t border-gray-100 bg-gray-50/50 px-6 py-4 dark:border-gray-800 dark:bg-gray-900/50">
        <BaseButton type="submit" :loading="loading">
          {{ loading ? '儲存中...' : '儲存修改' }}
        </BaseButton>
        <BaseButton variant="outline" @click="goBack">取消</BaseButton>
      </div>
    </form>
  </div>
</template>
