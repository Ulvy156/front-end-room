<script setup lang="ts">
import AdminLandlordRequestsView from '~/features/admin/components/landlord-requests/AdminLandlordRequestsView.vue'

definePageMeta({ layout: 'admin', middleware: 'admin' })
</script>

<template>
  <AdminLandlordRequestsView />
</template>
