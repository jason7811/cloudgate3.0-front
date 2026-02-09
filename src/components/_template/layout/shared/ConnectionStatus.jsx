'use client'

import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'
import { useSelector, useDispatch } from 'react-redux'
import { setUserStatus, normalizeStatus } from '@/store/userInfoSlice'
import api from '@/api/deskApi'

// 토글에서 전환 가능한 상태는 상담준비/상담중 뿐. IN_MEETING 등 4가지는 화면만 !isActive로 표시하고, 토글 시에만 API 호출 후 리덕스 갱신
function ConnectionStatus({ className, status }) {
  const dispatch = useDispatch()
  const theme = useTheme()
  // status: Redux에 저장된 { code, desc } 형식. (문자열로 올 수 있으면 code로 통일)
  const statusCode = typeof status === 'string' ? status : status?.code
  const isActive = statusCode === 'IN_COUNSELING'

  const handleToggle = async () => {
    const nextCode = isActive ? 'PRE_COUNSELING' : 'IN_COUNSELING'
    try {
      const response = await api.board().patchWorkingStatus({
        sendData: { workingStatus: nextCode }
      })
      const payload = response?.data?.workingStatus
      const next = normalizeStatus(payload)
      if (next) dispatch(setUserStatus(next))
    } catch (error) {
      console.error('workingStatus 업데이트 실패:', error)
    }
  }

  return (
    <Button
      variant='outlined'
      onClick={handleToggle}
      className={className}
      sx={{
        borderColor: theme.palette.divider,
        color: theme.palette.text.primary,
        ...theme.typography.ButtonSmall,
        padding: '9px 15px',

        boxSizing: 'border-box'
      }}
      startIcon={
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2
          }}
        >
          <Box
            sx={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              backgroundColor: isActive ? theme.palette.success.main : theme.palette.secondary.mainOpacity
            }}
          />
          <i
            className='tabler-message-circle-2'
            style={{
              fontSize: '16px',
              width: '16px',
              height: '16px'
            }}
          />
        </Box>
      }
    >
      <Typography variant='ButtonSmall'>채팅 상담</Typography>
    </Button>
  )
}

export default ConnectionStatus
