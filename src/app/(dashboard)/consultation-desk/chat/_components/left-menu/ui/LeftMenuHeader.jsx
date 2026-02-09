'use client'

import { useState, useEffect, useRef } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Box } from '@mui/material'
import Button from '@mui/material/Button'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import BrandSelectCustom from './BrandSelectCustom'
import api from '@/api/deskApi'
import { setUserStatus, normalizeStatus } from '@/store/userInfoSlice'

// 메뉴 항목 → API workingStatus 코드 (기타 드롭다운용)
const MENU_STATUS_MAP = {
  회의중: 'IN_MEETING',
  식사중: 'EAT_OUT',
  타업무: 'OTHER_BUSINESS',
  휴식중: 'TAKE_BREAK'
}

const REST_CODES = ['IN_MEETING', 'EAT_OUT', 'OTHER_BUSINESS', 'TAKE_BREAK']
const isRestCode = code => code && REST_CODES.includes(code)

const LeftMenuHeader = ({ onBrandSelectChange, onActionButtonClick }) => {
  const dispatch = useDispatch()
  const brandInfosFromStore = useSelector(state => state.workplaceSlice?.authority?.brandInfos ?? null)
  const agentId = useSelector(state => state.userInfo?.info?.agentId)
  const statusFromRedux = useSelector(state => state.userInfo?.info?.status)
  // Redux에는 { code, desc } 형식으로 저장. 기존 문자열 저장 호환
  const statusCode = typeof statusFromRedux === 'string' ? statusFromRedux : statusFromRedux?.code
  const desc = typeof statusFromRedux === 'object' && statusFromRedux !== null ? statusFromRedux?.desc : undefined
  const [menuAnchorEl, setMenuAnchorEl] = useState(null)
  const [brandSelectValue, setBrandSelectValue] = useState([])
  const menuOpen = Boolean(menuAnchorEl)
  const isInitializedRef = useRef(false)

  // 페이지 첫 로드 시 브랜드 정보를 불러오면 전체 선택으로 초기화
  useEffect(() => {
    if (
      brandInfosFromStore &&
      Array.isArray(brandInfosFromStore) &&
      brandInfosFromStore.length > 0 &&
      !isInitializedRef.current
    ) {
      const allBrandIds = brandInfosFromStore.map(brand => String(brand.id))
      setBrandSelectValue(allBrandIds)
      // 부모 컴포넌트에도 초기값 전달
      onBrandSelectChange?.({ select: allBrandIds })
      isInitializedRef.current = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brandInfosFromStore])

  const handleButtonClick = async code => {
    if (!agentId || !code) return
    try {
      const response = await api.board().patchWorkingStatus({
        sendData: { workingStatus: code }
      })
      const payload = response?.data?.workingStatus
      const next = normalizeStatus(payload)
      if (next) dispatch(setUserStatus(next))
      onActionButtonClick?.()
    } catch (error) {
      console.error('workingStatus 업데이트 실패:', error)
    }
  }

  /**
   * 기타 탭 메뉴 열기/닫기 핸들러
   * @param {Event} event
   * @param {string} action - 'open' | 'close'
   */
  const handleMenuToggle = (event, action = 'close') => {
    if (action === 'open' && event) {
      setMenuAnchorEl(event.currentTarget)
    } else {
      setMenuAnchorEl(null)
    }
  }

  const handleMenuSelect = async value => {
    if (agentId && MENU_STATUS_MAP[value]) {
      try {
        const response = await api.board().patchWorkingStatus({
          sendData: {
            workingStatus: MENU_STATUS_MAP[value]
          }
        })
        const payload = response?.data?.workingStatus
        const next = normalizeStatus(payload)
        if (next) dispatch(setUserStatus(next))
      } catch (error) {
        console.error('workingStatus 업데이트 실패:', error)
      }
    }
    handleMenuToggle(null, 'close')
    onActionButtonClick?.()
  }

  // 브랜드 선택 변경 핸들러
  const handleBrandSelectChange = data => {
    if (data?.select) {
      const newValue = Array.isArray(data.select) ? data.select : []
      setBrandSelectValue(newValue)
      onBrandSelectChange?.(data)
    }
  }

  return (
    <Box
      borderBottom={1}
      borderColor='divider'
      sx={{
        width: '100%',
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '8px',
        p: '12px',
        py: '16px'
      }}
    >
      <Box sx={{ flexShrink: 0, width: '180px' }}>
        <BrandSelectCustom
          listData={{
            id: 'select',
            data: brandInfosFromStore
          }}
          value={brandSelectValue}
          useAll={true}
          callbackData={handleBrandSelectChange}
        />
      </Box>

      {/* 상담사 상태 탭 */}
      <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: '4px' }}>
        {/* 첫 번째 버튼: IN_COUNSELING */}
        <Button
          variant={statusCode === 'IN_COUNSELING' ? 'contained' : 'tonal'}
          color={statusCode === 'IN_COUNSELING' ? 'success' : 'secondary'}
          size='small'
          onClick={() => handleButtonClick('IN_COUNSELING')}
          sx={{
            width: statusCode === 'IN_COUNSELING' ? '80px' : '30px',
            minWidth: statusCode === 'IN_COUNSELING' ? '80px' : '30px',
            height: '30px',
            p: 0,
            borderRadius: '6px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          {statusCode === 'IN_COUNSELING' ? (
            (desc ?? '톡상담')
          ) : (
            <i
              className='tabler-message-circle'
              style={{ fontSize: '20px', color: 'var(--mui-palette-secondary-main)' }}
            />
          )}
        </Button>

        {/* 두 번째 버튼: PRE_COUNSELING */}
        <Button
          variant={statusCode === 'PRE_COUNSELING' ? 'contained' : 'tonal'}
          color={statusCode === 'PRE_COUNSELING' ? 'secondary' : 'secondary'}
          size='small'
          onClick={() => handleButtonClick('PRE_COUNSELING')}
          sx={{
            width: statusCode === 'PRE_COUNSELING' ? '80px' : '30px',
            minWidth: statusCode === 'PRE_COUNSELING' ? '80px' : '30px',
            height: '30px',
            p: 0,
            borderRadius: '6px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          {statusCode === 'PRE_COUNSELING' ? (
            (desc ?? '상담 준비')
          ) : (
            <i className='tabler-clock' style={{ fontSize: '20px', color: 'var(--mui-palette-secondary-main)' }} />
          )}
        </Button>

        {/* 세 번째: 기타 (IN_MEETING, EAT_OUT, OTHER_BUSINESS, TAKE_BREAK) - 버튼과 메뉴 둘 다 항상 렌더 */}
        {isRestCode(statusCode) ? (
          <Button
            variant='contained'
            color='warning'
            size='small'
            onClick={e => handleMenuToggle(e, 'open')}
            sx={{
              width: '80px',
              height: '30px',
              p: 0,
              borderRadius: '6px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            {desc ?? '기타'}
            <i
              className='tabler-chevron-down'
              style={{ fontSize: '16px', color: 'var(--mui-palette-warning-contrastText)' }}
            />
          </Button>
        ) : (
          <Button
            variant='tonal'
            color='secondary'
            size='small'
            onClick={e => handleMenuToggle(e, 'open')}
            sx={{
              width: '30px',
              minWidth: '30px',
              height: '30px',
              p: 0,
              borderRadius: '6px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center'
            }}
          >
            <i className='tabler-dots' style={{ fontSize: '20px', color: 'var(--mui-palette-secondary-main)' }} />
          </Button>
        )}
        <Menu
          anchorEl={menuAnchorEl}
          open={menuOpen}
          onClose={() => handleMenuToggle(null, 'close')}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'right'
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'right'
          }}
        >
          <MenuItem onClick={() => handleMenuSelect('회의중')}>회의중</MenuItem>
          <MenuItem onClick={() => handleMenuSelect('식사중')}>식사중</MenuItem>
          <MenuItem onClick={() => handleMenuSelect('타업무')}>타업무</MenuItem>
          <MenuItem onClick={() => handleMenuSelect('휴식중')}>휴식중</MenuItem>
        </Menu>
      </Box>
    </Box>
  )
}

export default LeftMenuHeader
