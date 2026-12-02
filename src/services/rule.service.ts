import { api } from '@/lib/api/client'

export type RuleType = 'terms' | 'privacy' | 'about'

export type BackendRule = {
  _id?: string
  type: RuleType
  content: string
  updatedAt?: string
  createdAt?: string
} | null

export const ruleService = {
  get(type: RuleType) {
    return api.get<BackendRule>(`/rule/${type}`, { auth: false })
  },

  save(type: RuleType, content: string) {
    return api.post<BackendRule>('/rule', { type, content })
  },
}
