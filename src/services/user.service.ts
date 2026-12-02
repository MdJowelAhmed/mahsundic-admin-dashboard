import { api } from '@/lib/api/client'

export type BackendUser = {
  _id: string
  name?: string
  email: string
  role: string
  contact?: string
  image?: string
  city?: string
  country?: string
  residentialAddress?: string
  verified?: boolean
}

export const userService = {
  getProfile() {
    return api.get<BackendUser>('/user/profile')
  },

  updateProfile(payload: {
    name?: string
    contact?: string
    city?: string
    country?: string
    residentialAddress?: string
    imageFile?: File | null
  }) {
    const form = new FormData()
    const data: Record<string, string> = {}
    if (payload.name) data.name = payload.name
    if (payload.contact) data.contact = payload.contact
    if (payload.city) data.city = payload.city
    if (payload.country) data.country = payload.country
    if (payload.residentialAddress) {
      data.residentialAddress = payload.residentialAddress
    }
    form.append('data', JSON.stringify(data))
    if (payload.imageFile) {
      form.append('image', payload.imageFile)
    }
    return api.patchForm<BackendUser>('/user', form)
  },
}
