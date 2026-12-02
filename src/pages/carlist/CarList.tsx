
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, Info } from 'lucide-react'
import { SearchInput } from '@/components/common/SearchInput'
import { Pagination } from '@/components/common/Pagination'
import { CarFilterDropdown } from './components/CarFilterDropdown'
import { CarTable } from './components/CarTable'
import { ViewCarDetailsModal } from './components/ViewCarDetailsModal'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  setFilters,
  setPage,
  setLimit,
  deleteCar,
  setCars,
  setLoading,
} from '@/redux/slices/carSlice'
import { carService } from '@/services'
import { ApiError } from '@/lib/api/types'
import {
  selectPaginatedRoleBasedCars,
  selectRoleBasedCarsCount,
  selectRoleBasedTotalPages,
} from '@/redux/selectors/roleBasedSelectors'
import { useUrlString, useUrlNumber } from '@/hooks/useUrlState'
import { useIsBusiness } from '@/hooks/useRoleBasedData'
import { toast } from '@/utils/toast'
import type { Car, CarClass } from '@/types'

export default function CarList() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  // Modal state
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [selectedCar, setSelectedCar] = useState<Car | null>(null)

  // Confirmation dialog state
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [carToDelete, setCarToDelete] = useState<Car | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // URL state management
  const [searchQuery, setSearchQuery] = useUrlString('search', '')
  const [carClassFilter, setCarClassFilter] = useUrlString('carClass', 'all')
  const [currentPage, setCurrentPage] = useUrlNumber('page', 1)
  const [itemsPerPage, setItemsPerPage] = useUrlNumber('limit', 10)

  // Redux state with role-based filtering
  const paginatedData = useAppSelector(selectPaginatedRoleBasedCars)
  const totalFilteredCount = useAppSelector(selectRoleBasedCarsCount)
  const totalPages = useAppSelector(selectRoleBasedTotalPages)
  const { pagination } = useAppSelector((state) => state.cars)
  const isBusiness = useIsBusiness()
  const { user } = useAppSelector((state) => state.auth)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      dispatch(setLoading(true))
      try {
        const result = await carService.list({
          page: 1,
          limit: 100,
          search: searchQuery || undefined,
        })
        if (!cancelled) dispatch(setCars(result.items))
      } catch (error) {
        if (!cancelled) {
          toast({
            title: 'Failed to load cars',
            description:
              error instanceof ApiError ? error.message : 'Please try again.',
            variant: 'destructive',
          })
        }
      } finally {
        if (!cancelled) dispatch(setLoading(false))
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [dispatch, searchQuery])

  // Sync URL state with Redux filters
  useEffect(() => {
    dispatch(
      setFilters({
        search: searchQuery,
        carClass: carClassFilter as CarClass | 'all',
      })
    )
  }, [searchQuery, carClassFilter, dispatch])

  // Sync URL pagination with Redux
  useEffect(() => {
    dispatch(setPage(currentPage))
  }, [currentPage, dispatch])

  useEffect(() => {
    dispatch(setLimit(itemsPerPage))
  }, [itemsPerPage, dispatch])

  // Note: paginatedData and totalPages now come from role-based selectors

  // Handlers
  const handleEdit = (car: Car) => {
    navigate(`/cars/edit/${car.id}`)
  }

  const handleView = (car: Car) => {
    setSelectedCar(car)
    setIsViewModalOpen(true)
  }

  const handleDelete = (car: Car) => {
    setCarToDelete(car)
    setIsConfirmOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!carToDelete) return

    setIsDeleting(true)
    try {
      await carService.remove(carToDelete.id)
      dispatch(deleteCar(carToDelete.id))
      toast({
        variant: 'success',
        title: 'Car Deleted',
        description: `${carToDelete.name} has been deleted successfully.`,
      })
      setIsConfirmOpen(false)
      setCarToDelete(null)
    } catch (error) {
      toast({
        title: 'Error',
        description:
          error instanceof ApiError
            ? error.message
            : 'Failed to delete car. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setIsDeleting(false)
    }
  }

  const handleAddNew = () => {
    navigate('/cars/add-car')
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const handleItemsPerPageChange = (limit: number) => {
    setItemsPerPage(limit)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Role Indicator for Business Users */}
      {isBusiness && user && (
        <Alert className="bg-blue-50 border-blue-200">
          <Info className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            You are viewing cars from <strong>{user.businessName}</strong>. You can only see and manage cars that belong to your business.
          </AlertDescription>
        </Alert>
      )}

      <Card className="bg-white border-0 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between pb-6">
          <CardTitle className="text-xl font-bold text-slate-800">
            Car List
          </CardTitle>
          <div className="flex items-center gap-3">
            {/* Search Input */}
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search Car name & Transmission"
              className="w-[300px]"
            />

            {/* Filter Dropdown */}
            <CarFilterDropdown
              value={carClassFilter as CarClass | 'all'}
              onChange={setCarClassFilter}
            />

            {/* Add New Car Button */}
            <Button
              onClick={handleAddNew}
              className="bg-primary-foreground hover:bg-blue-700 text-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add New Car
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {/* Table */}
          <CarTable
            cars={paginatedData}
            onEdit={handleEdit}
            onView={handleView}
            onDelete={handleDelete}
          />

          {/* Pagination */}
          <div className="px-6 py-4 border-t border-gray-100">
            <Pagination
              currentPage={pagination.page}
              totalPages={totalPages}
              totalItems={totalFilteredCount}
              itemsPerPage={pagination.limit}
              onPageChange={handlePageChange}
              onItemsPerPageChange={handleItemsPerPageChange}
            />
          </div>
        </CardContent>
      </Card>

      {/* View Car Details Modal */}
      <ViewCarDetailsModal
        open={isViewModalOpen}
        onClose={() => {
          setIsViewModalOpen(false)
          setSelectedCar(null)
        }}
        car={selectedCar}
      />

      {/* Confirmation Dialog */}
      <ConfirmDialog
        open={isConfirmOpen}
        onClose={() => {
          setIsConfirmOpen(false)
          setCarToDelete(null)
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Car"
        description={`Are you sure you want to delete "${carToDelete?.name}"? This action cannot be undone.`}
        confirmText="Delete Car"
        variant="danger"
        isLoading={isDeleting}
      />
    </motion.div>
  )
}
