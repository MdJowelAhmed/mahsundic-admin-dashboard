import { useEffect, useMemo, useState } from 'react'
import { formatCurrency, formatCompactNumber } from '@/utils/formatters'
import { AvailableCars, RentalCars, TotalBooking, TotalRevenue } from '@/components/common/svg/DashboardSVG'
import { StatCard } from './StatCard'
import { EarningsSummaryChart } from './EarningsSummaryChart'
import { RentStatusChart } from './RentStatusChart'
import { RecentActivityCard } from './RecentActivityCard'
import { adminService, type DashboardOverview } from '@/services/admin.service'
import { ApiError } from '@/lib/api/types'
import { toast } from '@/utils/toast'

export default function Dashboard() {
  const [overview, setOverview] = useState<DashboardOverview | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      setLoading(true)
      try {
        const res = await adminService.dashboard()
        if (!cancelled) setOverview(res.data || null)
      } catch (err) {
        if (!cancelled) {
          toast({
            title: 'Dashboard load failed',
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
  }, [])

  const chartData = useMemo(() => {
    return (overview?.revenueByMonth || []).map((m) => ({
      month: m.label,
      revenue: m.revenue,
      users: 0,
      orders: 0,
    }))
  }, [overview])

  const stats = [
    {
      title: 'Total Revenue',
      value: formatCurrency(
        overview?.stats.totalRevenue || 0,
        overview?.stats.revenueCurrency || 'EUR'
      ),
      change: overview?.stats.revenueGrowth || 0,
      icon: TotalRevenue,
      description: 'vs last month',
    },
    {
      title: 'Total Bookings',
      value: formatCompactNumber(overview?.stats.totalBookings || 0),
      change: 0,
      icon: TotalBooking,
      description: 'all time',
    },
    {
      title: 'Rental Cars',
      value: formatCompactNumber(overview?.stats.totalCars || 0),
      change: 0,
      icon: RentalCars,
      description: 'listed cars',
    },
    {
      title: 'Clients',
      value: formatCompactNumber(overview?.stats.totalUsers || 0),
      change: 0,
      icon: AvailableCars,
      description: `${overview?.stats.totalAgencies || 0} agencies`,
    },
  ]

  const rentStatus = [
    {
      name: 'Running',
      value: overview?.stats.runningBookings || 0,
      color: '#06B6D4',
    },
    {
      name: 'Upcoming',
      value: overview?.stats.upcomingBookings || 0,
      color: '#3B82F6',
    },
    {
      name: 'Cancelled',
      value: overview?.stats.cancelledBookings || 0,
      color: '#EF4444',
    },
  ]

  return (
    <div className="space-y-6">
      {loading && (
        <p className="text-sm text-muted-foreground">Loading dashboard…</p>
      )}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <StatCard key={stat.title} {...stat} index={index} />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="col-span-8">
          <EarningsSummaryChart
            chartData={chartData}
            selectedYear={String(new Date().getFullYear())}
            onYearChange={() => undefined}
          />
        </div>
        <div className="col-span-4">
          <RentStatusChart data={rentStatus} />
        </div>
      </div>

      <div>
        <RecentActivityCard
          bookings={(overview?.recentBookings || []).map((b: any) => ({
            id: String(b.ledgerId || b.id || ''),
            startDate: String(b.pickupDateTime || b.createdAt || '—'),
            endDate: String(b.dropoffDateTime || b.updatedAt || '—'),
            clientName:
              String(b.userName || '') ||
              [b.driver?.firstName, b.driver?.lastName].filter(Boolean).join(' ') ||
              '—',
            carModel: String(b.model || b.vehicleCategory || 'Car'),
            plan: String(b.companyName || b.acrissCode || 'Amadeus'),
            payment: `${b.currencyCode || ''} ${b.totalAmount || ''}`.trim() || '—',
            status: String(b.uiStatus || b.status || 'Upcoming'),
          }))}
        />
      </div>
    </div>
  )
}
