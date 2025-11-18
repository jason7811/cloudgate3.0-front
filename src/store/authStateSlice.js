import { createSlice } from '@reduxjs/toolkit'

export const authStateSlice = createSlice({
  name: 'authState',
  initialState: {
    tokenStatus: null
  },
  reducers: {
    authState: (state, action) => {
      state.info = action.payload
    }
  }
})

export const { authState } = authStateSlice.actions

export default authStateSlice.reducer

/**
 * 세션 만료 시
 * dispatch(authState('expired'))
 * 
 * 중복 로그인 시
 * dispatch(authState('conflict'))
 */