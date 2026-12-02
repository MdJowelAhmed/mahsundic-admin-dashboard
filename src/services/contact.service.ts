import { api } from '@/lib/api/client'

export type ContactStatus = 'NEW' | 'READ' | 'RESOLVED'

export type ContactMessage = {
  id: string
  userId?: string | null
  name: string
  email: string
  subject: string
  message: string
  status: ContactStatus
  adminNotifiedAt?: string | null
  createdAt?: string
  updatedAt?: string
}

type ListParams = {
  page?: number
  limit?: number
  status?: ContactStatus | 'all'
  search?: string
}

export const contactService = {
  async list(params: ListParams = {}) {
    const qs = new URLSearchParams()
    if (params.page) qs.set('page', String(params.page))
    if (params.limit) qs.set('limit', String(params.limit))
    if (params.status && params.status !== 'all') qs.set('status', params.status)
    if (params.search?.trim()) qs.set('search', params.search.trim())
    const res = await api.get<ContactMessage[]>(`/contact?${qs.toString()}`)
    return {
      data: res.data ?? [],
      pagination: res.pagination,
    }
  },

  async get(id: string) {
    const res = await api.get<ContactMessage>(`/contact/${encodeURIComponent(id)}`)
    return res.data
  },

  async updateStatus(id: string, status: ContactStatus) {
    const res = await api.patch<ContactMessage>(
      `/contact/${encodeURIComponent(id)}`,
      { status }
    )
    return res.data
  },

  async remove(id: string) {
    return api.delete(`/contact/${encodeURIComponent(id)}`)
  },
}
