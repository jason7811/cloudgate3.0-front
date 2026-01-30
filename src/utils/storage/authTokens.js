// src/utils/authToken.ts
import jwtDecode from 'jwt-decode'

export const ACCESS_TOKEN_KEY = 'ACCESS_TOKEN'
export const REFRESH_TOKEN_KEY = 'REFRESH_TOKEN'

export function setTokens(token, refreshToken) {
  if (typeof window === 'undefined') return
  localStorage.setItem(ACCESS_TOKEN_KEY, token)
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
}

export function getAccessToken() {
  if (typeof window === 'undefined') return null

  return localStorage.getItem(ACCESS_TOKEN_KEY)
}

export function getRefreshToken() {
  if (typeof window === 'undefined') return null

  return localStorage.getItem(REFRESH_TOKEN_KEY)
}

export function parseLoginToken() {
  const token = getAccessToken()

  if (!token) return null

  try {
    return jwtDecode(token)
  } catch (e) {
    console.error('Failed to decode token', e)

    return null
  }
}
