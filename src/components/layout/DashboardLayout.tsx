import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import { setSidebarCollapsed } from '@/redux/slices/uiSlice'
import { cn } from '@/utils/cn'

export default function DashboardLayout() {
  const dispatch = useAppDispatch()
  const { sidebarCollapsed } = useAppSelector((state) => state.ui)

  // Mobile starts with sidebar closed; desktop keeps full/rail preference.
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)')
    const sync = () => {
      if (mq.matches) dispatch(setSidebarCollapsed(true))
    }
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [dispatch])

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Sidebar />
      <div
        className={cn(
          'transition-all duration-300 min-w-0',
          sidebarCollapsed ? 'lg:ml-[80px]' : 'lg:ml-[280px]'
        )}
      >
        <Header />
        <main className="p-3 sm:p-4 md:p-6 lg:p-8 bg-[#F0F8FF] min-h-[calc(100vh-4rem)] min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
