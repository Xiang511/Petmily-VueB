<script setup>
import { CircleCheck, CircleX, Info, TriangleAlert, X } from 'lucide-vue-next'

import { useNotify } from '@/composables/useNotify'

const { toasts, remove } = useNotify()

// 使用 tailadmin 標準語意色：淡色底加同色系細框，只有圖示與倒數線使用飽和色
const variants = {
  success: { icon: CircleCheck, color: 'text-success-600 dark:text-success-500' },
  error: { icon: CircleX, color: 'text-error-600 dark:text-error-500' },
  warning: { icon: TriangleAlert, color: 'text-warning-600 dark:text-warning-500' },
  info: { icon: Info, color: 'text-gray-500 dark:text-gray-400' },
}
</script>

<template>
  <!-- 仿 shadcn / sonner：白底細框、小圖示、單行文字，狀態只靠圖示顏色表達 -->
  <div
    class="pointer-events-none fixed right-4 bottom-4 z-[100001] flex w-[22rem] max-w-[calc(100vw-2rem)] flex-col gap-2"
    aria-live="polite">
    <TransitionGroup name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        role="status"
        class="toast group pointer-events-auto relative flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white p-4 text-gray-900 shadow-lg dark:border-gray-800 dark:bg-gray-900 dark:text-white">
        <component
          :is="variants[toast.type].icon"
          class="h-5 w-5 shrink-0"
          :class="variants[toast.type].color"
          aria-hidden="true" />
        <p class="min-w-0 flex-1 text-[13px] leading-snug font-medium">{{ toast.message }}</p>
        <!-- 滑鼠移入或鍵盤聚焦時才出現的關閉鈕，位於卡片左上角 -->
        <button
          type="button"
          class="focus-visible:ring-brand-500 absolute -top-2 -left-2 flex h-5 w-5 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 opacity-0 transition-opacity group-hover:opacity-100 hover:text-gray-900 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400 dark:hover:text-white"
          aria-label="關閉提示"
          @click="remove(toast.id)">
          <X class="h-3 w-3" aria-hidden="true" />
        </button>
        <!-- 不可見的計時器：用動畫長度計時，結束即移除；滑鼠移入時暫停 -->
        <span
          v-if="toast.duration > 0"
          class="toast-timer pointer-events-none absolute h-px w-px opacity-0"
          :style="{ animationDuration: toast.duration + 'ms' }"
          @animationend="remove(toast.id)"></span>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-timer {
  animation-name: toast-timer;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}
.toast:hover .toast-timer {
  animation-play-state: paused;
}
@keyframes toast-timer {
  from {
    transform: scaleX(1);
  }
  to {
    transform: scaleX(0);
  }
}

.toast-enter-active {
  transition: all 0.28s ease-out;
}
.toast-leave-active {
  transition: all 0.2s ease-in;
}
.toast-enter-from {
  opacity: 0;
  transform: translateY(12px);
}
.toast-leave-to {
  opacity: 0;
  transform: translateX(32px);
}

@media (prefers-reduced-motion: reduce) {
  .toast-enter-active,
  .toast-leave-active {
    transition: opacity 0.15s linear;
  }
  .toast-enter-from,
  .toast-leave-to {
    transform: none;
  }
}
</style>
