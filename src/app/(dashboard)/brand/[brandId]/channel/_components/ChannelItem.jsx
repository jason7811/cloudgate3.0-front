import { useState } from 'react'
import { Box, Typography, Button, Select, MenuItem } from '@mui/material'
import Image from 'next/image'
import CustomTextField from '@core/components/mui/TextField'

const ChannelItem = ({
  icon,
  title,
  linkedDate,
  isLinked = false,
  status = 'none', // 'none' | 'pending' | 'rejected'
  channelType, // 'webchat' | 'message' | 'kakao_counsel' | 'kakao_alarm' | 'naver_talk' | 'email'
  isEnabled, // 웹챗/챗봇용: 사용/사용 안 함
  emails = [], // 이메일 리스트
  onLinkClick,
  onDetailClick,
  onGuideClick,
  onAutoCloseClick, // 카카오 상담톡 자동 종료 설정 핸들러
  onNewEmailClick, // 이메일 신규 버튼 핸들러
  hasNext = false
}) => {
  // 이메일 선택 상태 (이메일 주소를 키로 사용)
  const getEmailValue = emailItem => {
    if (typeof emailItem === 'string') return emailItem
    return emailItem.email
  }

  const getEmailDisplayText = emailItem => {
    if (typeof emailItem === 'string') return emailItem
    return emailItem.alias ? `${emailItem.email} (${emailItem.alias})` : emailItem.email
  }

  const [selectedEmail, setSelectedEmail] = useState(emails.length > 0 ? getEmailValue(emails[0]) : '')
  // 상태 텍스트
  const getStatusText = () => {
    // 웹챗/챗봇: 사용 안 함 상태 표시
    if (channelType === 'webchat' && isLinked && isEnabled === false) {
      return '(사용 안 함)'
    } else if (channelType === 'webchat' && isLinked && isEnabled === true) {
      return '(사용 중)'
    }
    // 메시지, 카카오 알림톡: 연동 요청 중, 반려 상태 표시
    if ((channelType === 'message' || channelType === 'kakao_alarm') && !isLinked) {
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

      {/* 오른쪽 정렬: 버튼들 */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {isLinked ? (
          <>
            {/* 카카오톡 상담톡: 자동 종료 설정 버튼 */}
            {channelType === 'kakao_counsel' && (
              <Button variant='outlined' color='primary' size='small' onClick={onAutoCloseClick}>
                자동 종료 설정
              </Button>
            )}

            {/* 이메일: 이메일 입력창, 상세 버튼, 신규 버튼 */}
            {channelType === 'email' && (
              <>
                {emails.length > 1 ? (
                  <CustomTextField
                    select
                    size='small'
                    value={selectedEmail}
                    onChange={e => setSelectedEmail(e.target.value)}
                    placeholder={emails.length > 0 ? getEmailDisplayText(emails[0]) : ''}
                    sx={{
                      '& .MuiInputBase-root': {
                        height: '32px' // 원하는 높이로 조절
                      }
                    }}
                    SelectProps={{
                      renderValue: value => {
                        const emailItem = emails.find(e => getEmailValue(e) === value)
                        return emailItem ? getEmailDisplayText(emailItem) : value
                      }
                    }}
                  >
                    {emails.map((emailItem, index) => {
                      const emailValue = getEmailValue(emailItem)
                      const displayText = getEmailDisplayText(emailItem)
                      return (
                        <MenuItem key={index} value={emailValue}>
                          {displayText}
                        </MenuItem>
                      )
                    })}
                  </CustomTextField>
                ) : (
                  <CustomTextField
                    size='small'
                    value={emails.length > 0 ? getEmailDisplayText(emails[0]) : ''}
                    placeholder={emails.length > 0 ? getEmailDisplayText(emails[0]) : '이메일을 입력하세요'}
                    InputProps={{
                      readOnly: true
                    }}
                    sx={{
                      '& .MuiInputBase-root': {
                        height: '32px' // 원하는 높이로 조절
                      }
                    }}
                  />
                )}

                <Button
                  variant='outlined'
                  color='secondary'
                  size='small'
                  onClick={onDetailClick}
                  sx={{ minWidth: 'unset' }}
                >
                  상세
                </Button>
                <Button
                  variant='contained'
                  color='primary'
                  size='small'
                  onClick={onNewEmailClick}
                  sx={{ minWidth: 'unset' }}
                >
                  신규
                </Button>
              </>
            )}

            {/* 웹챗/챗봇, 메시지: 상세 버튼 */}
            {(channelType === 'webchat' || channelType === 'message') && (
              <Button variant='tonal' color='primary' size='small' onClick={onDetailClick} sx={{ minWidth: 'unset' }}>
                상세
              </Button>
            )}

            {/* 일반 채널: 상세 버튼 */}
            {channelType !== 'kakao_counsel' &&
              channelType !== 'email' &&
              channelType !== 'webchat' &&
              channelType !== 'message' && (
                <Button variant='tonal' color='primary' size='small' onClick={onDetailClick} sx={{ minWidth: 'unset' }}>
                  상세
                </Button>
              )}

            {/* 카카오톡 상담톡: 상세 버튼 */}
            {channelType === 'kakao_counsel' && (
              <Button variant='tonal' color='primary' size='small' onClick={onDetailClick} sx={{ minWidth: 'unset' }}>
                상세
              </Button>
            )}
          </>
        ) : (
          <Button variant='contained' color='primary' size='small' onClick={onLinkClick} sx={{ minWidth: 'unset' }}>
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
