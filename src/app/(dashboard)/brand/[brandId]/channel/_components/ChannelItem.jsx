import { Box, Typography, Button } from '@mui/material'
import Image from 'next/image'

const ChannelItem = ({
  icon,
  title,
  linkedDate,
  isLinked = false,
  status = 'none', // 'none' | 'pending' | 'rejected' (카카오 알림톡용)
  channelType, // 'webchat' | 'kakao_counsel' | 'kakao_alarm' | 'naver_talk' | 'email'
  isEnabled, // 웹챗/챗봇용: 사용/사용 안 함
  onLinkClick,
  onDetailClick,
  onGuideClick,
  hasNext = false
}) => {
  // 상태 텍스트
  const getStatusText = () => {
    // 웹챗/챗봇: 사용 안 함 상태 표시
    if (channelType === 'webchat' && isLinked && isEnabled === false) {
      return '(사용 안 함)'
    }
    // 카카오 알림톡: 연동 요청 중, 반려 상태 표시
    if (channelType === 'kakao_alarm') {
      if (status === 'pending') return '(연동 요청 중)'
      if (status === 'rejected') return '(반려)'
    }
    return null
  }

  const statusText = getStatusText()
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        ...(hasNext && { borderBottom: '1px solid #E0E0E0' }),
        height: '62px'
      }}
    >
      {/* 왼쪽 정렬: 아이콘 - 타이포그래피 - 버튼 */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {/* 아이콘 */}
        {icon && <Image src={icon} alt={title} width={30} height={30} />}

        {/* 타이포그래피 (제목, 연동일 세로 배치) */}
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant='body1Medium' color='text.primary'>
              {title}
            </Typography>
            {statusText && (
              <Typography variant='body1Medium' color={status === 'rejected' ? 'error.main' : 'text.primary'}>
                {statusText}
              </Typography>
            )}
          </Box>
          {isLinked && linkedDate && (
            <Typography variant='body2' color='text.secondary'>
              연동일: {linkedDate}
            </Typography>
          )}
        </Box>
      </Box>

      {/* 오른쪽 정렬: 상세/연동, 이용가이드 버튼 */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {isLinked ? (
          <Button variant='tonal' color='primary' size='small' onClick={onDetailClick}>
            상세
          </Button>
        ) : (
          <Button variant='contained' color='primary' size='small' onClick={onLinkClick}>
            연동
          </Button>
        )}
        <Button variant='outlined' color='secondary' size='small' onClick={onGuideClick}>
          이용가이드
        </Button>
      </Box>
    </Box>
  )
}

export default ChannelItem
