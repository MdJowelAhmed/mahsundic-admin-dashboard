import { api } from '@/lib/api/client'
import type { Agency, Booking, Client, Transaction } from '@/types'

export type DashboardOverview = {
  stats: {
    totalUsers: number
    totalAgencies: number
    totalCars: number
    totalBookings: number
    upcomingBookings: number
    runningBookings: number
    cancelledBookings: number
    totalRevenue: number
    monthRevenue: number
    revenueCurrency?: string
    revenueGrowth: number
    succeededPayments: number
  }
  revenueByMonth: Array<{ key: string; label: string; revenue: number }>
  recentBookings: Array<Record<string, unknown>>
  recentPayments: Array<Record<string, unknown>>
}

export type ListResult<T> = {
  items: T[]
  page: number
  limit: number
  total: number
  totalPages: number
}

function unwrapList<T>(
  res: {
    data?: T[]
    pagination?: {
      page?: number
      limit?: number
      total?: number
      totalPage?: number
      totalPages?: number
    }
  },
  fallbackLimit = 20
): ListResult<T> {
  const items = Array.isArray(res.data) ? res.data : []
  const page = res.pagination?.page || 1
  const limit = res.pagination?.limit || fallbackLimit
  const total = res.pagination?.total ?? items.length
  const totalPages =
    res.pagination?.totalPage ||
    res.pagination?.totalPages ||
    Math.ceil(total / limit) ||
    1
  return { items, page, limit, total, totalPages }
}

export const adminService = {
  dashboard(params?: { from?: string; to?: string }) {
    const qs = new URLSearchParams()
    if (params?.from) qs.set('from', params.from)
    if (params?.to) qs.set('to', params.to)
    const q = qs.toString()
    return api.get<DashboardOverview>(
      q ? `/admin/dashboard?${q}` : '/admin/dashboard'
    )
  },

  async bookings(params?: {
    page?: number
    limit?: number
    search?: string
    status?: string
  }) {
    const qs = new URLSearchParams()
    if (params?.page) qs.set('page', String(params.page))
    if (params?.limit) qs.set('limit', String(params.limit))
    if (params?.search) qs.set('search', params.search)
    if (params?.status && params.status !== 'all') qs.set('status', params.status)
    const res = await api.get<Booking[]>(`/admin/bookings?${qs.toString()}`)
    return unwrapList(res)
  },

  async payments(params?: {
    page?: number
    limit?: number
    search?: string
    status?: string
  }) {
    const qs = new URLSearchParams()
    if (params?.page) qs.set('page', String(params.page))
    if (params?.limit) qs.set('limit', String(params.limit))
    if (params?.search) qs.set('search', params.search)
    if (params?.status && params.status !== 'all') qs.set('status', params.status)
    const res = await api.get<Transaction[]>(`/admin/payments?${qs.toString()}`)
    return unwrapList(res)
  },

  async payment(id: string) {
    const res = await api.get<Transaction>(`/admin/payments/${encodeURIComponent(id)}`)
    return res.data || null
  },

  async clients(params?: {
    page?: number
    limit?: number
    search?: string
    status?: string
  }) {
    const qs = new URLSearchParams()
    if (params?.page) qs.set('page', String(params.page))
    if (params?.limit) qs.set('limit', String(params.limit))
    if (params?.search) qs.set('search', params.search)
    if (params?.status && params.status !== 'all') qs.set('status', params.status)
    const res = await api.get<Client[]>(`/admin/clients?${qs.toString()}`)
    return unwrapList(res)
  },

  async agencies(params?: {
    page?: number
    limit?: number
    search?: string
    status?: string
  }) {
    const qs = new URLSearchParams()
    if (params?.page) qs.set('page', String(params.page))
    if (params?.limit) qs.set('limit', String(params.limit))
    if (params?.search) qs.set('search', params.search)
    if (params?.status && params.status !== 'all') qs.set('status', params.status)
    const res = await api.get<Agency[]>(`/admin/agencies?${qs.toString()}`)
    return unwrapList(res)
  },

  calendar(params?: { from?: string; to?: string }) {
    const qs = new URLSearchParams()
    if (params?.from) qs.set('from', params.from)
    if (params?.to) qs.set('to', params.to)
    return api.get<
      Array<{
        id: string
        title: string
        clientName: string
        start: string
        end: string
        status: string
      }>
    >(`/admin/calendar?${qs.toString()}`)
  },

  async partners() {
    const res = await api.get<TrustedPartner[]>('/admin/partners')
    return Array.isArray(res.data) ? res.data : []
  },

  async createPartner(payload: {
    name: string
    companyCode?: string
    websiteUrl?: string
    isActive?: boolean
    sortOrder?: number
    logoFile: File
  }) {
    const form = new FormData()
    form.append('name', payload.name)
    if (payload.companyCode) form.append('companyCode', payload.companyCode)
    if (payload.websiteUrl) form.append('websiteUrl', payload.websiteUrl)
    form.append('isActive', String(payload.isActive !== false))
    form.append('sortOrder', String(payload.sortOrder ?? 0))
    form.append('image', payload.logoFile)
    const res = await api.postForm<TrustedPartner>('/admin/partners', form)
    return res.data || null
  },

  async updatePartner(
    id: string,
    payload: {
      name?: string
      companyCode?: string
      websiteUrl?: string
      isActive?: boolean
      sortOrder?: number
      logoFile?: File | null
    }
  ) {
    const form = new FormData()
    if (payload.name !== undefined) form.append('name', payload.name)
    if (payload.companyCode !== undefined) {
      form.append('companyCode', payload.companyCode)
    }
    if (payload.websiteUrl !== undefined) {
      form.append('websiteUrl', payload.websiteUrl)
    }
    if (payload.isActive !== undefined) {
      form.append('isActive', String(payload.isActive))
    }
    if (payload.sortOrder !== undefined) {
      form.append('sortOrder', String(payload.sortOrder))
    }
    if (payload.logoFile) {
      form.append('image', payload.logoFile)
    }
    const res = await api.patchForm<TrustedPartner>(`/admin/partners/${id}`, form)
    return res.data || null
  },

  async deletePartner(id: string) {
    return api.delete(`/admin/partners/${id}`)
  },

  setUserVerified(id: string, verified: boolean) {
    return api.patch(`/admin/users/${id}/verified`, { verified })
  },
}

export type TrustedPartner = {
  id: string
  name: string
  companyCode?: string
  logoUrl?: string
  logo?: string
  websiteUrl?: string
  isActive?: boolean
  status?: string
  sortOrder?: number
  createdAt?: string
  updatedAt?: string
}
