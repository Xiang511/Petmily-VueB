<script setup>
import BaseButton from '@/components/base/ui/BaseButton.vue'
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute, onBeforeRouteUpdate } from 'vue-router'
import request from '@/api/axios'
import PageBreadcrumb from '@/components/Pet/PageBreadcrumb.vue'
import { notify, notifyError } from '@/composables/useNotify'

const router = useRouter()
const route = useRoute()
const adoptionId = computed(() => route.params.id) // 隨路由參數更新

const currentPageTitle = ref('修改領養紀錄')

// 麵包屑項目
const breadcrumbItems = ref([
  { name: '首頁', route: '/dashboard' },
  { name: '領養紀錄', route: '/dashboard/adoption' },
  { name: '資料修改', route: '' },
])

// 1. 定義表單資料結構
const form = ref({
  adoptionId: null,
  petId: null,
  userId: null,
  applyDate: '',
  adoptDate: '',
  returnDate: '',
  returnReason: '',
  status: '',
  followUpDeadline: '',
})

const loading = ref(false)
const fetching = ref(true) // 控制載入中狀態

// 2. 輔助函式：處理日期格式 (將 ISO 轉為 YYYY-MM-DD)
const formatDateForInput = (dateString) => {
  if (!dateString) return ''
  return dateString.split('T')[0]
}

// 3. 取得原始領養紀錄資料
const fetchAdoptionData = async (id = adoptionId.value) => {
  try {
    const response = await request.get(`/AdoptionRecord/${id}`)
    const data = response.data

    if (data) {
      // 反填資料並格式化日期
      form.value = {
        ...data,
        applyDate: formatDateForInput(data.applyDate),
        adoptDate: formatDateForInput(data.adoptDate),
        returnDate: formatDateForInput(data.returnDate),
        followUpDeadline: formatDateForInput(data.followUpDeadline),
      }
    } else {
      notify.error('找不到該筆紀錄')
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

// 4. 提交修改 (PUT)
const handleSubmit = async () => {
  loading.value = true
  try {
    // 業務失敗會被攔截器轉成 reject，走到這裡即代表成功（含 204）
    await request.put(`/AdoptionRecord/${adoptionId.value}`, form.value)

    notify.success('修改成功！')
    router.push({ name: 'admin-adoptionlist' })
  } catch (error) {
    console.error('更新失敗:', error)
    notifyError(error, '修改失敗：' + (error.message || '未知錯誤'))
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.push({ name: 'admin-adoptionlist' })
}

// 初始載入
onMounted(fetchAdoptionData)
// 同一元件內切換不同筆資料時，在路由更新前以新 id 重新讀取
onBeforeRouteUpdate((to) => {
  if (to.params.id !== adoptionId.value) fetchAdoptionData(to.params.id)
})
</script>

<template>
  <PageBreadcrumb :pageTitle="currentPageTitle" :items="breadcrumbItems" />

  <div v-if="fetching" class="flex h-60 items-center justify-center">
    <div class="text-lg font-medium text-gray-500">正在讀取領養資料...</div>
  </div>

  <div
    v-else
    class="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
    <div class="border-b border-gray-200 px-7 py-4 dark:border-gray-800">
      <h3 class="font-medium text-gray-800 dark:text-white/90">
        修改領養紀錄資訊 (ID: {{ adoptionId }})
      </h3>
    </div>

    <form @submit.prevent="handleSubmit">
      <div class="p-7">
        <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <label class="mb-2.5 block text-sm font-medium text-gray-800 dark:text-white/90">
              領養編號 (AdoptionId)
            </label>
            <input
              v-model="form.adoptionId"
              type="text"
              disabled
              class="w-full rounded-lg border border-gray-300 bg-gray-100 px-5 py-3 outline-none dark:border-gray-700 dark:bg-gray-800" />
          </div>

          <div>
            <label class="mb-2.5 block text-sm font-medium text-gray-800 dark:text-white/90">
              寵物 ID (PetId)
            </label>
            <input
              v-model.number="form.petId"
              type="number"
              class="focus:border-primary w-full rounded-lg border border-gray-300 bg-transparent px-5 py-3 outline-none dark:border-gray-700"
              required />
          </div>

          <div>
            <label class="mb-2.5 block text-sm font-medium text-gray-800 dark:text-white/90">
              使用者 ID (UserId)
            </label>
            <input
              v-model.number="form.userId"
              type="number"
              class="focus:border-primary w-full rounded-lg border border-gray-300 bg-transparent px-5 py-3 outline-none dark:border-gray-700"
              required />
          </div>

          <div>
            <label class="mb-2.5 block text-sm font-medium text-gray-800 dark:text-white/90">
              當前狀態
            </label>
            <input
              v-model="form.status"
              type="text"
              class="focus:border-primary w-full rounded-lg border border-gray-300 bg-transparent px-5 py-3 outline-none dark:border-gray-700" />
          </div>

          <div>
            <label class="mb-2.5 block text-sm font-medium text-gray-800 dark:text-white/90">
              申請日期
            </label>
            <input
              v-model="form.applyDate"
              type="date"
              class="focus:border-primary w-full rounded-lg border border-gray-300 bg-transparent px-5 py-3 outline-none dark:border-gray-700" />
          </div>

          <div>
            <label class="mb-2.5 block text-sm font-medium text-gray-800 dark:text-white/90">
              領養日期
            </label>
            <input
              v-model="form.adoptDate"
              type="date"
              class="focus:border-primary w-full rounded-lg border border-gray-300 bg-transparent px-5 py-3 outline-none dark:border-gray-700" />
          </div>

          <div>
            <label class="mb-2.5 block text-sm font-medium text-gray-800 dark:text-white/90">
              追蹤截止日
            </label>
            <input
              v-model="form.followUpDeadline"
              type="date"
              class="focus:border-primary w-full rounded-lg border border-gray-300 bg-transparent px-5 py-3 outline-none dark:border-gray-700" />
          </div>

          <div>
            <label class="mb-2.5 block text-sm font-medium text-gray-800 dark:text-white/90">
              退回日期
            </label>
            <input
              v-model="form.returnDate"
              type="date"
              class="focus:border-primary w-full rounded-lg border border-gray-300 bg-transparent px-5 py-3 outline-none dark:border-gray-700" />
          </div>

          <div class="md:col-span-2">
            <label class="mb-2.5 block text-sm font-medium text-gray-800 dark:text-white/90">
              退回原因
            </label>
            <textarea
              v-model="form.returnReason"
              rows="3"
              class="focus:border-primary w-full rounded-lg border border-gray-300 bg-transparent px-5 py-3 outline-none dark:border-gray-700"></textarea>
          </div>
        </div>
      </div>
      <div
        class="flex items-center justify-end gap-3 border-t border-gray-100 bg-gray-50/50 px-6 py-4 dark:border-gray-800 dark:bg-gray-900/50">
        <BaseButton type="submit" :loading="loading">
          {{ loading ? '更新中...' : '儲存修改' }}
        </BaseButton>
        <BaseButton variant="outline" @click="goBack">取消</BaseButton>
      </div>
    </form>
  </div>
</template>
