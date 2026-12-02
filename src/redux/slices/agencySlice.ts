import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { Agency, AgencyFilters, AgencyStatus, PaginationState } from '@/types'
import { DEFAULT_PAGINATION } from '@/utils/constants'

interface AgencyState {
  list: Agency[]
  filteredList: Agency[]
  filters: AgencyFilters
  pagination: PaginationState
  isLoading: boolean
  error: string | null
}

const initialState: AgencyState = {
  list: [],
  filteredList: [],
  filters: {
    search: '',
    status: 'all',
  },
  pagination: {
    ...DEFAULT_PAGINATION,
    total: 0,
    totalPages: 0,
  },
  isLoading: false,
  error: null,
}

const agencySlice = createSlice({
  name: 'agencies',
  initialState,
  reducers: {
    setAgencies: (state, action: PayloadAction<Agency[]>) => {
      state.list = action.payload
      state.filteredList = action.payload
      state.pagination.total = action.payload.length
      state.pagination.totalPages = Math.ceil(
        action.payload.length / state.pagination.limit
      )
    },
    setFilters: (state, action: PayloadAction<Partial<AgencyFilters>>) => {
      state.filters = { ...state.filters, ...action.payload }

      let filtered = [...state.list]

      // Search filter (name, owner, email, phone, country)
      if (state.filters.search) {
        const searchLower = state.filters.search.toLowerCase()
        filtered = filtered.filter(
          (agency) =>
            agency.name.toLowerCase().includes(searchLower) ||
            agency.ownerName.toLowerCase().includes(searchLower) ||
            agency.email.toLowerCase().includes(searchLower) ||
            agency.phone.includes(state.filters.search) ||
            agency.country.toLowerCase().includes(searchLower)
        )
      }

      // Status filter
      if (state.filters.status !== 'all') {
        filtered = filtered.filter(
          (agency) => agency.status === state.filters.status
        )
      }

      state.filteredList = filtered
      state.pagination.total = filtered.length
      state.pagination.totalPages = Math.ceil(
        filtered.length / state.pagination.limit
      )
      state.pagination.page = 1
    },
    clearFilters: (state) => {
      state.filters = { search: '', status: 'all' }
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
    setAgencyStatus: (
      state,
      action: PayloadAction<{ id: string; status: AgencyStatus }>
    ) => {
      const { id, status } = action.payload

      const agency = state.list.find((a) => a.id === id)
      if (agency) {
        agency.status = status
        agency.updatedAt = new Date().toISOString()
      }

      const filteredAgency = state.filteredList.find((a) => a.id === id)
      if (filteredAgency) {
        filteredAgency.status = status
        filteredAgency.updatedAt = new Date().toISOString()
      }
    },
    addAgency: (state, action: PayloadAction<Agency>) => {
      state.list.unshift(action.payload)
      state.filteredList.unshift(action.payload)
      state.pagination.total = state.list.length
      state.pagination.totalPages = Math.ceil(
        state.list.length / state.pagination.limit
      )
    },
    updateAgency: (state, action: PayloadAction<Agency>) => {
      const index = state.list.findIndex((a) => a.id === action.payload.id)
      if (index !== -1) {
        state.list[index] = {
          ...action.payload,
          updatedAt: new Date().toISOString(),
        }
      }
      const filteredIndex = state.filteredList.findIndex(
        (a) => a.id === action.payload.id
      )
      if (filteredIndex !== -1) {
        state.filteredList[filteredIndex] = {
          ...action.payload,
          updatedAt: new Date().toISOString(),
        }
      }
    },
    deleteAgency: (state, action: PayloadAction<string>) => {
      state.list = state.list.filter((a) => a.id !== action.payload)
      state.filteredList = state.filteredList.filter(
        (a) => a.id !== action.payload
      )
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
  setAgencies,
  setFilters,
  clearFilters,
  setPage,
  setLimit,
  setAgencyStatus,
  addAgency,
  updateAgency,
  deleteAgency,
  setLoading,
  setError,
} = agencySlice.actions

export default agencySlice.reducer




