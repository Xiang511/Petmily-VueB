<script setup>
import { RouterView, useRoute } from 'vue-router'

import AdminLayout from '@/components/layout/AdminLayout.vue'
import SidebarProvider from '@/components/layout/SidebarProvider.vue'
import ThemeProvider from '@/components/layout/ThemeProvider.vue'

const route = useRoute()
</script>

<template>
  <ThemeProvider>
    <SidebarProvider>
      <AdminLayout>
        <RouterView :key="route.fullPath" />
      </AdminLayout>
    </SidebarProvider>
  </ThemeProvider>
</template>

<style scoped></style>
