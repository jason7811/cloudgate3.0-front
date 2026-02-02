import { createSlice } from '@reduxjs/toolkit'

export const authStateSlice = createSlice({
  name: 'authState',
  initialState: {
    info: null, // 'expired' | 'conflict' | null
    loading: true // 로딩 상태 (초기 인증 확인 중)
  },
  reducers: {
    authState: (state, action) => {
      state.info = action.payload
    },
    setLoading: (state, action) => {
      state.loading = action.payload
    }
  }
})

export const { authState, setLoading } = authStateSlice.actions

export default authStateSlice.reducer

/**
 * 세션 만료 시
 * dispatch(authState('expired'))
 *
 * 중복 로그인 시
 * dispatch(authState('conflict'))
 *
 * 로딩 상태 설정
 * dispatch(setLoading(true))
 */
