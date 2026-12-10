<script setup>
import BaseButton from '@/components/base/ui/BaseButton.vue'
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
      <BaseButton :variant="state.danger ? 'danger' : 'primary'" @click="accept">
        {{ state.confirmText }}
      </BaseButton>
      <BaseButton variant="outline" @click="cancel">{{ state.cancelText }}</BaseButton>
    </template>
  </Modal>
</template>
