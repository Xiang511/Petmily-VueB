<script setup>
import { ref, onMounted } from 'vue'
import request from '@/api/axios'
import Modal from '@/components/base/ui/Modal.vue'
import BaseButton from '@/components/base/ui/BaseButton.vue'
import CardHeader from '@/components/common/CardHeader.vue'
import { EditIcon, Trash2, Plus } from 'lucide-vue-next'
import { notify, notifyError } from '@/composables/useNotify'
import { confirm } from '@/composables/useConfirm'

// 資料狀態
const skins = ref([])
const isLoading = ref(false)
const isModalOpen = ref(false)
const isSubmitting = ref(false)

// 編輯狀態
const isEditMode = ref(false)
const editingId = ref(null)

// 1. 定義初始狀態 (與截圖欄位對齊)
const getInitialSkinState = () => ({
  SkinName: '',
  Description: '',
  Price: 0,
  IsAvailable: true, // 你的 Service 用 IsAvailable
  ImageBase64: '', // 用於上傳
  SkinImage: '', // 用於顯示現有圖片
})

const newSkin = ref(getInitialSkinState())

// 取得資料
const fetchSkins = async () => {
  isLoading.value = true
  try {
    const response = await request.get('/Shop')
    skins.value = response.data || []
  } catch (error) {
    console.error('抓取失敗:', error)
    notifyError(error, '造型載入失敗：' + error.message)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  fetchSkins()
})

const closeModal = () => {
  isModalOpen.value = false
  isEditMode.value = false
  editingId.value = null
  newSkin.value = getInitialSkinState()
}

const openModal = (item = null) => {
  if (item) {
    isEditMode.value = true
    editingId.value = item.skinId
    newSkin.value = {
      SkinName: item.skinName,
      Description: item.description,
      Price: item.price,
      IsAvailable: item.isAvailable,
      SkinImage: item.skinImage ? `${item.skinImage}` : '',
      ImageBase64: '', // 編輯時若沒重選檔案則保持空
    }
  } else {
    isEditMode.value = false
    newSkin.value = getInitialSkinState()
  }
  isModalOpen.value = true
}

const saveSkin = async () => {
  const skin = newSkin.value
  if (!skin.SkinName?.trim()) {
    notify.warning('請輸入造型名稱')
    return
  }
  if (typeof skin.Price !== 'number' || !Number.isFinite(skin.Price) || skin.Price < 0) {
    notify.warning('價格必須是大於或等於 0 的數字')
    return
  }

  isSubmitting.value = true
  try {
    const payload = {
      SkinId: isEditMode.value ? editingId.value : 0,
      SkinName: newSkin.value.SkinName,
      Description: newSkin.value.Description,
      Price: newSkin.value.Price,
      IsAvailable: newSkin.value.IsAvailable,
      ImageBase64: newSkin.value.ImageBase64, // 後端會處理這個字串
    }

    if (isEditMode.value) {
      await request.put(`/Shop/${editingId.value}`, payload)
    } else {
      await request.post('/Shop', payload)
    }

    notify.success('儲存成功')
    closeModal()
    fetchSkins()
  } catch (error) {
    console.error('儲存失敗:', error)
    // 網路中斷、逾時由攔截器統一提示，其餘（含業務失敗）在這裡提示
    notifyError(error, '儲存失敗：' + error.message)
  } finally {
    isSubmitting.value = false
  }
}

// 刪除功能也順便補給你
const deleteSkin = async (id) => {
  if (
    !(await confirm('確定要從商店移除這個造型嗎？這可能影響玩家的持有紀錄！', {
      danger: true,
      confirmText: '刪除',
    }))
  )
    return

  try {
    // 業務失敗會被攔截器轉成 reject，走到這裡即代表成功
    await request.delete(`/Shop/${id}`)
    notify.success('造型已成功刪除')
    await fetchSkins()
  } catch (error) {
    console.error('刪除失敗:', error)

    // 網路中斷、逾時由攔截器統一提示，這裡只處理伺服器有回應的錯誤
    notifyError(error, '刪除失敗：' + error.message)
  }
}

// 處理圖片檔案上傳
const handleFileUpload = (event) => {
  const file = event.target.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (e) => {
    const base64Data = e.target.result
    // 這裡存入 ImageBase64 供後端存檔
    newSkin.value.ImageBase64 = base64Data
    // 同時更新 SkinImage 讓預覽圖能立刻切換到新選的圖片
    newSkin.value.SkinImage = base64Data
  }
  reader.readAsDataURL(file)
}
</script>

<template>
  <div class="mb-6">
    <h2 class="text-xl font-semibold text-gray-800 dark:text-white/90">商店管理</h2>
  </div>

  <div
    class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
    <CardHeader title="造型列表" :subtitle="`共 ${skins.length} 筆資料`">
      <BaseButton icon class="h-11 w-11" @click="openModal()" title="新增造型">
        <Plus class="h-5 w-5" />
      </BaseButton>
    </CardHeader>
    <div class="max-w-full overflow-x-auto">
      <table class="w-full table-fixed border-collapse text-center">
        <thead>
          <tr class="border-b border-gray-100 text-sm text-gray-500 dark:border-gray-800">
            <th
              class="text-theme-xl w-[10%] px-4 py-4 tracking-wider text-gray-500 uppercase dark:text-white/90">
              編號
            </th>
            <th
              class="text-theme-xl w-[10%] px-4 py-4 tracking-wider text-gray-500 uppercase dark:text-white/90">
              造型名稱
            </th>
            <th
              class="text-theme-xl w-[15%] px-4 py-4 tracking-wider text-gray-500 uppercase dark:text-white/90">
              圖片
            </th>
            <th
              class="text-theme-xl w-[25%] px-4 py-4 tracking-wider text-gray-500 uppercase dark:text-white/90">
              描述
            </th>
            <th
              class="text-theme-xl w-[10%] px-4 py-4 tracking-wider text-gray-500 uppercase dark:text-white/90">
              價格
            </th>
            <th
              class="text-theme-xl w-[10%] px-4 py-4 tracking-wider text-gray-500 uppercase dark:text-white/90">
              是否上架
            </th>
            <th
              class="text-theme-xl w-[20%] py-4 pr-0 pl-4 text-right tracking-wider text-gray-500 uppercase dark:text-white/90">
              動作
            </th>
          </tr>
        </thead>

        <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
          <tr v-if="isLoading">
            <td colspan="7" class="py-10 text-center text-gray-500">資料載入中...</td>
          </tr>

          <tr
            v-for="(item, index) in skins"
            :key="item.skinId"
            class="transition-colors hover:bg-gray-50 dark:hover:bg-white/[0.02]">
            <td class="text-theme-sm px-4 py-4 text-center text-gray-500 dark:text-white/90">
              {{ index + 1 }}
            </td>
            <td class="text-theme-sm px-4 py-4 text-center text-gray-500 dark:text-white/90">
              {{ item.skinName }}
            </td>
            <td class="px-2 py-4">
              <div class="flex justify-center">
                <div
                  class="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-lg bg-gray-200 dark:bg-white/5">
                  <div class="flex flex-col items-center justify-center">
                    <span class="text-[10px] font-bold text-gray-400 dark:text-gray-500">
                      無圖片
                    </span>
                  </div>

                  <img
                    v-if="item.skinImage"
                    :src="'' + item.skinImage"
                    class="absolute inset-0 z-10 h-full w-full object-cover"
                    @error="(e) => (e.target.style.opacity = 0)" />
                </div>
              </div>
            </td>
            <td class="text-theme-sm px-4 py-4 text-center text-gray-500 dark:text-white/90">
              {{ item.description }}
            </td>
            <td class="text-theme-sm px-4 py-4 text-center text-gray-500 dark:text-white/90">
              {{ item.price }}
            </td>
            <td class="px-2 py-4">
              <span :class="item.isAvailable ? 'text-brand-success-600' : 'text-brand-error-400'">
                {{ item.isAvailable ? '是' : '否' }}
              </span>
            </td>
            <td class="py-4 pr-0 pl-4 text-right">
              <div class="flex items-center justify-end gap-2">
                <BaseButton icon @click="openModal(item)">
                  <EditIcon />
                </BaseButton>
                <BaseButton icon variant="danger" @click="deleteSkin(item.skinId)">
                  <Trash2 />
                </BaseButton>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
  <Modal v-if="isModalOpen" size="lg" @close="closeModal">
    <div
      class="flex items-center justify-between border-b border-gray-100 px-6 py-4 dark:border-gray-800">
      <h3 class="text-xl text-gray-800 dark:text-white">
        {{ isEditMode ? '編輯造型' : '新增造型' }}
      </h3>
      <BaseButton variant="ghost" @click="closeModal">
        <span class="text-2xl leading-none">&times;</span>
      </BaseButton>
    </div>

    <div class="custom-scrollbar max-h-[75vh] space-y-4 overflow-y-auto p-6">
      <div>
        <label class="text-theme-sm mb-1 block font-medium text-gray-800 dark:text-white">
          造型名稱
          <span class="text-red-500">*</span>
        </label>
        <input
          v-model="newSkin.SkinName"
          type="text"
          placeholder="例如：黃金雄獅"
          class="text-theme-sm focus:border-brand-500 w-full rounded-lg border border-gray-300 px-4 py-2 outline-none dark:bg-gray-900 dark:text-gray-500" />
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div class="sm:col-span-3">
          <label class="text-theme-sm mb-1 block font-medium text-gray-800 dark:text-white">
            上傳造型圖片
            <span class="text-xs text-gray-400">(建議 1:1 比例)</span>
          </label>
          <input
            type="file"
            accept="image/*"
            @change="handleFileUpload"
            class="text-theme-sm file:bg-brand-success-500 hover:file:bg-brand-success-100 w-full rounded-lg border border-gray-300 px-4 py-2 outline-none file:mr-4 file:rounded-md file:border-0 file:px-4 file:py-1 file:text-sm file:text-white dark:bg-gray-900 dark:text-gray-500" />
        </div>
        <div class="flex flex-col items-center">
          <span class="text-theme-sm mb-1 block font-medium text-gray-800 dark:text-white">
            預覽
          </span>

          <div
            class="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50 dark:bg-white/5">
            <span class="text-[10px] font-bold text-gray-400">無圖片</span>

            <img
              v-if="newSkin.SkinImage"
              :src="newSkin.SkinImage"
              class="absolute inset-0 z-10 h-full w-full object-cover"
              @error="(e) => (e.target.style.opacity = 0)" />
          </div>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="text-theme-sm mb-1 block font-medium text-gray-800 dark:text-white">
            價格 (點數)
            <span class="text-red-500">*</span>
          </label>
          <input
            v-model.number="newSkin.Price"
            type="number"
            class="text-theme-sm focus:border-brand-500 w-full rounded-lg border border-gray-300 px-4 py-2 outline-none dark:bg-gray-900 dark:text-gray-500" />
        </div>
        <div>
          <label class="text-theme-sm mb-1 block font-medium text-gray-800 dark:text-white">
            是否上架
          </label>
          <select
            v-model="newSkin.IsAvailable"
            class="text-theme-sm focus:border-brand-500 w-full rounded-lg border border-gray-300 px-4 py-2 outline-none dark:bg-gray-900 dark:text-gray-500">
            <option :value="true">是 (上架)</option>
            <option :value="false">否 (下架)</option>
          </select>
        </div>
      </div>

      <div>
        <label class="text-theme-sm mb-1 block font-medium text-gray-800 dark:text-white">
          造型描述
        </label>
        <textarea
          v-model="newSkin.Description"
          rows="4"
          placeholder="輸入該造型的詳細介紹..."
          class="text-theme-sm focus:border-brand-500 w-full rounded-lg border border-gray-300 px-4 py-2 outline-none dark:bg-gray-900 dark:text-gray-500"></textarea>
      </div>
    </div>

    <div
      class="flex items-center justify-end gap-3 border-t border-gray-100 bg-gray-50/50 px-6 py-4 dark:border-gray-800 dark:bg-gray-900/50">
      <BaseButton @click="saveSkin" :loading="isSubmitting">
        {{ isSubmitting ? '處理中...' : isEditMode ? '確認修改' : '確認新增' }}
      </BaseButton>
      <BaseButton variant="outline" @click="closeModal">取消</BaseButton>
    </div>
  </Modal>
</template>
