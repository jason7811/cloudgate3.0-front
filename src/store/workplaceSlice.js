// store/workplaceSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import secureLocalStorage from 'react-secure-storage'

const initialState = {
  authority: {
    accountId: null,
    brandInfos: [],
    menus: {},
    workplace: {}
  },
  userDetails: {
    workPlaceId: '',
    loginId: '',
    name: '',
    email: '',
    accountsType: '',
    accountId: null
  }
}

/**
 * Vuex actions.getMyMenu 대응
 */
export const getMyMenu = createAsyncThunk(
  'workplace/getMyMenu',
  async ({ http, catchCallback }, { rejectWithValue }) => {
    try {
      const rs = await http({
        method: 'GET',
        url: '/api/v1/my/menus'
      })

      const res = rs.data

      if (typeof window !== 'undefined' && res) {
        try {
          secureLocalStorage.setItem('agent-authority', JSON.stringify(res))
        } catch (e) {
          // fallback to localStorage if secure storage fails
          try {
            localStorage.setItem('agent-authority', JSON.stringify(res))
          } catch (_) {}
        }
      }

      return res
    } catch (e) {
      if (typeof catchCallback === 'function') {
        try {
          catchCallback()
        } catch (_) {}
      }

      return rejectWithValue(e)
    }
  }
)

const workplaceSlice = createSlice({
  name: 'workplace',
  initialState,
  reducers: {
    setAgentAuthority(state, action) {
      state.authority = action.payload
    },
    setUserDetails(state, action) {
      state.userDetails = action.payload
    },
    setBrandInfoByIdAndKey(state, action) {
      const { key, brandId, value } = action.payload
      const idx = state.authority.brandInfos.findIndex(brand => brand.id === brandId)

      if (idx === -1) return
      state.authority.brandInfos[idx][key] = value
    }
  },
  extraReducers: builder => {
    builder.addCase(getMyMenu.fulfilled, (state, action) => {
      state.authority = action.payload
    })
  }
})

export const { setAgentAuthority, setUserDetails, setBrandInfoByIdAndKey } = workplaceSlice.actions

export default workplaceSlice.reducer
