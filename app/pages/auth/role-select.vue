<template>
  <section class="min-h-dvh flex items-center justify-center bg-slate-50 px-6 py-14">
    <div class="w-full max-w-105 space-y-8">

      <!-- Logo -->
      <NuxtLink to="/" class="flex w-fit mx-auto">
        <NuxtImg src="/sabayrent-logo.webp" alt="RokPteah" class="h-9" width="36" height="36" />
      </NuxtLink>

      <!-- Header -->
      <div class="text-center space-y-2">
        <h1 class="text-2xl font-bold text-slate-900">{{ t('auth.selectRoleTitle') }}</h1>
        <p class="text-slate-500 text-sm">{{ t('auth.selectRoleDesc') }}</p>
      </div>

      <!-- Password: required on every submit, even for accounts that already
           have one (e.g. an email registrant who skipped role at signup, or
           a returning user redirected here via role_not_selected) — the
           backend re-hashes and overwrites whatever is sent, so a returning
           user must retype their existing password correctly or it changes.
           Copy below is softened for that case since "Set a password" would
           misleadingly imply they have none yet. -->
      <div class="space-y-1.5">
        <label for="password" class="block text-sm font-medium text-slate-700">
          {{ t('auth.passwordPlaceholder') }} <span class="text-red-500">*</span>
        </label>
        <BaseInput id="password" icon="lock-keyhole" show-password type="password" size="large"
          :disabled="isSubmitting" :placeholder="t('auth.setPasswordPlaceholder')" v-model="password" />
        <p v-if="passwordError" class="text-xs text-red-500">{{ passwordError }}</p>
      </div>

      <!-- Continue -->
      <BaseButton block size="large" :loading="isSubmitting"
        :label="isSubmitting ? t('auth.savingRole') : t('auth.continue')" @click="submit" />

    </div>
  </section>
</template>

<script setup lang="ts">
import BaseButton from '~/components/ui/BaseButton.vue'
import BaseInput from '~/components/ui/BaseInput.vue'
import { resolvePostLoginRoute } from '~/utils/roleGuard'

definePageMeta({ layout: 'auth' })

const { t } = useI18n()
const api = useApi()
const notify = useNotify()
const authStore = useAuthStore()
const { extract, extractCode } = useErrorMsg()
const route = useRoute()

// Only a brand-new Telegram/Google sign-up is guaranteed to have no password
// yet — every other path that lands here (email registrant who skipped role
// at signup, or any account redirected via role_not_selected) may already
// have a real one, so the password field's copy is softened for those cases.
const isNewAccount = route.query.is_new_user === 'true'

const password = ref('')
const passwordError = ref('')
const isSubmitting = ref(false)
watch(password, () => { passwordError.value = '' })

const submit = async () => {
  // Role is always USER here — landlord upgrades go through admin approval.
  // Password is required by the backend on every select-role call, even for
  // email/password registrants who already have one — it gets resent as-is
  // and silently overwrites their existing password with the same value.
  const trimmedPassword = password.value.trim()
  if (!trimmedPassword) {
    passwordError.value = t('auth.passwordRequired')
    return
  }
  if (!isStrongPassword(trimmedPassword)) {
    passwordError.value = t('auth.passwordWeak')
    return
  }

  isSubmitting.value = true
  try {
    await api.patch('/auth/select-role', { role: 'USER' as const, password: password.value })
    // select-role changes the role baked into the JWT, so a fresh access
    // token (fresh cookie) is needed to reflect it going forward.
    await api.post('/auth/refresh-token')
    await authStore.fetchProfile()
    await navigateTo(resolvePostLoginRoute(authStore.user?.role), { replace: true })
  } catch (err) {
    const code = extractCode(err)
    // Guards against double-submits and stale client state (e.g. back-button
    // navigation after onboarding already completed): the account already
    // has both role and password set, so route in rather than error.
    if (code === 'role_already_set' || code === 'select_role_already_completed') {
      notify.info(t('auth.roleAlreadySelected'))
      await api.post('/auth/refresh-token')
      await authStore.fetchProfile()
      await navigateTo(resolvePostLoginRoute(authStore.user?.role), { replace: true })
    } else {
      notify.error(extract(err))
    }
  } finally {
    isSubmitting.value = false
  }
}
</script>
