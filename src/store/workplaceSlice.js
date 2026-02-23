// store/workplaceSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'

const initialState = {
  authority: {
    accountId: null,
    brandInfos: [],
    menus: {},
    workplace: {}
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
    // /api/v1/my/menus 응답 저장 (Navigation에서 dispatch)
    setAgentAuthority(state, action) {
      state.authority = action.payload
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

export const { setAgentAuthority, setBrandInfoByIdAndKey } = workplaceSlice.actions

export default workplaceSlice.reducer
