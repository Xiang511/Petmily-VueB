<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Mail, Plus, Edit, Trash2, X } from 'lucide-vue-next'
import request from '@/api/axios'
import { notify, notifyError } from '@/composables/useNotify'
import Modal from '@/components/base/ui/Modal.vue'
import BaseButton from '@/components/base/ui/BaseButton.vue'
import BaseTag from '@/components/base/ui/BaseTag.vue'
import { confirm } from '@/composables/useConfirm'

const newsletterData = ref([])
const currentPage = ref(1)
const totalPages = ref(1)
const isLoading = ref(false)

const loadNewsletterData = async (page = 1) => {
  isLoading.value = true
  try {
    const response = await request.get('/ENewsletter', { params: { page } })
    const result = response.data
    newsletterData.value = result.items || []
    totalPages.value = result.totalPages || 1
    currentPage.value = page
  } catch (error) {
    console.error('取得電子報資料失敗:', error)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  loadNewsletterData(1)
})

const formatDate = (dateStr) => {
  if (!dateStr || dateStr.startsWith('0001')) return '-'
  const d = new Date(dateStr)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

const statusVariantMap = {
  已發送: 'success',
  預約發送: 'warning',
  草稿: 'info',
  已下架: 'danger',
}
const getStatusVariant = (status) => statusVariantMap[status] ?? 'neutral'

const getCategoryStyle = (category) => {
  switch (category) {
    case '活動公告':
      return 'bg-purple-200 text-purple-800 border border-purple-500'
    case '認養資訊':
      return 'bg-rose-200 text-rose-800 border border-rose-500'
    case '飼養知識':
      return 'bg-teal-200 text-teal-800 border border-teal-500'
    case '遊戲挑戰':
      return 'bg-amber-200 text-amber-800 border border-amber-500'
    default:
      return 'bg-gray-200 text-gray-800 border border-gray-500'
  }
}

const showCreateModal = ref(false)
const isSubmitting = ref(false)

const newNewsletter = reactive({
  title: '',
  summary: '',
  content: '',
  image: '',
  category: '活動公告',
  status: '待發佈',
  note: '',
})

const openCreateModal = () => {
  newNewsletter.title = ''
  newNewsletter.summary = ''
  newNewsletter.content = ''
  newNewsletter.image = ''
  newNewsletter.category = '活動公告'
  newNewsletter.status = '待發佈'
  newNewsletter.note = ''
  showCreateModal.value = true
}

const submitCreate = async () => {
  if (
    !newNewsletter.title ||
    !newNewsletter.summary ||
    !newNewsletter.content ||
    !newNewsletter.category ||
    !newNewsletter.status
  ) {
    notify.warning('請填寫必填欄位 (*)')
    return
  }
  isSubmitting.value = true
  try {
    await request.post('/ENewsletter', newNewsletter)
    showCreateModal.value = false
    loadNewsletterData(1)
    notify.success('電子報新增成功！')
  } catch (error) {
    console.error('API 錯誤:', error)
    notifyError(error, '新增失敗，請檢查資料格式')
  } finally {
    isSubmitting.value = false
  }
}

const showEditModal = ref(false)
const isEditing = ref(false)

const currentEditNewsletter = reactive({
  newsletterId: null,
  publishDate: '',
  title: '',
  summary: '',
  content: '',
  image: '',
  category: '活動公告',
  status: '待發佈',
  userId: 1,
  note: '',
})

const openEditModal = (item) => {
  currentEditNewsletter.newsletterId = item.newsLetterId || item.newsletterId
  currentEditNewsletter.publishDate = item.publishDate
  currentEditNewsletter.title = item.title
  currentEditNewsletter.summary = item.summary || ''
  currentEditNewsletter.content = item.content
  currentEditNewsletter.image = item.image || ''
  currentEditNewsletter.image = item.image || ''
  currentEditNewsletter.category = item.category || '活動公告'
  currentEditNewsletter.status = item.status || '待發佈'
  currentEditNewsletter.note = item.note || ''
  showEditModal.value = true
  newNewsletter.userId = 1
}

const submitEdit = async () => {
  if (
    !currentEditNewsletter.title ||
    !currentEditNewsletter.summary ||
    !currentEditNewsletter.content ||
    !currentEditNewsletter.category ||
    !currentEditNewsletter.status
  ) {
    notify.warning('請填寫必填欄位 (*)')
    return
  }
  isEditing.value = true
  try {
    await request.put(`/ENewsletter/${currentEditNewsletter.newsletterId}`, {
      newsLetterId: currentEditNewsletter.newsletterId,
      publishDate: currentEditNewsletter.publishDate,
      title: currentEditNewsletter.title,
      summary: currentEditNewsletter.summary,
      content: currentEditNewsletter.content,
      image: currentEditNewsletter.image,
      category: currentEditNewsletter.category,
      status: currentEditNewsletter.status,
      note: currentEditNewsletter.note,
      userId: 1,
    })
    showEditModal.value = false
    loadNewsletterData(currentPage.value)
    notify.success('電子報修改成功！')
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
    await request.patch(`/ENewsletter/${id}`)
    loadNewsletterData(currentPage.value)
    notify.success('刪除成功！')
  } catch (error) {
    console.error('API 錯誤:', error)
    notifyError(error, '刪除失敗')
  }
}

const changePage = (newPage) => {
  if (newPage >= 1 && newPage <= totalPages.value) {
    currentPage.value = newPage
    loadNewsletterData(newPage)
  }
}
</script>

<template>
  <div class="relative p-6">
    <div class="mb-6 flex items-center justify-between">
      <h2 class="flex items-center gap-2 text-2xl font-bold text-gray-800">
        <Mail class="text-brand-info-500 h-6 w-6" />
        電子報管理
      </h2>
      <BaseButton icon @click="openCreateModal" title="新增電子報">
        <Plus class="h-5 w-5" />
      </BaseButton>
    </div>

    <div class="rounded-sm border border-gray-200 bg-white shadow-sm">
      <div class="max-w-full overflow-x-auto">
        <table class="w-full table-auto">
          <thead>
            <tr class="bg-gray-300 text-center">
              <th class="w-20 px-3 py-4 font-bold text-gray-700">NO.</th>
              <th class="px-4 py-4 font-bold text-gray-700">建立日期</th>
              <th class="px-4 py-4 font-bold text-gray-700">類別</th>
              <th class="px-4 py-4 font-bold text-gray-700">電子報標題</th>
              <th class="px-4 py-4 font-bold text-gray-700">內容</th>
              <th class="px-4 py-4 text-center font-bold text-gray-700">狀態</th>
              <th class="w-32 px-4 py-4 text-center font-bold text-gray-700">操作</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200 text-center">
            <tr v-if="isLoading">
              <td colspan="7" class="py-8 text-center text-gray-500">資料載入中...</td>
            </tr>
            <tr v-else-if="newsletterData.length === 0">
              <td colspan="7" class="py-8 text-center text-gray-500">目前沒有電子報資料</td>
            </tr>

            <tr
              v-for="(item, index) in newsletterData"
              :key="item.newsLetterId || item.newsletterId"
              class="text-center text-base transition-colors hover:bg-gray-200">
              <td class="px-3 py-4 text-center font-medium text-gray-700">
                {{ (currentPage - 1) * 10 + index + 1 }}
              </td>

              <td class="px-6 py-4 text-center text-gray-700">
                {{ formatDate(item.publishDate) }}
              </td>

              <td class="px-6 py-4 text-center">
                <span
                  :class="getCategoryStyle(item.category)"
                  class="rounded px-2.5 py-1 text-sm font-medium shadow-sm">
                  {{ item.category || '-' }}
                </span>
              </td>

              <td
                class="max-w-45 truncate px-6 py-4 text-center font-medium text-gray-800"
                :title="item.title">
                {{ item.title }}
              </td>

              <td
                class="max-w-62.5 truncate px-6 py-4 text-center text-sm text-gray-500"
                :title="item.content">
                {{ item.content || '-' }}
              </td>

              <td class="px-6 py-4 text-center">
                <BaseTag :variant="getStatusVariant(item.status)">
                  {{ item.status || '待發佈' }}
                </BaseTag>
              </td>

              <td class="px-6 py-4 text-center">
                <div class="flex items-center justify-center gap-2">
                  <BaseButton
                    variant="info"
                    icon
                    size="sm"
                    @click="openEditModal(item)"
                    title="編輯">
                    <Edit class="h-4 w-4" />
                  </BaseButton>
                  <BaseButton
                    variant="danger"
                    icon
                    size="sm"
                    @click="openDeleteModal(item.newsLetterId || item.newsletterId)"
                    title="刪除">
                    <Trash2 class="h-4 w-4" />
                  </BaseButton>
                </div>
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

  <Modal v-if="showCreateModal" size="lg" @close="showCreateModal = false">
    <div
      class="sticky top-0 z-1 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
      <div>
        <h3 class="text-xl font-bold text-gray-800">新增電子報</h3>
        <p class="mt-1 text-sm text-gray-500"><span class="text-red-500">* 必填 *</span></p>
      </div>
      <BaseButton variant="ghost" @click="showCreateModal = false">
        <X class="h-6 w-6" />
      </BaseButton>
    </div>
    <div class="space-y-4 p-6">
      <div>
        <label class="mb-2 block text-sm font-medium text-gray-700">
          標題
          <span class="text-red-500">*</span>
        </label>
        <input
          type="text"
          v-model="newNewsletter.title"
          placeholder="例如：12月寵物領養快訊"
          class="focus:border-brand-info-500 focus:ring-brand-info-500 w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-1 focus:outline-none" />
      </div>

      <div>
        <label class="mb-2 block text-sm font-medium text-gray-700">
          摘要
          <span class="text-red-500">*</span>
        </label>
        <input
          type="text"
          v-model="newNewsletter.summary"
          placeholder="請輸入顯示在列表的簡短摘要"
          class="focus:border-brand-info-500 focus:ring-brand-info-500 w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-1 focus:outline-none" />
      </div>

      <div>
        <label class="mb-2 block text-sm font-medium text-gray-700">圖片網址</label>
        <input
          type="text"
          v-model="newNewsletter.image"
          placeholder="例如：https://images.unsplash.com/..."
          class="focus:border-brand-info-500 focus:ring-brand-info-500 w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-1 focus:outline-none" />
      </div>

      <div>
        <label class="mb-2 block text-sm font-medium text-gray-700">
          內容
          <span class="text-red-500">*</span>
        </label>
        <textarea
          v-model="newNewsletter.content"
          rows="5"
          class="focus:border-brand-info-500 focus:ring-brand-info-500 w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-1 focus:outline-none"></textarea>
      </div>

      <div class="flex gap-4">
        <div class="flex-1">
          <label class="mb-2 block text-sm font-medium text-gray-700">
            類別
            <span class="text-red-500">*</span>
          </label>
          <select
            v-model="newNewsletter.category"
            class="focus:border-brand-info-500 focus:ring-brand-info-500 w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-1 focus:outline-none">
            <option value="活動公告">活動公告</option>
            <option value="認養資訊">認養資訊</option>
            <option value="飼養知識">飼養知識</option>
            <option value="遊戲挑戰">遊戲挑戰</option>
            <option value="其它類別">其它類別</option>
          </select>
        </div>

        <div class="flex-1">
          <label class="mb-2 block text-sm font-medium text-gray-700">
            狀態
            <span class="text-red-500">*</span>
          </label>
          <select
            v-model="newNewsletter.status"
            class="focus:border-brand-info-500 focus:ring-brand-info-500 w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-1 focus:outline-none">
            <option value="草稿">草稿</option>
            <option value="預約發送">預約發送</option>
            <option value="已發送">已發送</option>
            <option value="已下架">已下架</option>
          </select>
        </div>
      </div>

      <div>
        <label class="mb-2 block text-sm font-medium text-gray-700">內部備註</label>
        <input
          type="text"
          v-model="newNewsletter.note"
          placeholder="僅限後台查看的備註說明..."
          class="focus:border-brand-info-500 focus:ring-brand-info-500 w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-1 focus:outline-none" />
      </div>

      <div class="flex items-center justify-between border-t border-gray-200 px-6 py-4">
        <BaseButton variant="danger" @click="showCreateModal = false">取消新增並返回</BaseButton>
        <BaseButton variant="info" @click="submitCreate" :loading="isSubmitting">
          <span v-if="isSubmitting">處理中...</span>
          <span v-else>確認新增</span>
        </BaseButton>
      </div>
    </div>
  </Modal>

  <Modal v-if="showEditModal" size="lg" @close="showEditModal = false">
    <div
      class="sticky top-0 z-1 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
      <div>
        <h3 class="text-xl font-bold text-gray-800">修改電子報</h3>
        <p class="mt-1 text-sm text-gray-500"><span class="text-red-500">* 必填 *</span></p>
      </div>
      <BaseButton variant="ghost" @click="showEditModal = false">
        <X class="h-6 w-6" />
      </BaseButton>
    </div>

    <div class="space-y-4 p-6">
      <div>
        <label class="mb-2 block text-sm font-medium text-gray-700">
          標題
          <span class="text-red-500">*</span>
        </label>
        <input
          type="text"
          v-model="currentEditNewsletter.title"
          class="focus:border-brand-info-500 focus:ring-brand-info-500 w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-1 focus:outline-none" />
      </div>

      <div>
        <label class="mb-2 block text-sm font-medium text-gray-700">
          摘要
          <span class="text-red-500">*</span>
        </label>
        <input
          type="text"
          v-model="currentEditNewsletter.summary"
          class="focus:border-brand-info-500 focus:ring-brand-info-500 w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-1 focus:outline-none" />
      </div>

      <div>
        <label class="mb-2 block text-sm font-medium text-gray-700">圖片網址</label>
        <input
          type="text"
          v-model="currentEditNewsletter.image"
          class="focus:border-brand-info-500 focus:ring-brand-info-500 w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-1 focus:outline-none" />
      </div>

      <div>
        <label class="mb-2 block text-sm font-medium text-gray-700">
          內容
          <span class="text-red-500">*</span>
        </label>
        <textarea
          v-model="currentEditNewsletter.content"
          rows="5"
          class="focus:border-brand-info-500 focus:ring-brand-info-500 w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-1 focus:outline-none"></textarea>
      </div>

      <div class="flex gap-4">
        <div class="flex-1">
          <label class="mb-2 block text-sm font-medium text-gray-700">類別</label>
          <select
            v-model="currentEditNewsletter.category"
            class="focus:border-brand-info-500 focus:ring-brand-info-500 w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-1 focus:outline-none">
            <option value="活動公告">活動公告</option>
            <option value="認養資訊">認養資訊</option>
            <option value="飼養知識">飼養知識</option>
            <option value="遊戲挑戰">遊戲挑戰</option>
            <option value="其它類別">其它類別</option>
          </select>
        </div>

        <div class="flex-1">
          <label class="mb-2 block text-sm font-medium text-gray-700">狀態</label>
          <select
            v-model="currentEditNewsletter.status"
            class="focus:border-brand-info-500 focus:ring-brand-info-500 w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-1 focus:outline-none">
            <option value="草稿">草稿</option>
            <option value="預約發送">預約發送</option>
            <option value="已發送">已發送</option>
            <option value="已下架">已下架</option>
          </select>
        </div>
      </div>

      <div>
        <label class="mb-2 block text-sm font-medium text-gray-700">內部備註 (非必填)</label>
        <input
          type="text"
          v-model="currentEditNewsletter.note"
          class="focus:border-brand-info-500 focus:ring-brand-info-500 w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-1 focus:outline-none" />
      </div>
    </div>

    <div class="flex items-center justify-between border-t border-gray-200 px-6 py-4">
      <BaseButton variant="danger" @click="showEditModal = false">取消修改並返回</BaseButton>
      <BaseButton variant="info" @click="submitEdit" :loading="isEditing">
        <span v-if="isEditing">處理中...</span>
        <span v-else>確認修改</span>
      </BaseButton>
    </div>
  </Modal>
</template>
