<script lang="ts" setup>
import dayjs from 'dayjs'
import ProfileAvatar from '~/features/profile/components/profile-avatar.vue'
import ProfileInfo from '~/features/profile/components/profile-info.vue'
import ChangePassword from '~/features/profile/components/change-password.vue'
import ContactVisibility from '~/features/profile/components/contact-visibility.vue'
import PhoneManagement from '~/features/profile/components/phone-management.vue'
import DeleteAccount from '~/features/profile/components/delete-account.vue'
import BecomeLandlord from '~/features/profile/components/become-landlord.vue'
import BaseSkeleton from '~/components/ui/BaseSkeleton.vue'
import BaseEmpty from '~/components/ui/BaseEmpty.vue'
import BaseIcon from '~/components/ui/BaseIcon.client.vue'
import AdminRoleBadge from '~/features/admin/components/shared/AdminRoleBadge.vue'
import { useProfile } from '~/features/profile/composables/useProfile'
import { Role } from '~/types/role'

definePageMeta({
  layout: 'default',
  middleware: ['auth', () => {
    const { role } = useRole()
    if (role.value === Role.ADMIN) return navigateTo('/admin/settings', { replace: true })
    if (role.value === Role.LANDLORD) return navigateTo('/landlord/settings', { replace: true })
  }],
})

const { t } = useI18n()
const { extract } = useErrorMsg()
const {
  profile,
  isPending,
  isError,
  error,
  updateName,
  uploadAvatar,
  deleteAvatar,
  changePassword,
  updateContactVisibility,
  addPhone,
  deletePhone,
  requestDeletion,
  cancelDeletion,
  requestLandlord,
  cancelLandlordRequest,
} = useProfile()

useSeoMeta({
  title: `${t('profile.title')} | RokPteah`,
  robots: 'noindex',
})

type SectionId = 'account' | 'landlord' | 'privacy' | 'security' | 'danger'

const activeSection = ref<SectionId>('account')

const sections = computed(() => {
  const items: { id: SectionId; labelKey: string; icon: string }[] = [
    { id: 'account', labelKey: 'profile.nav.account', icon: 'user' },
    { id: 'privacy', labelKey: 'profile.nav.privacy', icon: 'eye' },
    { id: 'security', labelKey: 'profile.nav.security', icon: 'lock' },
    { id: 'danger', labelKey: 'profile.nav.danger', icon: 'alert-triangle' },
  ]
  // Tenants only — landlords are redirected to /landlord/settings by middleware.
  if (profile.value?.role === Role.USER) {
    items.splice(1, 0, {
      id: 'landlord',
      labelKey: 'profile.nav.landlord',
      icon: 'building-2',
    })
  }
  return items
})

const joinedLabel = computed(() =>
  profile.value?.createdAt ? dayjs(profile.value.createdAt).format('MMMM D, YYYY') : '',
)
</script>

<template>
  <div class="pb-16">
    <!-- Loading -->
    <div v-if="isPending" class="mx-auto max-w-5xl space-y-4 px-4 py-8 sm:px-6">
      <BaseSkeleton :rows="1" leading="square" leading-size="112px" :lines="3" />
      <BaseSkeleton :rows="3" :lines="2" />
    </div>

    <!-- Error -->
    <div v-else-if="isError || !profile" class="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <BaseEmpty :description="extract(error)" />
    </div>

    <!-- Content -->
    <template v-else>
      <header class="px-4 pb-8 pt-8 sm:px-6 sm:pt-10">
        <div class="mx-auto max-w-5xl">
          <p class="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-emerald-700/80">
            RokPteah
          </p>
          <h1 class="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            {{ $t('profile.title') }}
          </h1>
          <p class="mt-1.5 max-w-xl text-sm text-gray-500">
            {{ $t('profile.subtitle') }}
          </p>

          <div class="mt-8">
            <ProfileAvatar
              variant="hero"
              :img-url="profile.imgUrl"
              :name="profile.name"
              :upload-mutation="uploadAvatar"
              :delete-mutation="deleteAvatar"
            >
              <div class="min-w-0">
                <h2 class="truncate text-xl font-semibold text-gray-900 sm:text-2xl">
                  {{ profile.name }}
                </h2>
                <p class="mt-1 truncate text-sm text-gray-500">{{ profile.email }}</p>
                <div class="mt-2.5 flex flex-wrap items-center gap-2">
                  <AdminRoleBadge :role="profile.role" />
                  <span class="text-xs text-gray-400">
                    {{ $t('profile.info.joined') }} {{ joinedLabel }}
                  </span>
                </div>
              </div>
            </ProfileAvatar>
          </div>
        </div>
      </header>

      <div class="mx-auto grid max-w-5xl gap-6 px-4 sm:px-6 md:grid-cols-[220px_1fr]">
        <nav
          class="md:sticky md:top-14 md:self-start"
          :aria-label="$t('profile.nav.label')"
        >
          <ul class="flex gap-1 overflow-x-auto pb-1 md:flex-col md:gap-0.5 md:overflow-visible md:pb-0">
            <li v-for="section in sections" :key="section.id">
              <button
                type="button"
                class="flex w-full items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2.5 text-left text-sm transition-colors duration-150"
                :class="activeSection === section.id
                  ? 'bg-emerald-50 font-semibold text-emerald-800'
                  : 'font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900'"
                @click="activeSection = section.id"
              >
                <BaseIcon
                  :name="section.icon"
                  :size="16"
                  :class="activeSection === section.id ? 'text-emerald-600' : 'text-gray-400'"
                />
                {{ $t(section.labelKey) }}
              </button>
            </li>
          </ul>
        </nav>

        <div class="min-w-0">
          <Transition
            mode="out-in"
            enter-active-class="transition duration-200 ease-out"
            enter-from-class="translate-y-1 opacity-0"
            enter-to-class="translate-y-0 opacity-100"
            leave-active-class="transition duration-150 ease-in"
            leave-from-class="opacity-100"
            leave-to-class="opacity-0"
          >
            <div
              v-if="activeSection === 'account'"
              key="account"
              class="rounded-2xl border border-gray-200/80 bg-white p-5 sm:p-6"
            >
              <h3 class="text-base font-semibold text-gray-900">{{ $t('profile.info.title') }}</h3>
              <p class="mt-1 text-sm text-gray-500">{{ $t('profile.info.description') }}</p>
              <div class="mt-6">
                <ProfileInfo :profile="profile" :update-mutation="updateName" />
              </div>
              <div v-can="'landlord'" class="mt-8 border-t border-gray-100 pt-6">
                <h3 class="mb-4 text-sm font-semibold text-gray-900">{{ $t('profile.phones.title') }}</h3>
                <PhoneManagement
                  :profile="profile"
                  :add-mutation="addPhone"
                  :delete-mutation="deletePhone"
                />
              </div>
            </div>

            <div
              v-else-if="activeSection === 'landlord'"
              key="landlord"
              class="rounded-2xl border border-gray-200/80 bg-white p-5 sm:p-6"
            >
              <BecomeLandlord
                :profile="profile"
                :request-mutation="requestLandlord"
                :cancel-mutation="cancelLandlordRequest"
              />
            </div>

            <div
              v-else-if="activeSection === 'privacy'"
              key="privacy"
              class="rounded-2xl border border-gray-200/80 bg-white p-5 sm:p-6"
            >
              <h3 class="text-base font-semibold text-gray-900">{{ $t('profile.visibility.title') }}</h3>
              <div class="mt-6">
                <ContactVisibility :profile="profile" :mutation="updateContactVisibility" />
              </div>
            </div>

            <div
              v-else-if="activeSection === 'security'"
              key="security"
              class="rounded-2xl border border-gray-200/80 bg-white p-5 sm:p-6"
            >
              <ChangePassword :mutation="changePassword" />
            </div>

            <div
              v-else
              key="danger"
              class="rounded-2xl border border-red-200 bg-white p-5 sm:p-6"
            >
              <DeleteAccount
                :profile="profile"
                :request-mutation="requestDeletion"
                :cancel-mutation="cancelDeletion"
              />
            </div>
          </Transition>
        </div>
      </div>
    </template>
  </div>
</template>
