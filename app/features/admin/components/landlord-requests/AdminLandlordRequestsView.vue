<script setup lang="ts">
import { ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'
import BaseButton from '~/components/ui/BaseButton.vue'
import BaseIcon from '~/components/ui/BaseIcon.client.vue'
import BaseInput from '~/components/ui/BaseInput.vue'
import BaseImage from '~/components/ui/BaseImage.vue'
import AdminRoleBadge from '~/features/admin/components/shared/AdminRoleBadge.vue'
import { useAdminLandlordRequests } from '~/features/admin/composables/useAdminLandlordRequests'
import { initials } from '~/utils/initials'
import type { LandlordRequestItem } from '~/features/admin/types/user'

const { t } = useI18n()
const { extract } = useErrorMsg()
const { success, error: notifyError } = useNotify()

const filters = ref({ search: '', page: 1, limit: 20 })
const searchInput = ref('')
let searchTimer: ReturnType<typeof setTimeout>

function onSearchInput(val: string) {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    filters.value = { ...filters.value, search: val, page: 1 }
  }, 300)
}

function onPageChange(page: number) {
  filters.value = { ...filters.value, page }
}

const { data, isPending, approveLandlord, rejectLandlord } = useAdminLandlordRequests(filters)

const actingId = ref<string | null>(null)

async function handleApprove(row: LandlordRequestItem) {
  try {
    await ElMessageBox.confirm(
      t('admin.landlordRequests.approveConfirm', { name: row.name }),
      t('admin.landlordRequests.approveTitle'),
      {
        type: 'warning',
        confirmButtonText: t('admin.landlordRequests.approveConfirmBtn'),
        cancelButtonText: t('admin.users.form.cancel'),
      },
    )
  }
  catch { return }

  actingId.value = row.id
  try {
    await approveLandlord.mutateAsync(row.id)
    success(t('admin.landlordRequests.approveSuccess'))
  }
  catch (err) {
    const status = (err as { response?: { status?: number } })?.response?.status
    if (status === 404 || status === 409 || status === 400) {
      notifyError(t('admin.landlordRequests.actionConflict'))
    }
    else {
      notifyError(extract(err))
    }
  }
  finally {
    actingId.value = null
  }
}

async function handleReject(row: LandlordRequestItem) {
  try {
    await ElMessageBox.confirm(
      t('admin.landlordRequests.rejectConfirm', { name: row.name }),
      t('admin.landlordRequests.rejectTitle'),
      {
        type: 'warning',
        confirmButtonText: t('admin.landlordRequests.rejectConfirmBtn'),
        cancelButtonText: t('admin.users.form.cancel'),
      },
    )
  }
  catch { return }

  actingId.value = row.id
  try {
    await rejectLandlord.mutateAsync(row.id)
    success(t('admin.landlordRequests.rejectSuccess'))
  }
  catch (err) {
    const status = (err as { response?: { status?: number } })?.response?.status
    if (status === 404 || status === 409 || status === 400) {
      notifyError(t('admin.landlordRequests.actionConflict'))
    }
    else {
      notifyError(extract(err))
    }
  }
  finally {
    actingId.value = null
  }
}
</script>

<template>
  <div>
    <div class="mb-6 flex items-center justify-between">
      <p class="text-sm text-gray-400">
        {{ $t('admin.landlordRequests.totalCount', { n: data?.meta.total ?? 0 }) }}
      </p>
    </div>

    <div class="mb-4 flex gap-3">
      <BaseInput
        v-model="searchInput"
        :placeholder="$t('admin.landlordRequests.searchPlaceholder')"
        clearable
        icon="search"
        class="max-w-72"
        @input="onSearchInput"
        @clear="onSearchInput('')"
      />
    </div>

    <div class="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <el-table v-loading="isPending" :data="data?.items ?? []" row-key="id">
        <el-table-column :label="$t('admin.landlordRequests.columns.name')" min-width="220">
          <template #default="{ row }">
            <div class="flex items-center gap-3 py-1">
              <div class="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-100 text-xs font-bold text-gray-500">
                <BaseImage v-if="row.imgUrl" :src="row.imgUrl" fit="cover" class="h-full w-full" :alt="row.name" />
                <span v-else>{{ initials(row.name) }}</span>
              </div>
              <div class="min-w-0">
                <p class="truncate text-sm font-medium text-gray-900">
                  {{ row.name }}
                </p>
                <p class="truncate text-xs text-gray-400">
                  {{ row.email }}
                </p>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column :label="$t('admin.landlordRequests.columns.role')" width="110">
          <template #default="{ row }">
            <AdminRoleBadge :role="row.role" />
          </template>
        </el-table-column>

        <el-table-column :label="$t('admin.landlordRequests.columns.requestedAt')" width="160">
          <template #default="{ row }">
            <span class="text-xs text-gray-500">{{ dayjs(row.landlordRequestedAt).format('MMM D, YYYY') }}</span>
          </template>
        </el-table-column>

        <el-table-column :label="$t('admin.landlordRequests.columns.actions')" width="220" align="right">
          <template #default="{ row }">
            <div class="flex items-center justify-end gap-1">
              <BaseButton
                text
                size="small"
                class="text-emerald-600!"
                :loading="actingId === row.id"
                @click="handleApprove(row)"
              >
                <BaseIcon name="check" :size="15" class="mr-1" />
                {{ $t('admin.landlordRequests.approveAction') }}
              </BaseButton>
              <BaseButton
                text
                size="small"
                class="text-red-500!"
                :loading="actingId === row.id"
                @click="handleReject(row)"
              >
                <BaseIcon name="x" :size="15" class="mr-1" />
                {{ $t('admin.landlordRequests.rejectAction') }}
              </BaseButton>
            </div>
          </template>
        </el-table-column>

        <template #empty>
          <p class="py-8 text-sm text-gray-400">
            {{ $t('admin.landlordRequests.empty') }}
          </p>
        </template>
      </el-table>

      <div
        v-if="data && data.meta.totalPages > 1"
        class="flex items-center justify-between border-t border-gray-100 px-4 py-3"
      >
        <p class="text-xs text-gray-400">
          {{ $t('admin.landlordRequests.showing', {
            from: (data.meta.page - 1) * data.meta.limit + 1,
            to: Math.min(data.meta.page * data.meta.limit, data.meta.total),
            total: data.meta.total,
          }) }}
        </p>
        <el-pagination
          :current-page="data.meta.page"
          :page-size="data.meta.limit"
          :total="data.meta.total"
          layout="prev, pager, next"
          @current-change="onPageChange"
        />
      </div>
    </div>
  </div>
</template>
