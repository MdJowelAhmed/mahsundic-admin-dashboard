import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { Client, ClientFilters, ClientStatus, PaginationState } from '@/types'
import { DEFAULT_PAGINATION } from '@/utils/constants'

interface ClientState {
  list: Client[]
  filteredList: Client[]
  filters: ClientFilters
  pagination: PaginationState
  isLoading: boolean
  error: string | null
}

const initialState: ClientState = {
  list: [],
  filteredList: [],
  filters: {
    search: '',
    status: 'all',
    country: 'all',
  },
  pagination: {
    ...DEFAULT_PAGINATION,
    total: 0,
    totalPages: 0,
  },
  isLoading: false,
  error: null,
}

const clientSlice = createSlice({
  name: 'clients',
  initialState,
  reducers: {
    setClients: (state, action: PayloadAction<Client[]>) => {
      state.list = action.payload
      state.filteredList = action.payload
      state.pagination.total = action.payload.length
      state.pagination.totalPages = Math.ceil(
        action.payload.length / state.pagination.limit
      )
    },
    setFilters: (state, action: PayloadAction<Partial<ClientFilters>>) => {
      state.filters = { ...state.filters, ...action.payload }
      
      // Apply filters
      let filtered = [...state.list]
      
      // Search filter
      if (state.filters.search) {
        const searchLower = state.filters.search.toLowerCase()
        filtered = filtered.filter(
          (client) =>
            client.name.toLowerCase().includes(searchLower) ||
            client.email.toLowerCase().includes(searchLower) ||
            client.phone.includes(state.filters.search)
        )
      }
      
      // Status filter
      if (state.filters.status !== 'all') {
        filtered = filtered.filter((client) => client.status === state.filters.status)
      }
      
      // Country filter
      if (state.filters.country !== 'all') {
        filtered = filtered.filter((client) => client.country === state.filters.country)
      }
      
      state.filteredList = filtered
      state.pagination.total = filtered.length
      state.pagination.totalPages = Math.ceil(
        filtered.length / state.pagination.limit
      )
      state.pagination.page = 1
    },
    clearFilters: (state) => {
      state.filters = { search: '', status: 'all', country: 'all' }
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
    setClientStatus: (
      state,
      action: PayloadAction<{ id: string; status: ClientStatus }>
    ) => {
      const { id, status } = action.payload

      const client = state.list.find((c) => c.id === id)
      if (client) {
        client.status = status
        client.updatedAt = new Date().toISOString()
      }

      const filteredClient = state.filteredList.find((c) => c.id === id)
      if (filteredClient) {
        filteredClient.status = status
        filteredClient.updatedAt = new Date().toISOString()
      }
    },
    addClient: (state, action: PayloadAction<Client>) => {
      state.list.unshift(action.payload)
      state.filteredList.unshift(action.payload)
      state.pagination.total = state.list.length
      state.pagination.totalPages = Math.ceil(
        state.list.length / state.pagination.limit
      )
    },
    updateClient: (state, action: PayloadAction<Client>) => {
      const index = state.list.findIndex((client) => client.id === action.payload.id)
      if (index !== -1) {
        state.list[index] = { ...action.payload, updatedAt: new Date().toISOString() }
      }
      const filteredIndex = state.filteredList.findIndex((client) => client.id === action.payload.id)
      if (filteredIndex !== -1) {
        state.filteredList[filteredIndex] = { ...action.payload, updatedAt: new Date().toISOString() }
      }
    },
    toggleClientStatus: (state, action: PayloadAction<string>) => {
      const client = state.list.find((c) => c.id === action.payload)
      if (client) {
        client.status = client.status === 'verified' ? 'unverified' : 'verified'
        client.updatedAt = new Date().toISOString()
      }
      const filteredClient = state.filteredList.find((c) => c.id === action.payload)
      if (filteredClient) {
        filteredClient.status =
          filteredClient.status === 'verified' ? 'unverified' : 'verified'
        filteredClient.updatedAt = new Date().toISOString()
      }
    },
    deleteClient: (state, action: PayloadAction<string>) => {
      state.list = state.list.filter((client) => client.id !== action.payload)
      state.filteredList = state.filteredList.filter((client) => client.id !== action.payload)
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
  setClients,
  setFilters,
  clearFilters,
  setPage,
  setLimit,
  addClient,
  updateClient,
  toggleClientStatus,
  deleteClient,
  setLoading,
  setError,
  setClientStatus,
} = clientSlice.actions

export default clientSlice.reducer

