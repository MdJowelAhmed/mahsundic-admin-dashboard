export type ApiSuccess<T> = {
  success: true
  message?: string
  data?: T
  pagination?: {
    page: number
    limit: number
    totalPage: number
    total: number
  }
}

export type ApiFailure = {
  success?: false
  message?: string
  errorMessages?: Array<{ path?: string; message?: string }>
}

export class ApiError extends Error {
  status: number
  details?: ApiFailure

  constructor(message: string, status: number, details?: ApiFailure) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}
