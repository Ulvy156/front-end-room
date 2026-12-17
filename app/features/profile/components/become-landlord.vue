<script lang="ts" setup>
import { ElMessageBox } from 'element-plus'
import type { UseMutationReturnType } from '@tanstack/vue-query'
import BaseButton from '~/components/ui/BaseButton.vue'
import BaseIcon from '~/components/ui/BaseIcon.client.vue'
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

const steps = computed(() => [
  t('profile.becomeLandlord.step1'),
  t('profile.becomeLandlord.step2'),
  t('profile.becomeLandlord.step3'),
])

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
  <div v-if="isUser" class="space-y-6">
    <div>
      <h3 class="text-base font-semibold text-gray-900">
        {{ t('profile.becomeLandlord.title') }}
      </h3>
      <p class="mt-1 text-sm text-gray-500">
        {{ t('profile.becomeLandlord.description') }}
      </p>
    </div>

    <ul class="space-y-3">
      <li
        v-for="(step, index) in steps"
        :key="index"
        class="flex gap-3 text-sm text-gray-600"
      >
        <span
          class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-semibold text-emerald-700"
        >
          {{ index + 1 }}
        </span>
        <span class="pt-0.5">{{ step }}</span>
      </li>
    </ul>

    <div class="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5">
      <BaseIcon name="alert-triangle" :size="16" class="mt-0.5 shrink-0 text-amber-600" />
      <p class="text-xs text-amber-800">
        {{ t('profile.becomeLandlord.irreversibleHint') }}
      </p>
    </div>

    <!-- Pending banner -->
    <div
      v-if="isPending"
      class="flex items-start justify-between gap-4 rounded-lg border border-amber-200 bg-amber-50 p-4"
    >
      <div>
        <h4 class="text-sm font-semibold text-amber-900">
          {{ t('profile.becomeLandlord.pendingTitle') }}
        </h4>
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

    <!-- Request CTA -->
    <div v-else>
      <BaseButton
        :loading="requestMutation.isPending.value"
        @click="submitRequest"
      >
        {{ t('profile.becomeLandlord.button') }}
      </BaseButton>
    </div>
  </div>
</template>
