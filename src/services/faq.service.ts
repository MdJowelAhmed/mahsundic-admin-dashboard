import { api } from '@/lib/api/client'
import type { FAQ, FAQPosition } from '@/types'

export type BackendFaq = {
  _id: string
  question: string
  answer: string
  createdAt?: string
  updatedAt?: string
}

const DEFAULT_POSITION: FAQPosition = 'top-left'

export function mapFaq(raw: BackendFaq, index = 0): FAQ {
  const positions: FAQPosition[] = [
    'top-left',
    'top-right',
    'bottom-left',
    'bottom-right',
  ]
  return {
    id: String(raw._id),
    question: raw.question,
    answer: raw.answer,
    // BE has no position field — keep UI stable with a rotating default.
    position: positions[index % positions.length] || DEFAULT_POSITION,
    createdAt: raw.createdAt || new Date().toISOString(),
    updatedAt: raw.updatedAt || raw.createdAt || new Date().toISOString(),
  }
}

export const faqService = {
  async list() {
    const res = await api.get<BackendFaq[]>('/faq', { auth: false })
    const rows = Array.isArray(res.data) ? res.data : []
    return rows.map((row, i) => mapFaq(row, i))
  },

  async create(question: string, answer: string) {
    const res = await api.post<BackendFaq>('/faq', { question, answer })
    if (!res.data) throw new Error(res.message || 'Failed to create FAQ')
    return mapFaq(res.data)
  },

  async update(id: string, question: string, answer: string) {
    const res = await api.patch<BackendFaq>(`/faq/${id}`, { question, answer })
    if (!res.data) throw new Error(res.message || 'Failed to update FAQ')
    return mapFaq(res.data)
  },

  async remove(id: string) {
    return api.delete(`/faq/${id}`)
  },
}
