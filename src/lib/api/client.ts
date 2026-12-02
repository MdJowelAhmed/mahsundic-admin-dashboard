import { ApiError, type ApiFailure, type ApiSuccess } from './types'

const BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1'
).replace(/\/$/, '')

const TOKEN_KEY = 'token'
const REFRESH_KEY = 'refreshToken'
const RESET_TOKEN_KEY = 'resetToken'

export const tokenStore = {
  getAccess: () => localStorage.getItem(TOKEN_KEY),
  setAccess: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  getRefresh: () => localStorage.getItem(REFRESH_KEY),
  setRefresh: (token: string) => localStorage.setItem(REFRESH_KEY, token),
  getReset: () => sessionStorage.getItem(RESET_TOKEN_KEY),
  setReset: (token: string) => sessionStorage.setItem(RESET_TOKEN_KEY, token),
  clearReset: () => sessionStorage.removeItem(RESET_TOKEN_KEY),
  clearAuth: () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(REFRESH_KEY)
    localStorage.removeItem('user')
  },
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'
  body?: unknown
  formData?: FormData
  auth?: boolean
  /** Use reset-password token instead of access JWT */
  resetAuth?: boolean
  headers?: Record<string, string>
  signal?: AbortSignal
}

async function parseBody(res: Response): Promise<unknown> {
  const text = await res.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

function extractMessage(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== 'object') return fallback
  const data = payload as ApiFailure & { error?: string }
  if (typeof data.message === 'string' && data.message.trim()) return data.message
  if (typeof data.error === 'string' && data.error.trim()) return data.error
  const first = data.errorMessages?.[0]?.message
  if (first) return first
  return fallback
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<ApiSuccess<T>> {
  const {
    method = 'GET',
    body,
    formData,
    auth = true,
    resetAuth = false,
    headers = {},
    signal,
  } = options

  const url = path.startsWith('http')
    ? path
    : `${BASE_URL}${path.startsWith('/') ? path : `/${path}`}`

  const finalHeaders: Record<string, string> = { ...headers }

  if (auth || resetAuth) {
    const token = resetAuth ? tokenStore.getReset() : tokenStore.getAccess()
    if (token) {
      finalHeaders.Authorization = `Bearer ${token}`
    }
  }

  let requestBody: BodyInit | undefined
  if (formData) {
    requestBody = formData
  } else if (body !== undefined) {
    finalHeaders['Content-Type'] = 'application/json'
    requestBody = JSON.stringify(body)
  }

  const res = await fetch(url, {
    method,
    headers: finalHeaders,
    body: requestBody,
    signal,
  })

  const payload = await parseBody(res)

  if (!res.ok) {
    throw new ApiError(
      extractMessage(payload, `Request failed (${res.status})`),
      res.status,
      (payload as ApiFailure) || undefined
    )
  }

  // Some endpoints return success without a data envelope edge-case
  if (payload && typeof payload === 'object' && 'success' in (payload as object)) {
    const typed = payload as ApiSuccess<T> | ApiFailure
    if ('success' in typed && typed.success === false) {
      throw new ApiError(
        extractMessage(payload, 'Request failed'),
        res.status,
        payload as ApiFailure
      )
    }
    return typed as ApiSuccess<T>
  }

  return {
    success: true,
    data: payload as T,
  }
}

export const api = {
  get: <T>(path: string, opts?: Omit<RequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, { ...opts, method: 'GET' }),
  post: <T>(
    path: string,
    body?: unknown,
    opts?: Omit<RequestOptions, 'method' | 'body'>
  ) => apiRequest<T>(path, { ...opts, method: 'POST', body }),
  patch: <T>(
    path: string,
    body?: unknown,
    opts?: Omit<RequestOptions, 'method' | 'body'>
  ) => apiRequest<T>(path, { ...opts, method: 'PATCH', body }),
  put: <T>(
    path: string,
    body?: unknown,
    opts?: Omit<RequestOptions, 'method' | 'body'>
  ) => apiRequest<T>(path, { ...opts, method: 'PUT', body }),
  delete: <T>(path: string, opts?: Omit<RequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, { ...opts, method: 'DELETE' }),
  postForm: <T>(
    path: string,
    formData: FormData,
    opts?: Omit<RequestOptions, 'method' | 'formData' | 'body'>
  ) => apiRequest<T>(path, { ...opts, method: 'POST', formData }),
  patchForm: <T>(
    path: string,
    formData: FormData,
    opts?: Omit<RequestOptions, 'method' | 'formData' | 'body'>
  ) => apiRequest<T>(path, { ...opts, method: 'PATCH', formData }),
}
