<script lang="ts" setup>
import type { UseMutationReturnType } from '@tanstack/vue-query'
import { ElMessageBox } from 'element-plus'
import BaseButton from '~/components/ui/BaseButton.vue'
import BaseIcon from '~/components/ui/BaseIcon.client.vue'
import BaseImage from '~/components/ui/BaseImage.vue'
import { initials as getInitials } from '~/utils/initials'
import { exceedsFileSize } from '~/utils/fileSize'

const props = withDefaults(defineProps<{
  imgUrl: string | null
  name: string
  uploadMutation: UseMutationReturnType<unknown, unknown, File, unknown>
  deleteMutation: UseMutationReturnType<unknown, unknown, void, unknown>
  /** `hero` matches the profile redesign: large rounded square + actions on the side */
  variant?: 'default' | 'hero'
}>(), {
  variant: 'default',
})

const { t } = useI18n()
const { extract } = useErrorMsg()
const { success, error: notifyError } = useNotify()

const fileInput = ref<HTMLInputElement>()

const isUploading = computed(() => props.uploadMutation.isPending.value)
const isDeleting = computed(() => props.deleteMutation.isPending.value)

const userInitials = computed(() => getInitials(props.name))
const isHero = computed(() => props.variant === 'hero')

function triggerUpload() {
  fileInput.value?.click()
}

async function onFileChange(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return

  if (exceedsFileSize(file, 1)) {
    notifyError(t('profile.avatar.tooLarge'))
    return
  }

  if (!file.type.startsWith('image/')) {
    notifyError(t('profile.avatar.invalidType'))
    return
  }

  try {
    await props.uploadMutation.mutateAsync(file)
    success(t('profile.avatar.uploadSuccess'))
  } catch (err) {
    notifyError(extract(err))
  } finally {
    if (fileInput.value) fileInput.value.value = ''
  }
}

async function handleDelete() {
  try {
    await ElMessageBox.confirm(
      t('profile.avatar.deleteConfirm'),
      t('profile.avatar.deleteTitle'),
      { type: 'warning', confirmButtonText: t('profile.avatar.deleteBtn'), cancelButtonText: t('profile.cancel') },
    )
  } catch { return }

  try {
    await props.deleteMutation.mutateAsync()
    success(t('profile.avatar.deleteSuccess'))
  } catch (err) {
    notifyError(extract(err))
  }
}
</script>

<template>
  <div
    :class="isHero
      ? 'flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between'
      : 'flex items-center gap-5'"
  >
    <div class="flex min-w-0 items-center gap-5">
      <div class="group relative shrink-0">
        <div
          class="flex items-center justify-center overflow-hidden font-bold"
          :class="isHero
            ? 'h-24 w-24 rounded-2xl bg-emerald-600 text-2xl text-white shadow-[0_0_0_4px_rgba(5,150,105,0.15)] transition-transform duration-300 group-hover:scale-[1.02] sm:h-28 sm:w-28 sm:text-3xl'
            : 'h-20 w-20 rounded-full bg-gray-100 text-xl text-gray-500 ring-2 ring-gray-200'"
        >
          <BaseImage
            v-if="imgUrl"
            :src="imgUrl"
            :alt="name"
            :rounded="false"
            fit="cover"
            class="h-full w-full"
          />
          <span v-else>{{ userInitials }}</span>
        </div>
        <div
          v-if="isUploading || isDeleting"
          class="absolute inset-0 flex items-center justify-center bg-black/40"
          :class="isHero ? 'rounded-2xl' : 'rounded-full'"
        >
          <BaseIcon name="loader-2" :size="20" class="animate-spin text-white" />
        </div>
        <button
          v-else-if="isHero"
          type="button"
          class="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/45 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
          :aria-label="$t('profile.avatar.upload')"
          @click="triggerUpload"
        >
          <BaseIcon name="camera" :size="22" class="text-white" />
        </button>
      </div>

      <slot />
    </div>

    <div
      class="flex flex-col gap-2"
      :class="isHero ? 'sm:pb-1' : ''"
    >
      <div :class="isHero ? 'flex flex-wrap gap-2' : 'flex flex-col gap-2'">
        <BaseButton size="small" :disabled="isUploading" @click="triggerUpload">
          <BaseIcon name="upload" :size="14" class="mr-1.5" />
          {{ $t('profile.avatar.upload') }}
        </BaseButton>
        <BaseButton
          v-if="imgUrl"
          size="small"
          type="danger"
          plain
          :disabled="isDeleting"
          @click="handleDelete"
        >
          <BaseIcon name="trash-2" :size="14" class="mr-1.5" />
          {{ $t('profile.avatar.remove') }}
        </BaseButton>
      </div>
      <p v-if="!isHero" class="text-xs text-gray-400">{{ $t('profile.avatar.hint') }}</p>
      <p v-else class="text-xs text-gray-400 sm:text-right">{{ $t('profile.avatar.hint') }}</p>
    </div>

    <input ref="fileInput" type="file" accept="image/*" class="hidden" @change="onFileChange" />
  </div>
</template>
