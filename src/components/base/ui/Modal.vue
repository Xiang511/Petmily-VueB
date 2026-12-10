<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

// 全專案共用的 Modal 外殼：遮罩、卡片、點擊外部與 ESC 關閉、鎖定背景捲動
// 內容（標題、表單）由各頁以預設 slot 提供，按鈕列一律放進 footer slot
// footer 規範：靠右對齊，主要動作在左、取消（outline）在右
const props = defineProps({
  // 卡片寬度：sm 28rem、md 36rem、lg 42rem、xl 48rem、2xl 56rem
  size: { type: String, default: 'lg' },
  // 有填 title 時會顯示標準標題列與關閉鈕
  title: { type: String, default: '' },
  // 為 true 時，點擊遮罩與按 ESC 都不會關閉（例如送出中）
  persistent: { type: Boolean, default: false },
  // 疊在其他 Modal 之上時使用（例如確認視窗）
  top: { type: Boolean, default: false },
})
const emit = defineEmits(['close'])

const sizes = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-2xl',
  xl: 'max-w-3xl',
  '2xl': 'max-w-4xl',
}

function requestClose() {
  if (!props.persistent) emit('close')
}

const overlay = ref(null)

// 多個 Modal 疊在一起時，ESC 只關閉最上層（DOM 中最後一個）
function onKeydown(event) {
  if (event.key !== 'Escape') return
  const overlays = document.querySelectorAll('[data-modal-overlay]')
  if (overlays[overlays.length - 1] === overlay.value) requestClose()
}

onMounted(() => {
  document.addEventListener('keydown', onKeydown)
  document.body.style.overflow = 'hidden'
})
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  // 只有最後一個 Modal 關閉時才恢復捲動
  if (document.querySelectorAll('[data-modal-overlay]').length <= 1) {
    document.body.style.overflow = ''
  }
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal" appear>
      <div
        ref="overlay"
        data-modal-overlay
        class="fixed inset-0 flex items-center justify-center overflow-y-auto p-4"
        :class="top ? 'z-[100000]' : 'z-99999'">
        <div
          class="fixed inset-0 bg-gray-900/40 backdrop-blur-sm"
          aria-hidden="true"
          @click="requestClose"></div>

        <div
          role="dialog"
          aria-modal="true"
          class="modal-card relative z-10 max-h-[90vh] w-full overflow-y-auto rounded-2xl bg-white shadow-xl dark:bg-gray-900"
          :class="sizes[size] ?? sizes.lg">
          <div
            v-if="title"
            class="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-4 dark:border-gray-800 dark:bg-gray-900">
            <h3 class="text-xl text-gray-800 dark:text-white">{{ title }}</h3>
            <button
              type="button"
              class="text-gray-400 transition-colors hover:text-gray-600"
              aria-label="關閉"
              @click="requestClose">
              <span class="text-2xl leading-none">&times;</span>
            </button>
          </div>

          <slot></slot>

          <div
            v-if="$slots.footer"
            class="flex items-center justify-end gap-3 border-t border-gray-100 bg-gray-50/50 px-6 py-4 dark:border-gray-800 dark:bg-gray-900/50">
            <slot name="footer"></slot>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-enter-active {
  transition: opacity 0.18s ease-out;
}
.modal-enter-active .modal-card {
  transition: transform 0.18s ease-out;
}
.modal-enter-from {
  opacity: 0;
}
.modal-enter-from .modal-card {
  transform: translateY(8px) scale(0.98);
}

@media (prefers-reduced-motion: reduce) {
  .modal-enter-active .modal-card {
    transition: none;
  }
}
</style>
