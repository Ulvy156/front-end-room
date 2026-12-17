<script lang="ts" setup>
import { ElMessageBox } from 'element-plus'
import type { UseMutationReturnType } from '@tanstack/vue-query'
import BaseButton from '~/components/ui/BaseButton.vue'
import { Role } from '~/types/role'
import type { LandlordRequestResult, UserProfile } from '../types/profile'

const props = defineProps<{
  profile: UserProfile
  requestMutation: UseMutationReturnType<LandlordRequestResult, unknown, void, unknown>
  cancelMutation: UseMutationReturnType<LandlordRequestResult | unknown, unknown, void, unknown>
}>()

const { t } = useI18n()
const { extract } = useErrorMsg()
const { success, error: notifyError } = useNotify()

const isUser = computed(() => props.profile.role === Role.USER)
const isPending = computed(() => !!props.profile.landlordRequestedAt)

async function submitRequest() {
  try {
    await ElMessageBox.confirm(
      t('profile.becomeLandlord.confirmWarning'),
      t('profile.becomeLandlord.confirmTitle'),
      {
        type: 'warning',
        confirmButtonText: t('profile.becomeLandlord.confirmSubmit'),
        cancelButtonText: t('profile.becomeLandlord.cancelBtn'),
      },
    )
  }
  catch {
    return
  }

  try {
    await props.requestMutation.mutateAsync()
    success(t('profile.becomeLandlord.requestSuccess'))
  }
  catch (err) {
    notifyError(extract(err))
  }
}

async function cancelRequest() {
  try {
    await props.cancelMutation.mutateAsync()
    success(t('profile.becomeLandlord.cancelSuccess'))
  }
  catch (err) {
    notifyError(extract(err))
  }
}
</script>

<template>
  <div v-if="isUser">
    <!-- Pending banner -->
    <div
      v-if="isPending"
      class="flex items-start justify-between gap-4 rounded-lg border border-amber-200 bg-amber-50 p-4"
    >
      <div>
        <h3 class="text-sm font-semibold text-amber-900">
          {{ t('profile.becomeLandlord.pendingTitle') }}
        </h3>
        <p class="mt-0.5 text-sm text-amber-800">
          {{ t('profile.becomeLandlord.pendingBanner') }}
        </p>
      </div>
      <BaseButton
        size="small"
        class="shrink-0"
        :loading="cancelMutation.isPending.value"
        @click="cancelRequest"
      >
        {{ t('profile.becomeLandlord.cancelRequestBtn') }}
      </BaseButton>
    </div>

    <!-- Entry point -->
    <div v-else class="flex items-center justify-between gap-4">
      <div>
        <h3 class="text-sm font-semibold text-gray-900">
          {{ t('profile.becomeLandlord.title') }}
        </h3>
        <p class="mt-0.5 text-xs text-gray-400">
          {{ t('profile.becomeLandlord.subtitle') }}
        </p>
        <p class="mt-2 text-xs text-amber-700">
          {{ t('profile.becomeLandlord.irreversibleHint') }}
        </p>
      </div>
      <BaseButton
        size="small"
        class="shrink-0"
        :loading="requestMutation.isPending.value"
        @click="submitRequest"
      >
        {{ t('profile.becomeLandlord.button') }}
      </BaseButton>
    </div>
  </div>
</template>
