import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import type { LandlordRequestListResponse } from '../types/user'

export interface LandlordRequestFilters {
  search: string
  page: number
  limit: number
}

const QUERY_KEY = 'admin-landlord-requests'

export function useAdminLandlordRequests(filters: Ref<LandlordRequestFilters>) {
  const { $axios } = useNuxtApp()
  const queryClient = useQueryClient()

  const queryKey = computed(() => [QUERY_KEY, filters.value.search, filters.value.page])

  const { data, isPending, isError } = useQuery({
    queryKey,
    queryFn: async () => {
      const params: Record<string, string | number> = {
        page: filters.value.page,
        limit: filters.value.limit,
      }
      if (filters.value.search) params.search = filters.value.search
      const { data } = await $axios.get<LandlordRequestListResponse>('/user/landlord-requests', { params })
      return data
    },
  })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })

  const approveLandlord = useMutation({
    mutationFn: (id: string) => $axios.patch(`/user/approve-landlord/${id}`),
    onSuccess: invalidate,
    onError: invalidate,
  })

  const rejectLandlord = useMutation({
    mutationFn: (id: string) => $axios.patch(`/user/reject-landlord/${id}`),
    onSuccess: invalidate,
    onError: invalidate,
  })

  return { data, isPending, isError, approveLandlord, rejectLandlord }
}
