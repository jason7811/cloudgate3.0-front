'use client'

import { useState, forwardRef, useImperativeHandle } from 'react'

import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'

import { BaseCard } from '@/@brand/components'
import CustomTextField from '@/@core/components/mui/TextField'
import ProgressNavBox from '@/components/display/ProgressBox/ProgressNavBox'
import { SelectTwc } from '@/components/forms/SelectTwc'
import { KAKAO_MESSAGE_CONFIG } from '../shared/const'

// URL 입력 필드 스타일 래퍼 컴포넌트
const UrlInputStyle = ({ children }) => {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 2 }}>
      <Box sx={{ width: '140px', flexShrink: 0 }} />
      <Box sx={{ flex: 1 }} />
      <Box sx={{ flex: 1 }}>{children}</Box>
      <Box sx={{ width: '38px', flexShrink: 0 }} />
    </Box>
  )
}

const CounselStatusView = forwardRef((props, ref) => {
  const { initialData = {}, disabled = false } = props

  const [selectedNav, setSelectedNav] = useState(0)

  const [messages, setMessages] = useState(() => {
    // initialData.messages expected to be an object keyed by nav values (start, unavailable, ...)
    if (initialData.messages && typeof initialData.messages === 'object') return initialData.messages

    return {
      start: KAKAO_MESSAGE_CONFIG.defaultStartMessage
    }
  })

  const [buttons, setButtons] = useState(() => {
    return initialData.buttons && typeof initialData.buttons === 'object' ? initialData.buttons : {}
  })

  // 부모 컴포넌트에서 데이터 접근을 위한 ref 노출
  useImperativeHandle(ref, () => ({
    getMessages: () => messages,
    getButtons: () => buttons
  }))

  const handleNavClick = index => {
    setSelectedNav(index)
  }

  const handleMessageChange = (navValue, value) => {
    setMessages(prev => ({
      ...prev,
      [navValue]: value
    }))
  }

  const handleAddButton = navValue => {
    const currentButtons = buttons[navValue] || []

    if (currentButtons.length < 5) {
      setButtons(prev => ({
        ...prev,
        [navValue]: [
          ...currentButtons,
          {
            id: Date.now(),
            buttonType: '',
            buttonText: ''
          }
        ]
      }))
    }
  }

  const handleRemoveButton = (navValue, id) => {
    setButtons(prev => ({
      ...prev,
      [navValue]: (prev[navValue] || []).filter(button => button.id !== id)
    }))
  }

  const handleButtonChange = (navValue, id, field, value) => {
    setButtons(prev => ({
      ...prev,
      [navValue]: (prev[navValue] || []).map(button => (button.id === id ? { ...button, [field]: value } : button))
    }))
  }

  // 버튼 렌더링 헬퍼 함수
  const renderButtons = navValue => {
    const currentButtons = buttons[navValue] || []

    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
          <Button
            variant='tonal'
            color='primary'
            size='small'
            onClick={() => !disabled && handleAddButton(navValue)}
            disabled={disabled || currentButtons.length >= 5}
          >
            버튼 추가
          </Button>
        </Box>
        {currentButtons.map(button => (
          <Box key={button.id} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 2 }}>
              <Box sx={{ width: '140px', flexShrink: 0 }}>
                <SelectTwc
                  width='140px'
                  listData={{
                    id: `button-type-${button.id}`,
                    label: '버튼',
                    placeholder: '버튼 유형',
                    data: [
                      { id: 'web-link', name: '웹 링크' },
                      { id: 'app-link', name: '앱 링크' },
                      { id: 'bot-keyword', name: '봇 키워드' },
                      { id: 'message', name: '메시지 전달' }
                    ]
                  }}
                  value={button.buttonType}
                  callbackData={data =>
                    !disabled &&
                    handleButtonChange(navValue, button.id, 'buttonType', data[`button-type-${button.id}`] || '')
                  }
                />
              </Box>
              <Box sx={{ flex: 1 }}>
                <CustomTextField
                  fullWidth
                  labelText='버튼명'
                  value={button.buttonText}
                  onChange={e => {
                    if (disabled) return
                    const value = e.target.value

                    if (value.length <= 14) {
                      handleButtonChange(navValue, button.id, 'buttonText', value)
                    }
                  }}
                  placeholder='14자 이하'
                  maxLength={14}
                  disabled={disabled}
                />
              </Box>
              {button.buttonType === 'web-link' && (
                <Box sx={{ flex: 1 }}>
                  <CustomTextField
                    fullWidth
                    labelText='버튼 링크'
                    value={button.webMobileUrl || ''}
                    onChange={e => !disabled && handleButtonChange(navValue, button.id, 'webMobileUrl', e.target.value)}
                    placeholder='Mobile - http://'
                    disabled={disabled}
                  />
                </Box>
              )}
              {button.buttonType === 'app-link' && (
                <Box sx={{ flex: 1 }}>
                  <CustomTextField
                    fullWidth
                    labelText='버튼 링크'
                    value={button.webMobileUrl || ''}
                    onChange={e => !disabled && handleButtonChange(navValue, button.id, 'webMobileUrl', e.target.value)}
                    placeholder='Android - http://'
                    disabled={disabled}
                  />
                </Box>
              )}
              <IconButton onClick={() => !disabled && handleRemoveButton(navValue, button.id)} disabled={disabled}>
                <i className='tabler-trash' />
              </IconButton>
            </Box>
            {button.buttonType === 'web-link' && (
              <>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: -1 }}>
                  <UrlInputStyle>
                    <CustomTextField
                      fullWidth
                      value={button.pcUrl || ''}
                      onChange={e => !disabled && handleButtonChange(navValue, button.id, 'pcUrl', e.target.value)}
                      placeholder='PC - http://'
                      disabled={disabled}
                    />
                  </UrlInputStyle>
                  <UrlInputStyle>
                    <Typography variant='InputLabel' color='text.subtitle' sx={{ mt: -1 }}>
                      URL 앞에 http:// 또는 https://를 필수 입력
                    </Typography>
                  </UrlInputStyle>
                </Box>
              </>
            )}
            {button.buttonType === 'app-link' && (
              <>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: -1 }}>
                  <UrlInputStyle>
                    <CustomTextField
                      fullWidth
                      value={button.iosUrl || ''}
                      onChange={e => !disabled && handleButtonChange(navValue, button.id, 'iosUrl', e.target.value)}
                      placeholder='iOS - http://'
                      disabled={disabled}
                    />
                  </UrlInputStyle>
                  <UrlInputStyle>
                    <CustomTextField
                      fullWidth
                      value={button.mobileUrl || ''}
                      onChange={e => !disabled && handleButtonChange(navValue, button.id, 'mobileUrl', e.target.value)}
                      placeholder='Mobile - http://'
                      disabled={disabled}
                    />
                  </UrlInputStyle>
                  <UrlInputStyle>
                    <CustomTextField
                      fullWidth
                      value={button.pcUrl || ''}
                      onChange={e => !disabled && handleButtonChange(navValue, button.id, 'pcUrl', e.target.value)}
                      placeholder='PC - http://'
                      disabled={disabled}
                    />
                  </UrlInputStyle>
                  <UrlInputStyle>
                    <Typography variant='InputLabel' color='text.subtitle' sx={{ mt: -1 }}>
                      Android, iOS, 모바일 중 2가지 이상 필수
                    </Typography>
                  </UrlInputStyle>
                </Box>
              </>
            )}
          </Box>
        ))}
      </Box>
    )
  }

  // 선택된 항목에 따른 오른쪽 섹션 내용 렌더링
  const renderRightContent = () => {
    const selectedItem = KAKAO_MESSAGE_CONFIG.statusMenuList[selectedNav]
    const selectedValue = selectedItem?.value
    const currentMessage = messages[selectedValue] || ''

    const renderContent = (title, description) => (
      <Grid container direction='column' gap={6}>
        <div>
          <Typography variant='h6'>{title}</Typography>
          {description && (
            <>
              {description.map((desc, idx) => (
                <Typography key={idx} variant='body2'>
                  {desc}
                </Typography>
              ))}
            </>
          )}
        </div>
        <CustomTextField
          labelText={`${title} 메시지`}
          maxLength={200}
          value={currentMessage}
          onChange={e => {
            if (disabled) return
            handleMessageChange(selectedValue, e.target.value)
          }}
          fullWidth
          multiline
          minRows={4}
          maxRows={4}
          disabled={disabled}
        />
        {renderButtons(selectedValue)}
      </Grid>
    )

    switch (selectedValue) {
      case 'start':
        return renderContent('상담 시작 [ST]', [
          '・위탁사명 입력, 위탁사 저장 안내, 종료 방법 (국문 - !종료 / 영문 - !end) 안내는 필수입니다.',
          '・발신 프로필에 등록된 위탁사 명이 표시됩니다.'
        ])
      case 'unavailable':
        return renderContent('상담 불가 [S1]')
      case 'absent':
        return renderContent('상담 부재 [S2]')
      case 'no-response':
        return renderContent('무응답 종료 [S3]')
      case 'waiting':
        return renderContent('상담 대기 [S4]')
      case 'end':
        return renderContent('상담 종료 [ED]')
      case 'response-error':
        return renderContent('응답 실패 [ER]')
      default:
        return null
    }
  }

  return (
    <BaseCard fullWidth sx={{ minHeight: '494px' }}>
      <Grid container direction='row' sx={{ width: '100%' }}>
        {/* 왼쪽 섹션: ProgressNavBox */}
        <Grid size='auto' borderRight={1} borderColor='divider'>
          <ProgressNavBox
            items={KAKAO_MESSAGE_CONFIG.statusMenuList.map((item, index) => ({
              ...item,
              onClick: () => handleNavClick(index),
              textCount: (messages[item.value] || '').length
            }))}
            selectedIndex={selectedNav}
          />
        </Grid>

        {/* 오른쪽 섹션: 선택된 항목에 따른 내용 */}
        <Grid size={true} sx={{ flex: 1, padding: '24px' }}>
          {renderRightContent()}
        </Grid>
      </Grid>
    </BaseCard>
  )
})

CounselStatusView.displayName = 'CounselStatusView'

export default CounselStatusView
