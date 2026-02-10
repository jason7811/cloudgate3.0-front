// ** Toolkit imports
import { configureStore } from '@reduxjs/toolkit'

// ** Reducers
import userInfo from './userInfoSlice'
import authState from './authStateSlice'
import calendarReducer from './calendar'
import workplaceSlice from './workplaceSlice'
import chatReducer from './chatSlice'
import leftMenuReducer from './leftMenuSlice'

export const store = configureStore({
  reducer: {
    userInfo,
    authState,
    calendarReducer,
    workplaceSlice,
    chat: chatReducer,
    leftMenu: leftMenuReducer
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: false // 객체 직렬화 체크 비활성화: 직렬화 불가능한 객체를 상태에 저장할 수 있게 됨
    })
})
