<script setup>
import Modal from '@/components/base/ui/Modal.vue'
import { useConfirm } from '@/composables/useConfirm'

const { state, accept, cancel } = useConfirm()
</script>

<template>
  <Modal v-if="state.visible" :fullScreenBackdrop="false" @close="cancel">
    <template #body>
      <div class="fixed inset-0 bg-gray-900/40 backdrop-blur-sm" @click="cancel"></div>
      <div
        role="dialog"
        aria-modal="true"
        class="relative z-10 w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-xl dark:bg-gray-900">
        <div
          class="flex items-center justify-between border-b border-gray-100 px-6 py-4 dark:border-gray-800">
          <h3 class="text-xl text-gray-800 dark:text-white">{{ state.title }}</h3>
          <button
            type="button"
            class="text-gray-400 transition-colors hover:text-gray-600"
            aria-label="關閉"
            @click="cancel">
            <span class="text-2xl">&times;</span>
          </button>
        </div>

        <p class="text-theme-sm px-6 py-6 text-gray-600 dark:text-gray-400">{{ state.message }}</p>

        <div class="flex justify-end gap-3 border-t border-gray-100 px-6 py-4 dark:border-gray-800">
          <button
            type="button"
            class="text-theme-sm rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/5"
            @click="cancel">
            {{ state.cancelText }}
          </button>
          <button
            type="button"
            class="text-theme-sm rounded-lg px-4 py-2 text-white"
            :class="state.danger ? 'bg-error-500 hover:bg-error-600' : 'bg-brand-500 hover:bg-brand-600'"
            @click="accept">
            {{ state.confirmText }}
          </button>
        </div>
      </div>
    </template>
  </Modal>
</template>
