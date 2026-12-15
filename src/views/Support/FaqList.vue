<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Plus, Edit, Trash2, X, HelpCircle } from 'lucide-vue-next'
import request from '@/api/axios'
import { notify, notifyError } from '@/composables/useNotify'
import { formatDate, rowNumber } from '@/composables/useFormatDate'
import Modal from '@/components/base/ui/Modal.vue'
import BaseButton from '@/components/base/ui/BaseButton.vue'
import CardHeader from '@/components/common/CardHeader.vue'
import BaseTag from '@/components/base/ui/BaseTag.vue'
import { confirm } from '@/composables/useConfirm'

// 後端 DTO 序列化後欄位為 faqid，mock 則同時提供 faqId，兩者都相容
const getFaqId = (item) => item.faqId ?? item.faqid

const faqData = ref([])
const currentPage = ref(1)
const totalPages = ref(1)
const isLoading = ref(false)

const loadFaqData = async (page = 1) => {
  isLoading.value = true
  try {
    const response = await request.get('/Support/Faq', { params: { page, pageSize: 10 } })
    const result = response.data
    faqData.value = result.items
    currentPage.value = result.currentPage
    totalPages.value = result.totalPages
  } catch (error) {
    console.error('無法連線到API:', error)
    notifyError(error, '載入常見問題失敗，請稍後再試')
  } finally {
    isLoading.value = false
  }
}

const changePage = (newPage) => {
  if (newPage >= 1 && newPage <= totalPages.value) {
    loadFaqData(newPage)
  }
}

onMounted(() => {
  loadFaqData(1)
})

const getStatusText = (status) => {
  return status ? status : '未知'
}

const statusVariantMap = {
  已發佈: 'success',
  已下架: 'danger',
  待發佈: 'warning',
}
const getStatusVariant = (status) => statusVariantMap[status] ?? 'neutral'

const showCreateModal = ref(false)
const isSubmitting = ref(false)

const newFaq = reactive({
  questionType: '',
  question: '',
  answer: '',
  note: '',
})

const openCreateModal = () => {
  newFaq.questionType = ''
  newFaq.question = ''
  newFaq.answer = ''
  newFaq.note = ''
  showCreateModal.value = true
}

const submitCreate = async () => {
  if (!newFaq.questionType || !newFaq.question || !newFaq.answer) {
    notify.warning('請填寫必填欄位 (*)')
    return
  }

  isSubmitting.value = true
  try {
    await request.post('/Support/Faq', {
      questionType: newFaq.questionType,
      question: newFaq.question,
      answer: newFaq.answer,
      note: newFaq.note,
    })

    showCreateModal.value = false
    loadFaqData(1)
    notify.success('新增成功！')
  } catch (error) {
    console.error('API 錯誤:', error)
    notifyError(error, '新增失敗，請檢查資料格式')
  } finally {
    isSubmitting.value = false
  }
}

const showEditModal = ref(false)
const isEditing = ref(false)

const currentEditFaq = reactive({
  faqId: 0,
  questionType: '',
  question: '',
  answer: '',
  note: '',
  status: '',
})

const openEditModal = (item) => {
  currentEditFaq.faqId = getFaqId(item)
  currentEditFaq.questionType = item.questionType
  currentEditFaq.question = item.question
  currentEditFaq.answer = item.answer || ''
  currentEditFaq.note = item.note || ''
  currentEditFaq.status = item.status || '待發佈'

  showEditModal.value = true
}

const submitEdit = async () => {
  if (!currentEditFaq.questionType || !currentEditFaq.question || !currentEditFaq.answer) {
    notify.warning('請填寫必填欄位 (*)')
    return
  }

  isEditing.value = true
  try {
    await request.put(`/Support/Faq/${currentEditFaq.faqId}`, {
      questionType: currentEditFaq.questionType,
      question: currentEditFaq.question,
      answer: currentEditFaq.answer,
      note: currentEditFaq.note,
      status: currentEditFaq.status,
    })

    showEditModal.value = false
    loadFaqData(currentPage.value)
    notify.success('修改成功！')
  } catch (error) {
    console.error('API 錯誤:', error)
    notifyError(error, '修改失敗，請檢查資料格式')
  } finally {
    isEditing.value = false
  }
}

const openDeleteModal = async (id) => {
  if (!id) return
  if (
    !(await confirm('確定要刪除嗎？此動作執行後將無法復原。', {
      danger: true,
      confirmText: '刪除',
    }))
  )
    return

  try {
    await request.patch(`/Support/Faq/${id}`)
    loadFaqData(currentPage.value)
    notify.success('刪除成功！')
  } catch (error) {
    console.error('API 錯誤:', error)
    notifyError(error, '刪除失敗，請檢查 API 設定')
  }
}
</script>

<template>
  <div>
    <div class="mb-6 flex items-center justify-between">
      <h2 class="flex items-center gap-2 text-xl font-semibold text-gray-800 dark:text-white/90">
        <HelpCircle class="text-brand-info-500 h-6 w-6" />
        常見問題管理
      </h2>
    </div>

    <div class="rounded-sm border border-gray-200 bg-white shadow-sm">
      <div class="px-5 pt-5">
        <CardHeader title="常見問題列表" subtitle="預設顯示10筆資料">
          <BaseButton icon class="h-11 w-11" @click="openCreateModal" title="新增常見問題">
            <Plus class="h-5 w-5" />
          </BaseButton>
        </CardHeader>
      </div>
      <div class="max-w-full overflow-x-auto">
        <table class="w-full table-auto">
          <thead>
            <tr class="bg-gray-300 text-center">
              <th class="px-4 py-4 font-bold text-gray-700">NO.</th>
              <th class="px-4 py-4 font-bold text-gray-700">類型</th>
              <th class="max-w-64 px-4 py-4 font-bold text-gray-700">問題</th>
              <th class="px-4 py-4 font-bold text-gray-700">建立日期</th>
              <th class="px-4 py-4 text-center font-bold text-gray-700">狀態</th>
              <th class="py-4 pr-5 pl-4 text-right font-bold text-gray-700">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="isLoading">
              <td colspan="6" class="py-8 text-center text-gray-500">資料載入中...</td>
            </tr>
            <tr v-else-if="faqData.length === 0">
              <td colspan="6" class="py-8 text-center text-gray-500">目前沒有常見問題資料</td>
            </tr>
            <template v-else>
              <tr
                v-for="(item, index) in faqData"
                :key="getFaqId(item)"
                class="border-b border-gray-100 transition hover:bg-gray-200">
                <td class="px-4 py-3 text-center">{{ rowNumber(currentPage, index) }}</td>
                <td class="px-4 py-3 text-center">{{ item.questionType }}</td>
                <td class="max-w-64 truncate px-4 py-3 text-center" :title="item.question">
                  {{ item.question }}
                </td>
                <td class="px-4 py-3 text-center">{{ formatDate(item.createAt) }}</td>

                <td class="px-4 py-3 text-center">
                  <BaseTag :variant="getStatusVariant(item.status)">
                    {{ getStatusText(item.status) }}
                  </BaseTag>
                </td>

                <td class="py-3 pr-5 pl-4 text-right">
                  <div class="flex items-center justify-end gap-2">
                    <BaseButton variant="info" icon @click="openEditModal(item)" title="編輯">
                      <Edit class="h-5 w-5" />
                    </BaseButton>
                    <BaseButton
                      variant="danger"
                      icon
                      @click="openDeleteModal(getFaqId(item))"
                      title="刪除">
                      <Trash2 class="h-5 w-5" />
                    </BaseButton>
                  </div>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>

      <div class="flex items-center justify-between border-t border-gray-200 bg-white px-6 py-4">
        <span class="text-sm text-gray-700">
          目前顯示第
          <span class="font-medium">{{ currentPage }}</span>
          頁，共
          <span class="font-medium">{{ totalPages }}</span>
          頁
        </span>
        <div class="flex gap-2">
          <BaseButton
            variant="outline"
            size="sm"
            @click="changePage(currentPage - 1)"
            :disabled="currentPage === 1">
            上一頁
          </BaseButton>

          <BaseButton
            variant="outline"
            size="sm"
            @click="changePage(currentPage + 1)"
            :disabled="currentPage === totalPages">
            下一頁
          </BaseButton>
        </div>
      </div>
    </div>
  </div>

  <Modal v-if="showCreateModal" size="lg" @close="showCreateModal = false">
    <div class="flex items-center justify-between border-b border-gray-200 px-6 py-4">
      <div>
        <h3 class="text-xl font-bold text-gray-800">新增項目</h3>
        <p class="mt-2 text-sm text-gray-500">
          ※請輸入常見問題項目
          <span class="text-red-500">* 必填 *</span>
        </p>
      </div>
      <BaseButton variant="ghost" @click="showCreateModal = false">
        <X class="h-6 w-6" />
      </BaseButton>
    </div>

    <div class="space-y-4 p-6">
      <div>
        <label class="mb-2 block text-sm font-medium text-gray-700">
          類型
          <span class="text-red-500">*</span>
        </label>
        <select
          v-model="newFaq.questionType"
          class="focus:border-brand-info-500 focus:ring-brand-info-500 w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-1 focus:outline-none">
          <option value="" disabled>-- 請選擇問題類型 --</option>
          <option value="帳號問題">帳號問題</option>
          <option value="領養諮詢">領養諮詢</option>
          <option value="互動遊戲">互動遊戲</option>
          <option value="健康護照">健康護照</option>
        </select>
      </div>

      <div>
        <label class="mb-2 block text-sm font-medium text-gray-700">
          問題
          <span class="text-red-500">*</span>
        </label>
        <input
          type="text"
          v-model="newFaq.question"
          class="focus:border-brand-info-500 focus:ring-brand-info-500 w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-1 focus:outline-none" />
      </div>

      <div>
        <label class="mb-2 block text-sm font-medium text-gray-700">
          回答
          <span class="text-red-500">*</span>
        </label>
        <textarea
          v-model="newFaq.answer"
          rows="4"
          class="focus:border-brand-info-500 focus:ring-brand-info-500 w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-1 focus:outline-none"></textarea>
      </div>

      <div>
        <label class="mb-2 block text-sm font-medium text-gray-700">備註</label>
        <textarea
          v-model="newFaq.note"
          rows="2"
          placeholder="若沒有，請寫「無」"
          class="focus:border-brand-info-500 focus:ring-brand-info-500 w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-1 focus:outline-none"></textarea>
      </div>
    </div>

    <template #footer>
      <BaseButton @click="submitCreate" :loading="isSubmitting">
        <span v-if="isSubmitting">處理中...</span>
        <span v-else>確認新增</span>
      </BaseButton>
      <BaseButton variant="outline" @click="showCreateModal = false">取消</BaseButton>
    </template>
  </Modal>

  <Modal v-if="showEditModal" size="lg" @close="showEditModal = false">
    <div
      class="sticky top-0 z-1 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
      <div>
        <h3 class="text-xl font-bold text-gray-800">修改項目</h3>
        <p class="mt-2 text-sm text-gray-500">
          ※請修改常見問題內容
          <span class="text-red-500">* 必填 *</span>
        </p>
      </div>
      <BaseButton variant="ghost" @click="showEditModal = false">
        <X class="h-6 w-6" />
      </BaseButton>
    </div>
    <div class="space-y-4 p-6">
      <div>
        <label class="mb-2 block text-sm font-medium text-gray-700">
          類型
          <span class="text-red-500">*</span>
        </label>
        <select
          v-model="currentEditFaq.questionType"
          class="focus:border-brand-info-500 focus:ring-brand-info-500 w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-1 focus:outline-none">
          <option value="帳號問題">帳號問題</option>
          <option value="領養諮詢">領養諮詢</option>
          <option value="互動遊戲">互動遊戲</option>
          <option value="健康護照">健康護照</option>
        </select>
      </div>

      <div>
        <label class="mb-2 block text-sm font-medium text-gray-700">
          問題
          <span class="text-red-500">*</span>
        </label>
        <input
          type="text"
          v-model="currentEditFaq.question"
          class="focus:border-brand-info-500 focus:ring-brand-info-500 w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-1 focus:outline-none" />
      </div>

      <div>
        <label class="mb-2 block text-sm font-medium text-gray-700">
          回答
          <span class="text-red-500">*</span>
        </label>
        <textarea
          v-model="currentEditFaq.answer"
          rows="4"
          class="focus:border-brand-info-500 focus:ring-brand-info-500 w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-1 focus:outline-none"></textarea>
      </div>

      <div class="h-2"></div>

      <div>
        <label class="mb-2 block text-sm font-medium text-gray-700">備註</label>
        <textarea
          v-model="currentEditFaq.note"
          rows="2"
          class="focus:border-brand-info-500 focus:ring-brand-info-500 w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-1 focus:outline-none"></textarea>
      </div>

      <div>
        <label class="mb-2 block text-sm font-medium text-gray-700">
          發佈狀態
          <span class="text-red-500">*</span>
        </label>
        <select
          v-model="currentEditFaq.status"
          class="focus:border-brand-info-500 focus:ring-brand-info-500 w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-1 focus:outline-none">
          <option value="待發佈">待發佈</option>
          <option value="已發佈">已發佈</option>
          <option value="已下架">已下架</option>
        </select>
      </div>
    </div>

    <template #footer>
      <BaseButton @click="submitEdit" :loading="isEditing">
        <span v-if="isEditing">處理中...</span>
        <span v-else>確認修改</span>
      </BaseButton>
      <BaseButton variant="outline" @click="showEditModal = false">取消</BaseButton>
    </template>
  </Modal>
</template>
