<script setup>
import BaseButton from '@/components/base/ui/BaseButton.vue'
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute, onBeforeRouteUpdate } from 'vue-router'
import request from '@/api/axios'
import PageBreadcrumb from '@/components/Pet/PageBreadcrumb.vue'
import { notify, notifyError } from '@/composables/useNotify'

const router = useRouter()
const route = useRoute()
const passportId = computed(() => route.params.id) // 隨路由參數更新

const currentPageTitle = ref('編輯健康護照')

// 麵包屑項目
const breadcrumbItems = ref([
  { name: '首頁', route: '/dashboard' },
  { name: '健康護照', route: '/dashboard/passport' },
  { name: '編輯紀錄', route: '' },
])

// 1. 定義表單資料結構 (對應 HealthPassport Model)
const form = ref({
  passportId: null,
  weight: null,
  note: '',
  recordType: '',
  updatedAt: new Date().toISOString(), // 編輯時預設更新時間
})

const loading = ref(false)
const fetching = ref(true)

// 2. 取得原始資料 (反填)
const fetchPassportData = async (id = passportId.value) => {
  try {
    const response = await request.get(`/PassPort/${id}`)
    const data = response.data

    if (data) {
      form.value = {
        passportId: data.passportId,
        weight: data.weight,
        note: data.note,
        recordType: data.recordType,
        updatedAt: new Date().toISOString(),
      }
    } else {
      notify.error('找不到該筆紀錄')
      goBack()
    }
  } catch (error) {
    console.error('讀取失敗:', error)
    notifyError(error, '資料讀取失敗')
    if (error.response?.status === 404) goBack()
  } finally {
    fetching.value = false
  }
}

// 3. 提交修改 (PUT)
const handleSubmit = async () => {
  loading.value = true
  try {
    // 業務失敗會被攔截器轉成 reject，走到這裡即代表成功（含 204）
    await request.put(`/PassPort/${passportId.value}`, form.value)

    notify.success('健康護照修改成功！')
    router.push({ name: 'admin-passportlist' })
  } catch (error) {
    console.error('更新失敗:', error)
    notifyError(error, '修改失敗：' + (error.message || '未知錯誤'))
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.push({ name: 'admin-passportlist' })
}

onMounted(fetchPassportData)
// 同一元件內切換不同筆資料時，在路由更新前以新 id 重新讀取
onBeforeRouteUpdate((to) => {
  if (to.params.id !== passportId.value) fetchPassportData(to.params.id)
})
</script>

<template>
  <PageBreadcrumb :pageTitle="currentPageTitle" :items="breadcrumbItems" />

  <div v-if="fetching" class="flex h-60 items-center justify-center">
    <div class="text-lg font-medium text-gray-500">正在讀取護照資料...</div>
  </div>

  <div
    v-else
    class="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
    <div class="border-b border-gray-200 px-7 py-4 dark:border-gray-800">
      <h3 class="font-medium text-gray-800 dark:text-white/90">
        修改紀錄資訊 (ID: {{ passportId }})
      </h3>
    </div>

    <form @submit.prevent="handleSubmit">
      <div class="p-7">
        <div class="grid grid-cols-1 gap-6">
          <div>
            <label class="mb-2.5 block text-sm font-medium text-gray-400">護照編號</label>
            <input
              v-model="form.passportId"
              type="text"
              disabled
              class="w-full rounded-lg border border-gray-300 bg-gray-100 px-5 py-3 text-gray-500 outline-none dark:border-gray-700 dark:bg-gray-800" />
          </div>

          <div>
            <label class="mb-2.5 block text-sm font-medium text-gray-800 dark:text-white/90">
              當前體重 (kg)
            </label>
            <input
              v-model.number="form.weight"
              type="number"
              step="0.1"
              placeholder="請輸入體重"
              class="focus:border-primary w-full rounded-lg border border-gray-300 bg-transparent px-5 py-3 outline-none dark:border-gray-700" />
          </div>

          <div>
            <label class="mb-2.5 block text-sm font-medium text-gray-800 dark:text-white/90">
              紀錄類型
            </label>
            <select
              v-model="form.recordType"
              class="focus:border-primary w-full appearance-none rounded-lg border border-gray-300 bg-transparent px-5 py-3 outline-none dark:border-gray-700">
              <option value="醫療診斷">醫療診斷</option>
              <option value="疫苗施打">疫苗施打</option>
              <option value="一般健檢">一般健檢</option>
              <option value="其他">其他</option>
            </select>
          </div>

          <div>
            <label class="mb-2.5 block text-sm font-medium text-gray-800 dark:text-white/90">
              備註事項
            </label>
            <textarea
              v-model="form.note"
              rows="4"
              placeholder="請輸入詳細備註..."
              class="focus:border-primary w-full rounded-lg border border-gray-300 bg-transparent px-5 py-3 outline-none dark:border-gray-700"></textarea>
          </div>

          <div>
            <label class="mb-2.5 block text-sm font-medium text-gray-400">最後更新時間</label>
            <input
              :value="new Date().toLocaleString()"
              type="text"
              disabled
              class="w-full bg-transparent px-5 py-3 text-sm text-gray-400" />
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
