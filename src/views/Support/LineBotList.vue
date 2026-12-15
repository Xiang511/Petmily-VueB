<script setup>
import { ref, reactive, onMounted } from 'vue'
import { MessageCircle, Send, X, Bot } from 'lucide-vue-next'
import request from '@/api/axios'
import { notify, notifyError } from '@/composables/useNotify'
import Modal from '@/components/base/ui/Modal.vue'
import BaseButton from '@/components/base/ui/BaseButton.vue'
import CardHeader from '@/components/common/CardHeader.vue'
import BaseTag from '@/components/base/ui/BaseTag.vue'

const lineMessages = ref([])
const currentPage = ref(1)
const totalPages = ref(1)
const isLoading = ref(false)

// 讀取API
const loadLineMessages = async (page = 1) => {
  isLoading.value = true
  try {
    const response = await request.get('/LineBot', { params: { page } })
    const result = response.data

    lineMessages.value =
      result.items.map((item) => ({
        messageId: item.id,
        userName: `會員 ${item.userId}`,
        userId: item.userId,
        message: item.chatContent,
        createAt: formatDate(item.chatDate),
        status: item.status || '未回覆',
      })) || []

    totalPages.value = result.totalPages || 1
    currentPage.value = page
  } catch (error) {
    console.error('取得 LINE 訊息失敗:', error)
  } finally {
    isLoading.value = false
  }
}

const changePage = (newPage) => {
  if (newPage >= 1 && newPage <= totalPages.value) {
    currentPage.value = newPage
    loadLineMessages(newPage)
  }
}

onMounted(() => {
  loadLineMessages(1)
})

const statusVariantMap = {
  已回覆: 'success',
  未回覆: 'danger',
}
const getStatusVariant = (status) => statusVariantMap[status] ?? 'neutral'

const showReplyModal = ref(false)
const isSubmitting = ref(false)

const currentReply = reactive({
  messageId: 0,
  userName: '',
  userId: '', // LINE的UserID，未來串API回傳訊息時用
  userMessage: '',
  replyText: '',
})

const openReplyModal = (item) => {
  currentReply.messageId = item.messageId
  currentReply.userName = item.userName
  currentReply.userId = item.userId
  currentReply.userMessage = item.message
  currentReply.replyText = ''
  showReplyModal.value = true
}

const submitReply = async () => {
  if (!currentReply.replyText) {
    notify.warning('請填寫回覆內容')
    return
  }

  isSubmitting.value = true
  try {
    // 呼叫C#的Reply API，網址帶上當前訊息的ID
    await request.post(`/LineBot/${currentReply.messageId}/reply`, {
      replyText: currentReply.replyText,
    })

    notify.success(`已成功發送 LINE 訊息給 ${currentReply.userName}！`)
    showReplyModal.value = false
    loadLineMessages()
  } catch (error) {
    console.error('API 錯誤:', error)
    notifyError(error, '回覆發送失敗，請檢查後端狀態')
  } finally {
    isSubmitting.value = false
  }
}

// 格式化日期時間的輔助函式
const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}`
}
</script>

<template>
  <div class="relative">
    <div class="mb-6 flex items-center justify-between">
      <h2 class="flex items-center gap-2 text-xl font-semibold text-gray-800 dark:text-white/90">
        <Bot class="h-6 w-6 text-[#06C755]" />
        LINE BOT 客服管理
      </h2>
    </div>

    <div class="rounded-sm border border-gray-200 bg-white shadow-sm">
      <div class="px-5 pt-5">
        <CardHeader title="LINE 訊息列表" subtitle="預設顯示10筆資料" />
      </div>
      <div class="max-w-full overflow-x-auto">
        <table class="w-full table-auto">
          <thead>
            <tr class="bg-gray-300 text-center">
              <th class="w-20 px-3 py-4 font-bold text-gray-700">NO.</th>
              <th class="px-4 py-4 font-bold text-gray-700">收到時間</th>
              <th class="px-4 py-4 font-bold text-gray-700">LINE 暱稱</th>
              <th class="max-w-64 px-4 py-4 font-bold text-gray-700">訊息內容</th>
              <th class="px-4 py-4 text-center font-bold text-gray-700">狀態</th>
              <th class="w-32 py-4 pr-5 pl-4 text-right font-bold text-gray-700">操作</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            <tr v-if="isLoading">
              <td colspan="5" class="py-8 text-center text-gray-500">資料載入中...</td>
            </tr>
            <tr
              v-for="(item, index) in lineMessages"
              :key="item.messageId"
              class="text-center transition-colors hover:bg-gray-200">
              <td class="px-3 py-4 text-center font-medium text-gray-700">
                {{ (currentPage - 1) * 10 + index + 1 }}
              </td>
              <td class="px-6 py-4">{{ item.createAt }}</td>
              <td class="px-6 py-4 font-medium text-gray-800">{{ item.userName }}</td>
              <td class="max-w-xs truncate px-6 py-4" :title="item.message">{{ item.message }}</td>
              <td class="px-6 py-4 text-center">
                <BaseTag :variant="getStatusVariant(item.status)">
                  {{ item.status }}
                </BaseTag>
              </td>
              <td class="py-4 pr-5 pl-6 text-right">
                <BaseButton icon @click="openReplyModal(item)" title="回覆">
                  <MessageCircle class="h-5 w-5" />
                </BaseButton>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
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

  <Modal v-if="showReplyModal" size="lg" @close="showReplyModal = false">
    <div class="flex shrink-0 items-center justify-between border-b border-gray-200 px-6 py-4">
      <h3 class="flex items-center gap-2 text-xl font-bold text-gray-800">
        <MessageCircle class="h-5 w-5 text-[#06C755]" />
        回覆 LINE 訊息
      </h3>
      <BaseButton variant="ghost" @click="showReplyModal = false">
        <X class="h-6 w-6" />
      </BaseButton>
    </div>

    <div class="space-y-6 overflow-y-auto p-6">
      <!-- 上半部 -->
      <div class="relative rounded-lg border border-gray-100 bg-gray-50 p-4">
        <div
          class="absolute top-4 -left-2 h-4 w-4 rotate-45 border-t border-l border-gray-100 bg-gray-50"></div>
        <div class="mb-2 flex items-center justify-between">
          <span class="font-bold text-gray-700">{{ currentReply.userName }}</span>
        </div>
        <div class="text-gray-700">{{ currentReply.userMessage }}</div>
      </div>

      <!-- 下半部 -->
      <div>
        <label class="mb-2 block text-sm font-medium text-gray-700">
          客服回覆 (將直接發送到對方的 LINE)
        </label>
        <textarea
          v-model="currentReply.replyText"
          rows="5"
          placeholder="請輸入回覆訊息..."
          class="w-full rounded-md border border-gray-300 px-4 py-3 focus:border-[#06C755] focus:ring-1 focus:ring-[#06C755] focus:outline-none"></textarea>
      </div>
    </div>

    <template #footer>
      <BaseButton @click="submitReply" :loading="isSubmitting">
        <span v-if="isSubmitting">傳送中...</span>
        <span v-else class="flex items-center gap-1">立即發送</span>
      </BaseButton>
      <BaseButton variant="outline" @click="showReplyModal = false">取消</BaseButton>
    </template>
  </Modal>
</template>
