<script setup>
import BaseButton from '@/components/base/ui/BaseButton.vue'
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter, onBeforeRouteUpdate } from 'vue-router'
import request from '@/api/axios'
import PageBreadcrumb from '@/components/Pet/PageBreadcrumb.vue'
import { notify, notifyError } from '@/composables/useNotify'

const route = useRoute()
const router = useRouter()
const passportId = computed(() => route.params.id) // 隨路由參數更新

const currentPageTitle = ref('寵物詳細病歷')
const loading = ref(true)
const detail = ref(null)

// 麵包屑
const breadcrumbItems = ref([
  { name: '首頁', route: '/dashboard' },
  { name: '健康護照', route: '/dashboard/passport' },
  { name: '詳細病歷', route: '' },
])

// 取得詳情資料
const fetchDetails = async (id = passportId.value) => {
  try {
    const response = await request.get(`/PassPort/${id}/detail`)
    if (response.data) {
      detail.value = response.data
    } else {
      notify.error('找不到資料')
      goBack()
    }
  } catch (error) {
    console.error('取得詳情失敗:', error)
    notifyError(error, '系統錯誤')
  } finally {
    loading.value = false
  }
}

// 格式化日期時間
const formatDateTime = (dateString) => {
  if (!dateString) return null
  const date = new Date(dateString)
  return date.toLocaleString('zh-TW', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const goBack = () => router.push({ name: 'admin-passportlist' })
const goToEdit = () => router.push({ name: 'admin-passportedit', params: { id: passportId.value } })

onMounted(fetchDetails)
// 同一元件內切換不同筆資料時，在路由更新前以新 id 重新讀取
onBeforeRouteUpdate((to) => {
  if (to.params.id !== passportId.value) fetchDetails(to.params.id)
})
</script>

<template>
  <PageBreadcrumb :pageTitle="currentPageTitle" :items="breadcrumbItems" />

  <div v-if="loading" class="flex h-60 items-center justify-center">
    <div class="text-lg font-medium text-gray-500">詳情載入中...</div>
  </div>

  <div v-else-if="detail" class="space-y-6">
    <div
      class="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
      <div
        class="flex items-center justify-between border-b border-gray-200 px-7 py-4 dark:border-gray-800">
        <h3 class="text-lg font-bold text-gray-800 dark:text-white/90">🩺 醫療與診斷明細</h3>
        <span class="text-sm text-gray-500">護照 ID: {{ detail.passportId }}</span>
      </div>

      <div class="grid grid-cols-1 gap-x-12 gap-y-4 p-7 md:grid-cols-2">
        <div class="flex flex-col">
          <span class="text-sm font-semibold text-gray-400 uppercase">醫療明細 ID</span>
          <span class="text-gray-800 dark:text-gray-200">{{ detail.medicalDetailId }}</span>
        </div>

        <div class="flex flex-col">
          <span class="text-sm font-semibold text-gray-400 uppercase">就診地點</span>
          <span class="text-gray-800 dark:text-gray-200">
            {{ detail.treatmentLocation || '尚未記錄' }}
          </span>
        </div>

        <div class="flex flex-col">
          <span class="text-sm font-semibold text-gray-400 uppercase">診斷病症</span>
          <span class="text-primary font-medium text-gray-800 dark:text-gray-200">
            {{ detail.disease || '無' }}
          </span>
        </div>

        <div class="flex flex-col">
          <span class="text-sm font-semibold text-gray-400 uppercase">治療方式</span>
          <span class="text-gray-800 dark:text-gray-200">
            {{ detail.diseaseTreatment || '尚未記錄' }}
          </span>
        </div>

        <div class="flex flex-col">
          <span class="text-sm font-semibold text-gray-400 uppercase">就診時間</span>
          <span
            :class="
              detail.treatmentTime ? 'text-gray-800 dark:text-gray-200' : 'text-gray-400 italic'
            ">
            {{ formatDateTime(detail.treatmentTime) || '尚未有資料' }}
          </span>
        </div>

        <div class="flex flex-col">
          <span class="text-sm font-semibold text-gray-400 uppercase">醫療紀錄最後更新</span>
          <span class="text-gray-800 dark:text-gray-200">
            {{ formatDateTime(detail.treatmentUpdatedAt) || '尚未有資料' }}
          </span>
        </div>
      </div>
    </div>

    <div
      class="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
      <div class="border-b border-gray-200 px-7 py-4 dark:border-gray-800">
        <h3 class="text-lg font-bold text-gray-800 dark:text-white/90">💉 疫苗施打紀錄</h3>
      </div>

      <div class="grid grid-cols-1 gap-x-12 gap-y-4 p-7 md:grid-cols-2">
        <div class="flex flex-col">
          <span class="text-sm font-semibold text-gray-400 uppercase">疫苗歷史 ID</span>
          <span class="text-gray-800 dark:text-gray-200">{{ detail.historyId }}</span>
        </div>

        <div class="flex flex-col">
          <span class="text-sm font-semibold text-gray-400 uppercase">疫苗種類</span>
          <span
            class="bg-success/10 text-success mt-1 inline-flex w-fit rounded-full px-3 py-1 text-xs font-medium">
            {{ detail.type || '尚未記錄' }}
          </span>
        </div>

        <div class="flex flex-col">
          <span class="text-sm font-semibold text-gray-400 uppercase">施打地點</span>
          <span class="text-gray-800 dark:text-gray-200">
            {{ detail.vaccinationLocation || '尚未記錄' }}
          </span>
        </div>

        <div class="flex flex-col">
          <span class="text-sm font-semibold text-gray-400 uppercase">施打時間</span>
          <span
            :class="
              detail.vaccinationTime ? 'text-gray-800 dark:text-gray-200' : 'text-gray-400 italic'
            ">
            {{ formatDateTime(detail.vaccinationTime) || '尚未有資料' }}
          </span>
        </div>

        <div class="flex flex-col">
          <span class="text-sm font-semibold text-gray-400 uppercase">疫苗紀錄最後更新</span>
          <span class="text-gray-800 dark:text-gray-200">
            {{ formatDateTime(detail.vaccinationUpdatedAt) || '尚未有資料' }}
          </span>
        </div>

        <div class="flex flex-col">
          <span class="text-sm font-semibold text-gray-400 uppercase">疫苗紀錄建立時間</span>
          <span class="text-gray-800 dark:text-gray-200">
            {{ formatDateTime(detail.vaccinationCreatedAt) || '尚未有資料' }}
          </span>
        </div>
      </div>
    </div>

    <div
      class="flex items-center justify-end gap-3 rounded-2xl border border-gray-200 bg-gray-50/50 px-6 py-4 dark:border-gray-800 dark:bg-gray-900/50">
      <BaseButton @click="goToEdit">編輯此病歷</BaseButton>
      <BaseButton variant="outline" @click="goBack">返回列表</BaseButton>
    </div>
  </div>
</template>
