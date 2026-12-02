import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { FAQ, FAQFilters, PaginationState } from '@/types'
import { DEFAULT_PAGINATION } from '@/utils/constants'

interface FAQState {
  list: FAQ[]
  filteredList: FAQ[]
  filters: FAQFilters
  pagination: PaginationState
  isLoading: boolean
  error: string | null
}

const initialState: FAQState = {
  list: [],
  filteredList: [],
  filters: {
    search: '',
    position: 'all',
  },
  pagination: {
    ...DEFAULT_PAGINATION,
  },
  isLoading: false,
  error: null,
}

const faqSlice = createSlice({
  name: 'faqs',
  initialState,
  reducers: {
    setFAQs: (state, action: PayloadAction<FAQ[]>) => {
      state.list = action.payload
      state.filteredList = action.payload
      state.pagination.total = action.payload.length
      state.pagination.totalPages = Math.ceil(
        action.payload.length / state.pagination.limit
      )
    },
    setFilters: (state, action: PayloadAction<Partial<FAQFilters>>) => {
      state.filters = { ...state.filters, ...action.payload }
      
      // Apply filters
      let filtered = [...state.list]
      
      // Search filter
      if (state.filters.search) {
        const searchLower = state.filters.search.toLowerCase()
        filtered = filtered.filter(
          (faq) =>
            faq.question.toLowerCase().includes(searchLower) ||
            faq.answer.toLowerCase().includes(searchLower)
        )
      }
      
      // Position filter
      if (state.filters.position !== 'all') {
        filtered = filtered.filter((faq) => faq.position === state.filters.position)
      }
      
      state.filteredList = filtered
      state.pagination.total = filtered.length
      state.pagination.totalPages = Math.ceil(
        filtered.length / state.pagination.limit
      )
      state.pagination.page = 1
    },
    clearFilters: (state) => {
      state.filters = { search: '', position: 'all' }
      state.filteredList = state.list
      state.pagination.total = state.list.length
      state.pagination.totalPages = Math.ceil(
        state.list.length / state.pagination.limit
      )
      state.pagination.page = 1
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.pagination.page = action.payload
    },
    setLimit: (state, action: PayloadAction<number>) => {
      state.pagination.limit = action.payload
      state.pagination.totalPages = Math.ceil(
        state.filteredList.length / action.payload
      )
      state.pagination.page = 1
    },
    addFAQ: (state, action: PayloadAction<FAQ>) => {
      state.list.unshift(action.payload)
      state.filteredList.unshift(action.payload)
      state.pagination.total = state.list.length
      state.pagination.totalPages = Math.ceil(
        state.list.length / state.pagination.limit
      )
    },
    updateFAQ: (state, action: PayloadAction<FAQ>) => {
      const index = state.list.findIndex((faq) => faq.id === action.payload.id)
      if (index !== -1) {
        state.list[index] = { ...action.payload, updatedAt: new Date().toISOString() }
      }
      const filteredIndex = state.filteredList.findIndex((faq) => faq.id === action.payload.id)
      if (filteredIndex !== -1) {
        state.filteredList[filteredIndex] = { ...action.payload, updatedAt: new Date().toISOString() }
      }
    },
    deleteFAQ: (state, action: PayloadAction<string>) => {
      state.list = state.list.filter((faq) => faq.id !== action.payload)
      state.filteredList = state.filteredList.filter((faq) => faq.id !== action.payload)
      state.pagination.total = state.list.length
      state.pagination.totalPages = Math.ceil(
        state.list.length / state.pagination.limit
      )
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
  },
})

export const {
  setFAQs,
  setFilters,
  clearFilters,
  setPage,
  setLimit,
  addFAQ,
  updateFAQ,
  deleteFAQ,
  setLoading,
  setError,
} = faqSlice.actions

export default faqSlice.reducer

