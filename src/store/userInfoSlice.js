// src/store/userInfo.js
import { createSlice } from '@reduxjs/toolkit'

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
    }
  }
})

export const { userInfo } = userInfoSlice.actions
export default userInfoSlice.reducer
