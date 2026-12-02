import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Calendar, CheckCircle, RefreshCw, XCircle } from 'lucide-react'
import { adminService } from '@/services'

export function BookingStatCard() {
  const [stats, setStats] = useState([
    {
      title: 'Upcoming',
      value: '0',
      description: 'Created bookings',
      icon: Calendar,
      iconBgColor: 'bg-blue-100',
    },
    {
      title: 'Running',
      value: '0',
      description: 'Voucher issued',
      icon: RefreshCw,
      iconBgColor: 'bg-cyan-100',
    },
    {
      title: 'Cancelled',
      value: '0',
      description: 'Cancelled bookings',
      icon: XCircle,
      iconBgColor: 'bg-red-100',
    },
    {
      title: 'Total',
      value: '0',
      description: 'All bookings',
      icon: CheckCircle,
      iconBgColor: 'bg-green-100',
    },
  ])

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const res = await adminService.dashboard()
        const s = res.data?.stats
        if (!s || cancelled) return
        setStats([
          {
            title: 'Upcoming',
            value: String(s.upcomingBookings || 0),
            description: 'Created bookings',
            icon: Calendar,
            iconBgColor: 'bg-blue-100',
          },
          {
            title: 'Running',
            value: String(s.runningBookings || 0),
            description: 'Voucher issued',
            icon: RefreshCw,
            iconBgColor: 'bg-cyan-100',
          },
          {
            title: 'Cancelled',
            value: String(s.cancelledBookings || 0),
            description: 'Cancelled bookings',
            icon: XCircle,
            iconBgColor: 'bg-red-100',
          },
          {
            title: 'Total',
            value: String(s.totalBookings || 0),
            description: 'All bookings',
            icon: CheckCircle,
            iconBgColor: 'bg-green-100',
          },
        ])
      } catch {
        // keep zeros
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="grid gap-4 lg:gap-8 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, index) => {
        const Icon = stat.icon
        return (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            className={`bg-[#FFF] rounded-xl p-5 shadow-sm`}
          >
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-lg ${stat.iconBgColor}`}>
                <Icon />
              </div>
              <div className="flex-1">
                <p className="lg:text-xl font-medium lg:font-semibold text-gray-600">
                  {stat.title}
                </p>
                <div className="flex items-center justify-between gap-2 mt-1">
                  <h3 className="text-3xl font-bold text-gray-900">
                    {stat.value}
                  </h3>
                  <p className="text-sm text-accent-foreground mt-1">
                    {stat.description}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
