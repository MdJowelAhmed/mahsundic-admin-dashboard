import { useState } from 'react'
import { format } from 'date-fns'
import type { DateRange } from 'react-day-picker'
import { Calendar as CalendarIcon, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/utils/cn'

export type DateRangeValue = {
  from?: Date
  to?: Date
}

interface DateRangePickerProps {
  value: DateRangeValue
  onChange: (value: DateRangeValue) => void
  className?: string
  placeholder?: string
}

export function DateRangePicker({
  value,
  onChange,
  className,
  placeholder = 'Pick a date range',
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false)

  const selected: DateRange | undefined =
    value.from || value.to
      ? { from: value.from, to: value.to }
      : undefined

  const label =
    value.from && value.to
      ? `${format(value.from, 'dd MMM yyyy')} – ${format(value.to, 'dd MMM yyyy')}`
      : value.from
        ? `${format(value.from, 'dd MMM yyyy')} – …`
        : placeholder

  const hasValue = Boolean(value.from || value.to)

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className={cn(
              'h-10 min-w-[260px] justify-start rounded-lg border-[#E5E7EB] bg-white px-3 text-left font-normal',
              !hasValue && 'text-[#9CA3AF]'
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4 text-[#6B7280]" />
            <span className="truncate">{label}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            initialFocus
            mode="range"
            defaultMonth={value.from || new Date()}
            selected={selected}
            onSelect={(range) => {
              onChange({ from: range?.from, to: range?.to })
              if (range?.from && range?.to) setOpen(false)
            }}
            numberOfMonths={2}
          />
          <div className="flex items-center justify-between gap-2 border-t border-[#E5E7EB] p-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8"
              onClick={() => {
                const now = new Date()
                onChange({
                  from: new Date(now.getFullYear(), now.getMonth(), 1),
                  to: now,
                })
                setOpen(false)
              }}
            >
              This month
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8"
              onClick={() => {
                onChange({})
                setOpen(false)
              }}
            >
              Clear
            </Button>
          </div>
        </PopoverContent>
      </Popover>

      {hasValue && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="text-[#6B7280]"
          onClick={() => onChange({})}
          aria-label="Clear date range"
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  )
}
