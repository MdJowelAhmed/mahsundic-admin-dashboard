import { api } from '@/lib/api/client'
import type { Car, CarClass } from '@/types'
import { resolveMediaUrl } from '@/utils/mediaUrl'

type BackendCar = {
  _id: string
  name: string
  class?: string
  doors?: number
  seats?: number
  suitcases?: number
  transmission?: string
  airCondition?: boolean
  fuelPolicy?: string
  kilometers?: number
  description?: string
  pricePerDay?: number
  carImages?: string[]
  rating?: number
  insurance?: string
  milegLimit?: number | string
  bookingStatus?: string
  location?: { coordinates?: number[] }
  user?: { _id?: string; name?: string; email?: string } | string
  createdAt?: string
  updatedAt?: string
}

const classMap: Record<string, CarClass> = {
  UpperClass: 'Upper Class',
  SmallCars: 'Small Cars',
  CompactClass: 'Compact Class',
  MiddleClass: 'Middle Class',
  PremiumClass: 'Premium Class',
  'Upper Class': 'Upper Class',
  'Small Cars': 'Small Cars',
  'Compact Class': 'Compact Class',
  'Middle Class': 'Middle Class',
  'Premium Class': 'Premium Class',
}

const reverseClassMap: Record<string, string> = {
  'Upper Class': 'UpperClass',
  'Small Cars': 'SmallCars',
  'Compact Class': 'CompactClass',
  'Middle Class': 'MiddleClass',
  'Premium Class': 'PremiumClass',
}

export function mapBackendCar(raw: BackendCar): Car {
  const images = (raw.carImages || []).map(resolveMediaUrl)
  const transmission =
    (raw.transmission || '').toLowerCase() === 'manual' ? 'Manual' : 'Automatic'
  const owner =
    raw.user && typeof raw.user === 'object'
      ? {
          name: raw.user.name || '',
          email: raw.user.email || '',
          phone: '',
        }
      : undefined

  return {
    id: String(raw._id),
    name: raw.name || 'Car',
    description: raw.description || '',
    image: images[0] || '',
    images,
    doors: Number(raw.doors) || 0,
    transmission,
    seats: Number(raw.seats) || 0,
    suitcases: raw.suitcases != null ? String(raw.suitcases) : undefined,
    fuelPolicy: (raw.fuelPolicy as Car['fuelPolicy']) || undefined,
    fuelType: (() => {
      const key = String(raw.fuelPolicy || '').toLowerCase()
      const map: Record<string, Car['fuelType']> = {
        petrol: 'Petrol',
        diesel: 'Diesel',
        electric: 'Electric',
        hybrid: 'Hybrid',
      }
      return map[key]
    })(),
    kilometers:
      raw.milegLimit === 0 || raw.milegLimit === '0'
        ? 'Unlimited Mileage'
        : raw.kilometers != null
          ? `${raw.kilometers}km`
          : undefined,
    climate: raw.airCondition ? 'Automatic' : 'Manual',
    amount: Number(raw.pricePerDay) || 0,
    priceDuration: 'per day',
    carClass: classMap[raw.class || ''] || 'Compact Class',
    insuranceCoverage: raw.insurance,
    owner,
    rating: raw.rating,
    businessId:
      raw.user && typeof raw.user === 'object'
        ? String(raw.user._id || '')
        : typeof raw.user === 'string'
          ? raw.user
          : undefined,
    createdAt: raw.createdAt || new Date().toISOString(),
    updatedAt: raw.updatedAt || raw.createdAt || new Date().toISOString(),
  }
}

/** Build multipart matching server parseCarPayload (flat body + carImages files). */
function buildCarForm(payload: {
  name: string
  carClass: string
  doors: number
  seats: number
  suitcases: string | number
  transmission: string
  airCondition: boolean
  fuelPolicy: string
  kilometers: number
  pricePerDay: number
  description?: string
  insurance?: string
  milegLimit?: number
  lat?: number
  lon?: number
}, images?: File[]) {
  const form = new FormData()
  form.append('name', payload.name)
  form.append(
    'class',
    reverseClassMap[payload.carClass] || payload.carClass || 'CompactClass'
  )
  form.append('doors', String(payload.doors))
  form.append('seats', String(payload.seats))
  form.append('suitcases', String(payload.suitcases))
  form.append(
    'transmission',
    payload.transmission.toLowerCase() === 'manual' ? 'manual' : 'automatic'
  )
  form.append('airCondition', String(payload.airCondition))
  form.append('fuelPolicy', payload.fuelPolicy || 'petrol')
  form.append('kilometers', String(payload.kilometers || 0))
  form.append('pricePerDay', String(payload.pricePerDay || 0))
  form.append('description', payload.description || '')
  form.append('insurance', payload.insurance || '')
  form.append('milegLimit', String(payload.milegLimit ?? 0))
  form.append(
    'location',
    JSON.stringify({
      lat: payload.lat ?? 23.8103,
      lon: payload.lon ?? 90.4125,
    })
  )
  ;(images || []).forEach((file) => form.append('carImages', file))
  return form
}

export const carService = {
  async list(params?: { page?: number; limit?: number; search?: string }) {
    const qs = new URLSearchParams()
    if (params?.page) qs.set('page', String(params.page))
    if (params?.limit) qs.set('limit', String(params.limit))
    if (params?.search) qs.set('searchTerm', params.search)
    const res = await api.get<BackendCar[]>(`/car?${qs.toString()}`, {
      auth: true,
    })
    const rows = Array.isArray(res.data) ? res.data : []
    return {
      items: rows.map(mapBackendCar),
      page: res.pagination?.page || 1,
      limit: res.pagination?.limit || params?.limit || 20,
      total: res.pagination?.total ?? rows.length,
      totalPages:
        res.pagination?.totalPage ||
        Math.ceil(
          (res.pagination?.total ?? rows.length) /
            (res.pagination?.limit || 20)
        ) ||
        1,
    }
  },

  async remove(id: string) {
    return api.delete(`/car/${id}`)
  },

  async create(
    payload: Parameters<typeof buildCarForm>[0],
    images?: File[]
  ) {
    const form = buildCarForm(payload, images)
    const res = await api.postForm<BackendCar>('/car', form)
    return res.data ? mapBackendCar(res.data) : null
  },

  async update(
    id: string,
    payload: Parameters<typeof buildCarForm>[0],
    images?: File[]
  ) {
    const form = buildCarForm(payload, images)
    const res = await api.patchForm<BackendCar>(`/car/${id}`, form)
    return res.data ? mapBackendCar(res.data) : null
  },
}
