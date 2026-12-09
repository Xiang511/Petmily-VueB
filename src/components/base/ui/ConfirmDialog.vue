<script setup>
import Modal from '@/components/base/ui/Modal.vue'
import { useConfirm } from '@/composables/useConfirm'

const { state, accept, cancel } = useConfirm()
</script>

<template>
  <Modal v-if="state.visible" size="sm" top :title="state.title" @close="cancel">
    <p class="text-theme-sm px-6 py-6 whitespace-pre-line text-gray-600 dark:text-gray-400">
      {{ state.message }}
    </p>

    <template #footer>
      <button
        type="button"
        class="text-theme-sm rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/5"
        @click="cancel">
        {{ state.cancelText }}
      </button>
      <button
        type="button"
        class="text-theme-sm rounded-lg px-4 py-2 text-white"
        :class="
          state.danger ? 'bg-error-500 hover:bg-error-600' : 'bg-brand-500 hover:bg-brand-600'
        "
        @click="accept">
        {{ state.confirmText }}
      </button>
    </template>
  </Modal>
</template>
