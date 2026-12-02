import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { Booking, BookingFilters, BookingStatus } from '@/types'

interface BookingState {
  list: Booking[]
  filteredList: Booking[]
  filters: BookingFilters
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
  isLoading: boolean
  error: string | null
}

const initialState: BookingState = {
  list: [],
  filteredList: [],
  filters: {
    search: '',
    status: 'all',
  },
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  },
  isLoading: false,
  error: null,
}

const bookingSlice = createSlice({
  name: 'bookings',
  initialState,
  reducers: {
    setBookings: (state, action: PayloadAction<Booking[]>) => {
      state.list = action.payload
      state.filteredList = action.payload
      state.pagination.total = action.payload.length
      state.pagination.totalPages = Math.ceil(
        action.payload.length / state.pagination.limit
      )
    },
    setFilters: (state, action: PayloadAction<Partial<BookingFilters>>) => {
      state.filters = { ...state.filters, ...action.payload }

      let filtered = [...state.list]

      if (state.filters.search) {
        const searchLower = state.filters.search.toLowerCase()
        filtered = filtered.filter(
          (booking) =>
            booking.clientName.toLowerCase().includes(searchLower) ||
            booking.carModel.toLowerCase().includes(searchLower) ||
            booking.licensePlate.toLowerCase().includes(searchLower)
        )
      }

      if (state.filters.status !== 'all') {
        filtered = filtered.filter(
          (booking) => booking.status === state.filters.status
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
    addBooking: (state, action: PayloadAction<Booking>) => {
      state.list.unshift(action.payload)
      state.filteredList.unshift(action.payload)
      state.pagination.total = state.list.length
      state.pagination.totalPages = Math.ceil(
        state.list.length / state.pagination.limit
      )
    },
    updateBooking: (state, action: PayloadAction<Booking>) => {
      const index = state.list.findIndex((b) => b.id === action.payload.id)
      if (index !== -1) state.list[index] = action.payload
      const filteredIndex = state.filteredList.findIndex(
        (b) => b.id === action.payload.id
      )
      if (filteredIndex !== -1) state.filteredList[filteredIndex] = action.payload
    },
    updateBookingStatus: (
      state,
      action: PayloadAction<{ id: string; status: BookingStatus }>
    ) => {
      const apply = (booking: Booking) =>
        booking.id === action.payload.id
          ? { ...booking, status: action.payload.status }
          : booking
      state.list = state.list.map(apply)
      state.filteredList = state.filteredList.map(apply)
    },
    deleteBooking: (state, action: PayloadAction<string>) => {
      state.list = state.list.filter((b) => b.id !== action.payload)
      state.filteredList = state.filteredList.filter(
        (b) => b.id !== action.payload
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
  setBookings,
  setFilters,
  clearFilters,
  setPage,
  setLimit,
  addBooking,
  updateBooking,
  updateBookingStatus,
  deleteBooking,
  setLoading,
  setError,
} = bookingSlice.actions

export type { BookingStatus }
export default bookingSlice.reducer
