import { api, tokenStore } from '@/lib/api/client'

export type LoginResult = {
  accessToken: string
  refreshToken: string
}

export const authService = {
  login(email: string, password: string) {
    return api.post<LoginResult>(
      '/auth/login',
      { email, password },
      { auth: false }
    )
  },

  forgotPassword(email: string) {
    return api.post('/auth/forgot-password', { email }, { auth: false })
  },

  verifyEmail(email: string, oneTimeCode: number) {
    return api.post<string | undefined>(
      '/auth/verify-email',
      { email, oneTimeCode },
      { auth: false }
    )
  },

  resendOtp(email: string) {
    return api.post('/auth/resend-otp', { email }, { auth: false })
  },

  resetPassword(newPassword: string, confirmPassword: string) {
    return api.post(
      '/auth/reset-password',
      { newPassword, confirmPassword },
      { auth: false, resetAuth: true }
    )
  },

  changePassword(
    currentPassword: string,
    newPassword: string,
    confirmPassword: string
  ) {
    return api.post('/auth/change-password', {
      currentPassword,
      newPassword,
      confirmPassword,
    })
  },

  refreshAccessToken(refreshToken: string) {
    return api.post<{ accessToken: string }>(
      '/auth/refresh-token',
      { token: refreshToken },
      { auth: false }
    )
  },

  persistTokens(accessToken: string, refreshToken?: string) {
    tokenStore.setAccess(accessToken)
    if (refreshToken) tokenStore.setRefresh(refreshToken)
  },
}
