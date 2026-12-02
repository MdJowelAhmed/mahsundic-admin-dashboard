import { useEffect, useMemo, useState } from 'react'
import { addDays, differenceInCalendarDays, format, startOfDay } from 'date-fns'
import CalendarView, { type CalendarBooking } from './components/CalendarView'
import { BookingDetailsModal } from '@/pages/Booking/components/BookingDetailsModal'
import type { DateRangeValue } from '@/components/common/DateRangePicker'
import type { Booking, BookingStatus, CalendarDay } from '@/types'
import { adminService } from '@/services'
import { ApiError } from '@/lib/api/types'
import { toast } from '@/utils/toast'

function formatTime(iso?: string) {
  if (!iso) return '12:00 PM'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '12:00 PM'
  return d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

function buildDays(from: Date, to: Date): CalendarDay[] {
  const start = startOfDay(from)
  const end = startOfDay(to)
  const total = Math.max(0, differenceInCalendarDays(end, start) + 1)
  const capped = Math.min(total, 62)
  const days: CalendarDay[] = []
  for (let i = 0; i < capped; i++) {
    const date = addDays(start, i)
    days.push({
      date: format(date, 'yyyy-MM-dd'),
      label: format(date, 'EEE'),
      dayNumber: date.getDate(),
    })
  }
  return days
}

function dayIndexFromDate(iso: string | undefined, days: CalendarDay[]) {
  if (!iso || days.length === 0) return -1
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return -1
  const key = format(d, 'yyyy-MM-dd')
  return days.findIndex((day) => day.date === key)
}

function defaultRange(): DateRangeValue {
  const today = startOfDay(new Date())
  return {
    from: today,
    to: addDays(today, 9),
  }
}

function toBookingStatus(status?: string): BookingStatus {
  if (status === 'Runing' || status === 'Completed' || status === 'Upcoming') {
    return status
  }
  return 'Upcoming'
}

function calendarBookingToBooking(b: CalendarBooking): Booking {
  return {
    id: b.id,
    startDate: b.start || '',
    endDate: b.end || '',
    clientName: b.client || '—',
    carModel: b.car || 'Car',
    licensePlate: b.plate || '—',
    plan: 'Amadeus',
    payment: '—',
    paymentStatus: 'Paid',
    status: toBookingStatus(b.status),
    carName: b.car,
  }
}

export default function Calender() {
  const [dateRange, setDateRange] = useState<DateRangeValue>(defaultRange)
  const [bookings, setBookings] = useState<CalendarBooking[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [selected, setSelected] = useState<Booking | null>(null)

  const days = useMemo(() => {
    if (!dateRange.from || !dateRange.to) return []
    return buildDays(dateRange.from, dateRange.to)
  }, [dateRange.from, dateRange.to])

  const fromKey = dateRange.from ? format(dateRange.from, 'yyyy-MM-dd') : ''
  const toKey = dateRange.to ? format(dateRange.to, 'yyyy-MM-dd') : ''

  useEffect(() => {
    if (!fromKey || !toKey || days.length === 0) {
      setBookings([])
      return
    }

    let cancelled = false
    const load = async () => {
      setLoading(true)
      try {
        const res = await adminService.calendar({
          from: fromKey,
          to: toKey,
        })
        const events = res.data || []
        if (cancelled) return

        const mapped: CalendarBooking[] = []
        for (const e of events) {
          const dayIndex = dayIndexFromDate(e.start, days)
          if (dayIndex < 0) continue
          mapped.push({
            id: e.id,
            dayIndex,
            time: formatTime(e.start),
            car: e.title,
            plate: e.status,
            client: e.clientName || '—',
            start: e.start,
            end: e.end,
            status: e.status,
          })
        }
        setBookings(mapped)
      } catch (err) {
        if (!cancelled) {
          toast({
            title: 'Calendar load failed',
            description:
              err instanceof ApiError ? err.message : 'Please try again.',
            variant: 'destructive',
          })
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [fromKey, toKey, days])

  const handleBookingClick = (booking: CalendarBooking) => {
    setSelected(calendarBookingToBooking(booking))
    setDetailsOpen(true)
  }

  return (
    <div className="space-y-4">
      <CalendarView
        days={days}
        bookings={bookings}
        searchValue={search}
        onSearchChange={setSearch}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        onBookingClick={handleBookingClick}
        loading={loading}
      />

      <BookingDetailsModal
        open={detailsOpen}
        onClose={() => {
          setDetailsOpen(false)
          setSelected(null)
        }}
        booking={selected}
      />
    </div>
  )
}
