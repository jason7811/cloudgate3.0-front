// src/store/userInfo.js
import { createSlice } from '@reduxjs/toolkit'

/** API 응답 workingStatus를 Redux 저장용 { code, desc } 형식으로 통일 */
export const normalizeStatus = payload => {
  if (!payload) return null
  if (typeof payload === 'object' && payload !== null && payload.code)
    return { code: payload.code, desc: payload.desc ?? null }
  if (typeof payload === 'string') return { code: payload, desc: null }
  return null
}

// 빈 사용자 정보 템플릿
const emptyUser = {
  id: null,
  agentId: null,
  user_name: '',
  display_name: '',
  email: '',
  phone: '',
  ai_use: null,
  user_use: null,
  status: null,
  role: null,
  create_date: null
}

export const userInfoSlice = createSlice({
  name: 'userInfo',
  initialState: {
    info: emptyUser
  },
  reducers: {
    userInfo: (state, action) => {
      state.info = action.payload || emptyUser
    },
    setUserStatus: (state, action) => {
      state.info.status = action.payload
    }
  }
})

export const { userInfo, setUserStatus } = userInfoSlice.actions
export default userInfoSlice.reducer
