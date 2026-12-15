<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import request from '@/api/axios'
import Modal from '@/components/base/ui/Modal.vue'
import BaseButton from '@/components/base/ui/BaseButton.vue'
import CardHeader from '@/components/common/CardHeader.vue'
import BaseTag from '@/components/base/ui/BaseTag.vue'
import { EditIcon, Trash2, Plus, ChevronDown } from 'lucide-vue-next'
import { notify, notifyError } from '@/composables/useNotify'
import { confirm } from '@/composables/useConfirm'

const questions = ref([])
const isLoading = ref(false)
const selectedType = ref('全部')
const isSubmitting = ref(false)
const isModalOpen = ref(false)

// 編輯
const isEditMode = ref(false)
const editingId = ref(null)

//  1. 定義初始狀態函數，方便重複使用
const getInitialQuestionState = () => ({
  GameName: '',
  Questions: '',
  AnswersDetail: '',
  Answers: 1, // 預設為 1 (是)
  IsActive: true, // 預設為啟用
  Rewards: 10, // 預設為 10 點
  Type: '問答', // 預設為問答
})

// 初始化資料
const newQuestion = ref(getInitialQuestionState())

// 自動提取不重複的分類清單
const gameCategories = computed(() => {
  const names = questions.value.map((q) => q.gameName)
  const uniqueNames = [...new Set(names)]
  return ['全部', ...uniqueNames]
})

// 篩選資料
const filteredQuestions = computed(() => {
  if (selectedType.value === '全部') {
    return questions.value
  }
  return questions.value.filter((q) => q.gameName === selectedType.value)
})

// 刪除或重新載入後，若目前篩選的類型已不存在，退回「全部」
watch(gameCategories, (cats) => {
  if (!cats.includes(selectedType.value)) selectedType.value = '全部'
})

// 取資料
const fetchQuestions = async () => {
  isLoading.value = true
  try {
    const response = await request.get('/Questions')
    // 攔截器已解包，response.data 為 { questionContent, ... }
    questions.value = response.data?.questionContent || response.data || []
  } catch (error) {
    console.error('抓取失敗:', error)
    notifyError(error, '題庫載入失敗：' + error.message)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  fetchQuestions()
})

// 監聽題目形式變化，切換時重置答案
watch(
  () => newQuestion.value.Type,
  () => {
    newQuestion.value.Answers = 1
  },
)

//  2. 修改後的 Modal 關閉函數：關閉即清空
const closeModal = () => {
  isModalOpen.value = false
  isEditMode.value = false
  editingId.value = null
  newQuestion.value = getInitialQuestionState()
}

const openModal = (item = null) => {
  if (item && item.gameId) {
    // 進入編輯模式
    isEditMode.value = true
    editingId.value = item.id || item.gameId

    // 將現有資料帶入表單 (注意屬性大小寫要對齊你的 DTO)
    newQuestion.value = {
      GameName: item.gameName || '',
      Questions: item.questions || '',
      AnswersDetail: item.answersDetail || '',
      Answers: Number(item.answers), // 強制轉數字以匹配 select
      IsActive: item.isActive,
      Rewards: Number(item.rewards), // 強制轉數字
      Type: item.type || '問答',
    }
  } else {
    // 進入新增模式
    isEditMode.value = false
    editingId.value = null
    newQuestion.value = getInitialQuestionState()
  }
  isModalOpen.value = true
}

// 儲存題目的處理
const saveQuestion = async () => {
  // 注意：這裡檢查要用大寫 GameName，因為你的 ref 定義是大寫
  const q = newQuestion.value
  if (!q.GameName?.trim() || !q.Questions?.trim() || !q.AnswersDetail?.trim()) {
    notify.warning('請填寫必填欄位 (題目類型、題目內容與詳細解答)')
    return
  }

  isSubmitting.value = true

  try {
    let response

    // 準備要發送的資料
    const payload = {
      GameId: isEditMode.value ? editingId.value : 0,
      GameName: newQuestion.value.GameName,
      Questions: newQuestion.value.Questions,
      AnswersDetail: newQuestion.value.AnswersDetail,
      Answers: newQuestion.value.Answers,
      IsActive: newQuestion.value.IsActive,
      Rewards: newQuestion.value.Rewards,
      Type: newQuestion.value.Type,
    }
    console.log('準備發送的資料:', payload)

    if (isEditMode.value) {
      // 編輯模式：使用 PUT 請求
      response = await request.put(`/Questions/${editingId.value}`, payload)
    } else {
      // 新增模式：使用 POST 請求
      console.log(`新增模式 - 發送 POST 請求到: /Questions`)
      response = await request.post('/Questions', payload)
    }

    console.log('API 回應:', response.data)

    // 業務失敗會被攔截器轉成 reject，走到這裡即代表成功
    const successMessage = isEditMode.value ? '資料已成功修改！' : '資料已成功存入資料庫！'
    notify.success(successMessage)
    closeModal() // 自動執行清空邏輯
    await fetchQuestions()
  } catch (error) {
    console.error('完整錯誤訊息:', error)

    // 網路中斷、逾時由攔截器統一提示，這裡只處理伺服器有回應的錯誤
    if (error.response) notifyError(error, '儲存失敗：' + error.message)
  } finally {
    isSubmitting.value = false
  }
}
// 刪除題目
const deleteQuestion = async (id) => {
  if (!(await confirm('確定要刪除此題目嗎？', { danger: true, confirmText: '刪除' }))) {
    return
  }

  try {
    console.log(`刪除題目 ID: ${id}`)
    const response = await request.delete(`/Questions/${id}`)
    console.log('刪除回應:', response.data)

    // 業務失敗會被攔截器轉成 reject，走到這裡即代表成功
    notify.success('題目已成功刪除！')
    await fetchQuestions()
  } catch (error) {
    console.error('刪除失敗:', error)
    // 網路中斷、逾時由攔截器統一提示，這裡只處理伺服器有回應的錯誤
    if (error.response) notifyError(error, '刪除失敗：' + error.message)
  }
}
</script>

<template>
  <!-- 頁面頂部：標題 -->
  <div class="mb-6">
    <h2 class="text-xl font-semibold text-gray-800 dark:text-white/90">題庫管理</h2>
  </div>

  <!-- 表格 -->
  <div
    class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
    <CardHeader title="題目列表" :subtitle="`共 ${filteredQuestions.length} 筆資料`">
      <div class="flex items-center">
        <span class="relative block">
          <select
            v-model="selectedType"
            aria-label="題目類型"
            class="shadow-theme-xs focus:border-brand-300 focus:ring-brand-500/10 h-11 w-40 appearance-none rounded-lg border border-gray-300 bg-white pr-10 pl-4 text-sm text-gray-800 focus:ring-3 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white/90">
            <option v-for="cat in gameCategories" :key="cat" :value="cat">{{ cat }}</option>
          </select>
          <ChevronDown
            class="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-gray-500 dark:text-gray-400" />
        </span>
      </div>
      <BaseButton icon class="h-11 w-11" @click="openModal" title="新增題目">
        <Plus class="h-5 w-5" />
      </BaseButton>
    </CardHeader>
    <div class="max-w-full overflow-x-auto">
      <table class="w-full table-auto border-collapse">
        <thead>
          <tr class="border-b border-gray-100 text-center dark:border-gray-800">
            <th
              class="text-theme-xl px-4 py-4 tracking-wider text-gray-500 uppercase dark:text-white/90">
              編號
            </th>
            <th
              class="text-theme-xl px-4 py-4 tracking-wider text-gray-500 uppercase dark:text-white/90">
              題目類型
            </th>
            <th
              class="text-theme-xl px-4 py-4 tracking-wider text-gray-500 uppercase dark:text-white/90">
              題目內容
            </th>
            <th
              class="text-theme-xl px-4 py-4 tracking-wider text-gray-500 uppercase dark:text-white/90">
              詳細解答
            </th>
            <th
              class="text-theme-xl px-4 py-4 tracking-wider text-gray-500 uppercase dark:text-white/90">
              答案
            </th>
            <th
              class="text-theme-xl px-4 py-4 tracking-wider text-gray-500 uppercase dark:text-white/90">
              狀態
            </th>
            <th
              class="text-theme-xl px-4 py-4 tracking-wider text-gray-500 uppercase dark:text-white/90">
              獎勵
            </th>
            <th
              class="text-theme-xl px-4 py-4 tracking-wider text-gray-500 uppercase dark:text-white/90">
              形式
            </th>
            <th
              class="text-theme-xl py-4 pr-0 pl-4 text-right tracking-wider text-gray-500 uppercase dark:text-white/90">
              動作
            </th>
          </tr>
        </thead>
        <tbody v-if="isLoading">
          <tr><td colspan="9" class="py-10 text-center text-gray-500">資料載入中...</td></tr>
        </tbody>
        <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
          <tr
            v-for="(item, index) in filteredQuestions"
            :key="item.gameId"
            class="hover:bg-gray-50 dark:hover:bg-white/[0.02]">
            <td class="text-theme-sm px-4 py-4 text-center text-gray-500 dark:text-white/90">
              {{ index + 1 }}
            </td>
            <td class="text-theme-sm px-4 py-4 text-center text-gray-500 dark:text-white/90">
              {{ item.gameName }}
            </td>
            <td class="text-theme-sm max-w-xs px-4 py-4 text-left text-gray-500 dark:text-white/90">
              {{ item.questions }}
            </td>
            <td class="text-theme-sm max-w-xs px-4 py-4 text-left text-gray-500 dark:text-white/90">
              {{ item.answersDetail }}
            </td>
            <td class="px-4 py-4 text-center dark:text-white/90">
              <!-- 情況 A: 如果是問答題，顯示 是/否 -->
              <template v-if="item.type === '問答'">
                <span
                  :class="item.answers == 1 ? 'text-brand-success-600' : 'text-brand-error-400'"
                  class="font-medium">
                  {{ item.answers == 1 ? '是 (Y)' : '否 (N)' }}
                </span>
              </template>

              <!-- 情況 B: 如果是多選題，直接顯示選項數字 (例如 1, 2, 3, 4) -->
              <template v-else-if="item.type === '多選'">
                <span class="text-brand-info-600 font-medium">選項： {{ item.answers }}</span>
              </template>

              <!-- 其他情況 (保險起見) -->
              <template v-else>
                <span class="text-gray-500">{{ item.answers }}</span>
              </template>
            </td>
            <td class="px-4 py-4 text-center">
              <BaseTag size="sm" :variant="item.isActive ? 'success' : 'neutral'">
                {{ item.isActive ? '啓用' : '停用' }}
              </BaseTag>
            </td>
            <td
              class="text-theme-sm text-brand-info-600 px-4 py-4 text-center font-medium dark:text-white/90">
              {{ item.rewards }}
            </td>
            <td
              class="text-theme-sm text-brand-info-600 px-4 py-4 text-center font-medium dark:text-white/90">
              {{ item.type }}
            </td>
            <td class="py-4 pr-0 pl-4 text-right">
              <div class="flex items-center justify-end gap-2">
                <BaseButton icon @click="openModal(item)">
                  <EditIcon />
                </BaseButton>
                <BaseButton icon variant="danger" @click="deleteQuestion(item.gameId)">
                  <Trash2 />
                </BaseButton>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- Modal 新增題目-->
  <Modal v-if="isModalOpen" size="lg" @close="closeModal">
    <!-- Header -->
    <div
      class="flex items-center justify-between border-b border-gray-100 px-6 py-4 dark:border-gray-800">
      <h3 class="text-xl text-gray-800 dark:text-white">
        {{ isEditMode ? '編輯題目' : '新增題目' }}
      </h3>
      <BaseButton variant="ghost" @click="closeModal">
        <span class="text-2xl leading-none">&times;</span>
      </BaseButton>
    </div>

    <!-- Body (表單內容) -->
    <div class="custom-scrollbar max-h-[70vh] space-y-4 overflow-y-auto p-6">
      <!-- 題目類型 -->
      <div>
        <label class="text-theme-sm mb-1 block font-medium text-gray-700 dark:text-white">
          題目類型
          <span class="text-error-500">*</span>
        </label>
        <select
          v-model="newQuestion.GameName"
          class="text-theme-sm focus:border-brand-500 w-full rounded-lg border border-gray-300 px-4 py-2 outline-none dark:bg-gray-900 dark:text-gray-500">
          <option value="" disabled>請選擇既有類型</option>
          <!-- 使用 v-for 跑原本篩選用的 gameCategories，但排除「全部」 -->
          <option v-for="cat in gameCategories.filter((c) => c !== '全部')" :key="cat" :value="cat">
            {{ cat }}
          </option>
        </select>
      </div>

      <!-- 題目內容 -->
      <div>
        <label class="text-theme-sm mb-1 block font-medium text-gray-700 dark:text-white">
          題目內容
          <span class="text-error-500">*</span>
        </label>
        <textarea
          v-model="newQuestion.Questions"
          rows="3"
          placeholder="輸入題目內容"
          class="text-theme-sm focus:border-brand-500 w-full rounded-lg border border-gray-300 px-4 py-2 outline-none dark:text-gray-500"></textarea>
      </div>

      <div class="grid grid-cols-2 gap-4">
        <!-- 題目形式 (唯讀範例) -->
        <div>
          <label class="text-theme-sm mb-1 block font-medium text-gray-700 dark:text-white">
            題目形式
            <span class="text-error-500">*</span>
          </label>
          <select
            v-model="newQuestion.Type"
            class="text-theme-sm focus:border-brand-500 w-full rounded-lg border border-gray-300 px-4 py-2 outline-none dark:bg-gray-900 dark:text-gray-500">
            <option value="問答">問答</option>
            <!-- <option value="多選">多選</option> -->
          </select>
        </div>
        <!-- 正確答案 (根據形式動態顯示) -->
        <div>
          <label class="text-theme-sm mb-1 block font-medium text-gray-700 dark:text-white">
            正確答案
            <span class="text-error-500">*</span>
          </label>

          <!-- A 區塊：問答 -->
          <select
            v-if="newQuestion.Type === '問答'"
            v-model.number="newQuestion.Answers"
            class="text-theme-sm focus:border-brand-500 w-full rounded-lg border border-gray-300 px-4 py-2 transition-all outline-none dark:text-gray-500">
            <option :value="1">是 (Yes)</option>
            <option :value="0">否 (No)</option>
          </select>

          <!-- B 區塊：多選 (如果 Type 不是問答，就顯示這個) -->
          <select
            v-else
            v-model.number="newQuestion.Answers"
            class="text-theme-sm focus:border-brand-500 w-full rounded-lg border border-gray-300 px-4 py-2 transition-all outline-none dark:text-gray-500">
            <option :value="1">1</option>
            <option :value="2">2</option>
            <option :value="3">3</option>
            <option :value="4">4</option>
          </select>
        </div>
      </div>

      <!-- 詳細解答 -->
      <div>
        <label class="text-theme-sm mb-1 block font-medium text-gray-700 dark:text-white">
          詳細解答
          <span class="text-error-500">*</span>
        </label>
        <textarea
          v-model="newQuestion.AnswersDetail"
          rows="3"
          placeholder="輸入詳細解答"
          class="text-theme-sm focus:border-brand-500 w-full rounded-lg border border-gray-300 px-4 py-2 outline-none dark:text-gray-500"></textarea>
      </div>

      <div class="grid grid-cols-2 gap-4">
        <!-- 解題獎勵 -->
        <div>
          <label class="text-theme-sm mb-1 block font-medium text-gray-700 dark:text-white">
            解題獎勵 (點數)
            <span class="text-error-500">*</span>
          </label>
          <select
            v-model.number="newQuestion.Rewards"
            class="text-theme-sm focus:border-brand-500 w-full rounded-lg border border-gray-300 px-4 py-2 outline-none dark:bg-gray-900 dark:text-gray-500">
            <option :value="10">10 點</option>
            <option :value="20">20 點</option>
            <option :value="30">30 點</option>
          </select>
        </div>

        <!-- 啟用狀態 (改回 Select 方式) -->
        <div>
          <label class="text-theme-sm mb-1 block font-medium text-gray-700 dark:text-white">
            啓用狀態
            <span class="text-error-500">*</span>
          </label>
          <select
            v-model="newQuestion.IsActive"
            class="text-theme-sm focus:border-brand-500 w-full rounded-lg border border-gray-300 px-4 py-2 transition-all outline-none dark:text-gray-500">
            <option :value="true">啓用</option>
            <option :value="false">停用</option>
          </select>
        </div>
      </div>
    </div>
    <!-- Footer -->
    <div
      class="flex items-center justify-end gap-3 border-t border-gray-100 bg-gray-50/50 px-6 py-4 dark:border-gray-800 dark:bg-gray-900/50">
      <BaseButton @click="saveQuestion" :loading="isSubmitting">
        {{ isSubmitting ? '處理中...' : isEditMode ? '確認修改' : '確認新增' }}
      </BaseButton>
      <BaseButton variant="outline" @click="closeModal">取消</BaseButton>
    </div>
  </Modal>
</template>
