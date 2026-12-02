import { motion } from 'framer-motion'
import { CarActionButtons } from './CarActionButtons'
import { cn } from '@/utils/cn'
import { formatCurrency } from '@/utils/formatters'
import type { Car } from '@/types'

interface CarTableProps {
  cars: Car[]
  onEdit: (car: Car) => void
  onView: (car: Car) => void
  onDelete: (car: Car) => void
}

export function CarTable({ cars, onEdit, onView, onDelete }: CarTableProps) {
  return (
    <div className="w-full overflow-auto">
      <table className="w-full min-w-[980px]">
        <thead>
          <tr className="bg-[#E2FBFB] text-slate-800">
            <th className="px-6 py-4 text-left text-sm font-bold">Car</th>
            <th className="px-6 py-4 text-left text-sm font-bold">Class</th>
            <th className="px-6 py-4 text-left text-sm font-bold">Doors</th>
            <th className="px-6 py-4 text-left text-sm font-bold">Seats</th>
            <th className="px-6 py-4 text-left text-sm font-bold">Bags</th>
            <th className="px-6 py-4 text-left text-sm font-bold">Transmission</th>
            <th className="px-6 py-4 text-left text-sm font-bold">A/C</th>
            <th className="px-6 py-4 text-left text-sm font-bold">Fuel</th>
            <th className="px-6 py-4 text-left text-sm font-bold">Mileage</th>
            <th className="px-6 py-4 text-left text-sm font-bold">Price/day</th>
            <th className="px-6 py-4 text-right text-sm font-bold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {cars.length === 0 ? (
            <tr>
              <td colSpan={11} className="px-6 py-8 text-center text-gray-500">
                No cars found. Use “Add New Car” to create one, or check API/login.
              </td>
            </tr>
          ) : (
            cars.map((car, index) => (
              <motion.tr
                key={car.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * index }}
                className={cn('hover:bg-gray-50 transition-colors')}
              >
                <td className="px-6 py-2">
                  <div className="flex items-center gap-3">
                    {car.image ? (
                      <img
                        src={car.image}
                        alt={car.name}
                        className="w-16 h-16 object-cover rounded-lg bg-muted"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                        }}
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center text-xs text-muted-foreground">
                        No img
                      </div>
                    )}
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-semibold text-slate-800 truncate">
                        {car.name}
                      </span>
                      {car.description ? (
                        <span className="text-xs text-gray-500 mt-1 line-clamp-1">
                          {car.description}
                        </span>
                      ) : null}
                      {car.owner?.name ? (
                        <span className="text-xs text-gray-400 mt-0.5">
                          Owner: {car.owner.name}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-2 text-sm text-slate-700">{car.carClass}</td>
                <td className="px-6 py-2 text-sm text-slate-700">{car.doors}</td>
                <td className="px-6 py-2 text-sm text-slate-700">{car.seats}</td>
                <td className="px-6 py-2 text-sm text-slate-700">
                  {car.suitcases || '—'}
                </td>
                <td className="px-6 py-2 text-sm text-slate-700">
                  {car.transmission}
                </td>
                <td className="px-6 py-2 text-sm text-slate-700">
                  {car.climate || '—'}
                </td>
                <td className="px-6 py-2 text-sm text-slate-700">
                  {car.fuelType || car.fuelPolicy || '—'}
                </td>
                <td className="px-6 py-2 text-sm text-slate-700">
                  {car.kilometers || '—'}
                </td>
                <td className="px-6 py-2 text-sm font-medium text-slate-800">
                  {formatCurrency(car.amount || 0, 'EUR')}
                </td>
                <td className="px-6 py-2">
                  <CarActionButtons
                    car={car}
                    onEdit={onEdit}
                    onView={onView}
                    onDelete={onDelete}
                  />
                </td>
              </motion.tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
