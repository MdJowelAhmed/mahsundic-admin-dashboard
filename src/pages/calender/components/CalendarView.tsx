import React from 'react'
import { Search, User, Car, Clock, Tag } from 'lucide-react'
import type { CalendarDay } from '@/types'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  DateRangePicker,
  type DateRangeValue,
} from '@/components/common/DateRangePicker'
import { cn } from '@/utils/cn'

export interface CalendarBooking {
  id: string
  dayIndex: number
  time: string
  car: string
  plate: string
  client: string
  start?: string
  end?: string
  status?: string
}

const generateTimeSlots = (): string[] => {
  const slots: string[] = []
  for (let hour = 0; hour < 24; hour++) {
    const date = new Date()
    date.setHours(hour, 0, 0, 0)
    slots.push(
      date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      })
    )
  }
  return slots
}

const timeSlots: string[] = generateTimeSlots()

const truncateName = (name: string, maxLength: number = 10): string => {
  if (name.length <= maxLength) return name
  return name.slice(0, maxLength) + '...'
}

const statusStyles = (status?: string) => {
  switch ((status || '').toLowerCase()) {
    case 'runing':
    case 'running':
      return {
        card: 'bg-[#E0F2FE] border-[#7DD3FC] text-[#0C4A6E]',
        accent: 'bg-[#0284C7]',
        chip: 'bg-[#0284C7] text-white',
      }
    case 'completed':
      return {
        card: 'bg-[#DCFCE7] border-[#86EFAC] text-[#14532D]',
        accent: 'bg-[#16A34A]',
        chip: 'bg-[#16A34A] text-white',
      }
    case 'upcoming':
    default:
      return {
        card: 'bg-[#FEF3C7] border-[#FCD34D] text-[#78350F]',
        accent: 'bg-[#D97706]',
        chip: 'bg-[#D97706] text-white',
      }
  }
}

const multiPalette = [
  {
    card: 'bg-[#EEF2FF] border-[#A5B4FC] hover:border-[#6366F1]',
    bar: 'bg-[#6366F1]',
  },
  {
    card: 'bg-[#FDF2F8] border-[#F9A8D4] hover:border-[#DB2777]',
    bar: 'bg-[#DB2777]',
  },
  {
    card: 'bg-[#ECFDF5] border-[#6EE7B7] hover:border-[#059669]',
    bar: 'bg-[#059669]',
  },
]

function BookingHoverDetails({ booking }: { booking: CalendarBooking }) {
  return (
    <div className="space-y-2 min-w-[220px]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-[#111827]">Booking details</p>
        <span className="rounded-full bg-[#F3F4F6] px-2 py-0.5 text-[10px] font-medium text-[#4B5563]">
          {booking.plate || '—'}
        </span>
      </div>
      <div className="space-y-1.5 text-[11px] text-[#374151]">
        <div className="flex items-center gap-2">
          <Tag className="h-3.5 w-3.5 text-[#6B7280]" />
          <span className="font-medium truncate">{booking.id}</span>
        </div>
        <div className="flex items-center gap-2">
          <Car className="h-3.5 w-3.5 text-[#6B7280]" />
          <span className="truncate">{booking.car}</span>
        </div>
        <div className="flex items-center gap-2">
          <User className="h-3.5 w-3.5 text-[#6B7280]" />
          <span className="truncate">{booking.client}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="h-3.5 w-3.5 text-[#6B7280]" />
          <span>{booking.time}</span>
        </div>
      </div>
      <p className="text-[10px] text-[#9CA3AF]">Click to open full details</p>
    </div>
  )
}

function BookingCard({
  booking,
  variant,
  index = 0,
  onClick,
}: {
  booking: CalendarBooking
  variant: 'single' | 'multi'
  index?: number
  onClick: (booking: CalendarBooking) => void
}) {
  const single = statusStyles(booking.status)
  const multi = multiPalette[index % multiPalette.length]

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={() => onClick(booking)}
          className={cn(
            'w-full text-left transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#21A366]',
            variant === 'single'
              ? cn(
                  'rounded-lg border px-2.5 py-2 shadow-sm hover:-translate-y-0.5 hover:shadow-md',
                  single.card
                )
              : cn(
                  'rounded-md border px-2 py-1.5 shadow-sm hover:shadow-md',
                  multi.card
                )
          )}
        >
          {variant === 'single' ? (
            <>
              <div className="flex items-center justify-between gap-2 text-[10px]">
                <span className="font-medium">{booking.time}</span>
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-[9px] font-semibold',
                    single.chip
                  )}
                >
                  {booking.plate || '—'}
                </span>
              </div>
              <div className="mt-1 text-[11px] font-semibold leading-tight truncate">
                {booking.car}
              </div>
              <div className="mt-0.5 text-[10px] opacity-80 truncate">
                {booking.client}
              </div>
            </>
          ) : (
            <div className="flex items-start gap-1.5">
              <span
                className={cn('mt-0.5 h-8 w-1 shrink-0 rounded-full', multi.bar)}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1 text-[9px] text-[#4B5563]">
                  <span>{booking.time}</span>
                  <span className="font-semibold truncate max-w-[52px]">
                    {booking.plate}
                  </span>
                </div>
                <div className="text-[10px] font-semibold text-[#111827] truncate">
                  {booking.car}
                </div>
                <div className="text-[9px] text-[#6B7280] truncate">
                  {truncateName(booking.client, 12)}
                </div>
              </div>
            </div>
          )}
        </button>
      </TooltipTrigger>
      <TooltipContent
        side="right"
        className="max-w-xs p-3 bg-white border border-[#E5E7EB] shadow-lg z-50"
      >
        <BookingHoverDetails booking={booking} />
      </TooltipContent>
    </Tooltip>
  )
}

interface CalendarViewProps {
  days: CalendarDay[]
  bookings: CalendarBooking[]
  searchValue: string
  onSearchChange: (value: string) => void
  dateRange: DateRangeValue
  onDateRangeChange: (value: DateRangeValue) => void
  onBookingClick: (booking: CalendarBooking) => void
  loading?: boolean
}

const CalendarView: React.FC<CalendarViewProps> = ({
  days,
  bookings,
  searchValue,
  onSearchChange,
  dateRange,
  onDateRangeChange,
  onBookingClick,
  loading,
}) => {
  const getBookingForCell = (dayIndex: number, time: string) => {
    let filtered = bookings.filter(
      (booking) => booking.dayIndex === dayIndex && booking.time === time
    )

    if (searchValue.trim()) {
      const searchLower = searchValue.toLowerCase()
      filtered = filtered.filter(
        (booking) =>
          booking.client.toLowerCase().includes(searchLower) ||
          booking.car.toLowerCase().includes(searchLower) ||
          booking.id.toLowerCase().includes(searchLower) ||
          booking.plate.toLowerCase().includes(searchLower)
      )
    }

    return filtered
  }

  return (
    <TooltipProvider delayDuration={200}>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex-1 min-w-[220px] max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
              <input
                type="text"
                placeholder="Search client name & car etc."
                value={searchValue}
                onChange={(e) => onSearchChange(e.target.value)}
                className="h-10 w-full rounded-full border border-[#E5E7EB] bg-white pl-9 pr-3 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#21A366] focus:outline-none focus:ring-1 focus:ring-[#21A366]"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <DateRangePicker
              value={dateRange}
              onChange={onDateRangeChange}
              placeholder="Select start & end date"
            />
            {loading ? (
              <span className="text-xs text-[#6B7280]">Loading…</span>
            ) : (
              <span className="text-xs text-[#6B7280]">
                {days.length} day{days.length === 1 ? '' : 's'} ·{' '}
                {bookings.length} booking{bookings.length === 1 ? '' : 's'}
              </span>
            )}
          </div>
        </div>

        {!dateRange.from || !dateRange.to ? (
          <div className="rounded-xl border border-dashed border-[#E5E7EB] bg-white px-6 py-16 text-center text-sm text-[#6B7280]">
            Select a start and end date to load bookings from the database.
          </div>
        ) : days.length === 0 ? (
          <div className="rounded-xl border border-[#E5E7EB] bg-white px-6 py-16 text-center text-sm text-[#6B7280]">
            No days in the selected range.
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
            <div className="overflow-x-auto">
              <div
                className="grid border-b border-[#E5E7EB] bg-[#F9FAFB] text-xs font-semibold text-[#6B7280] w-max"
                style={{
                  gridTemplateColumns: `100px repeat(${days.length}, minmax(150px, 1fr))`,
                }}
              >
                <div className="flex items-center justify-center border-r border-[#E5E7EB] py-3 sticky left-0 z-10 bg-[#F9FAFB]">
                  GMT+0
                </div>
                {days.map((day: CalendarDay) => (
                  <div
                    key={day.date}
                    className="flex flex-col items-center justify-center border-r border-[#E5E7EB] py-3"
                  >
                    <span className="uppercase tracking-wide text-[11px] text-[#9CA3AF]">
                      {day.label}
                    </span>
                    <span className="mt-1 text-base font-semibold text-[#111827]">
                      {day.dayNumber.toString().padStart(2, '0')}
                    </span>
                  </div>
                ))}
              </div>

              <div>
                {timeSlots.map((time) => (
                  <div
                    key={time}
                    className="grid border-b border-[#E5E7EB] last:border-b-0 w-max"
                    style={{
                      gridTemplateColumns: `100px repeat(${days.length}, minmax(150px, 1fr))`,
                    }}
                  >
                    <div className="flex items-start justify-center border-r border-[#E5E7EB] bg-[#F9FAFB] px-2 py-4 text-xs font-medium text-[#6B7280] sticky left-0 z-10">
                      {time}
                    </div>

                    {days.map((day: CalendarDay, dayIndex: number) => {
                      const cellBookings = getBookingForCell(dayIndex, time)
                      const bookingCount = cellBookings.length
                      const isMulti = bookingCount >= 2
                      const visible = isMulti
                        ? cellBookings.slice(0, 2)
                        : cellBookings
                      const extra = bookingCount - visible.length

                      return (
                        <div
                          key={day.date + time}
                          className={cn(
                            'relative border-r border-[#E5E7EB] p-1.5 min-h-[56px]',
                            isMulti && 'bg-[#FAFAFA]'
                          )}
                        >
                          {bookingCount === 0 ? null : isMulti ? (
                            <div className="space-y-1">
                              <div className="flex items-center justify-between px-0.5">
                                <span className="text-[9px] font-semibold uppercase tracking-wide text-[#6B7280]">
                                  {bookingCount} bookings
                                </span>
                              </div>
                              <div className="grid grid-cols-1 gap-1">
                                {visible.map((booking, index) => (
                                  <BookingCard
                                    key={booking.id}
                                    booking={booking}
                                    variant="multi"
                                    index={index}
                                    onClick={onBookingClick}
                                  />
                                ))}
                              </div>
                              {extra > 0 && (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <button
                                      type="button"
                                      className="w-full rounded-md border border-dashed border-[#D1D5DB] bg-white px-2 py-1 text-[10px] font-semibold text-[#4B5563] hover:border-[#21A366] hover:text-[#21A366]"
                                      onClick={() =>
                                        onBookingClick(cellBookings[2])
                                      }
                                    >
                                      +{extra} more — view
                                    </button>
                                  </TooltipTrigger>
                                  <TooltipContent
                                    side="right"
                                    className="max-w-xs p-3 bg-white border border-[#E5E7EB] shadow-lg z-50"
                                  >
                                    <div className="space-y-2">
                                      {cellBookings.slice(2).map((b) => (
                                        <button
                                          key={b.id}
                                          type="button"
                                          className="w-full text-left"
                                          onClick={() => onBookingClick(b)}
                                        >
                                          <BookingHoverDetails booking={b} />
                                        </button>
                                      ))}
                                    </div>
                                  </TooltipContent>
                                </Tooltip>
                              )}
                            </div>
                          ) : (
                            <BookingCard
                              booking={cellBookings[0]}
                              variant="single"
                              onClick={onBookingClick}
                            />
                          )}
                        </div>
                      )
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </TooltipProvider>
  )
}

export default CalendarView
