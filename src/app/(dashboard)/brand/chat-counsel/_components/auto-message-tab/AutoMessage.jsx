import React, { useState, useMemo } from 'react'
import TabBox from '@/components/navigation/TabBox/TabBox'
import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import { BaseCard, BaseCardContent } from '@/@brand/components'
import CustomTextField from '@/@core/components/mui/TextField'
import TextCountLabel from '@/components/display/TextCountLabel/TextCountLabel'
import InfoTooltip from '@/components/display/InfoTooltip/InfoTooltip'
import { CHAT_MESSAGE_CONFIG } from '../shared/const'

const AUTO_MESSAGE_TAB_LIST = [
  {
    value: 'chat message',
    label: '톡 상담 자동 메시지'
  },
  { value: 'kakao message', label: '카카오톡 상담톡 자동 메시지' }
]

const MessageInput = ({
  name,
  required = false,
  placeholder,
  maxLength = 200,
  value = '',
  onChange,
  tooltipContent
}) => {
  const currentLength = (value || '').length

  const handleChange = e => {
    const newValue = e.target.value
    // 최대 길이 제한
    if (maxLength && newValue.length <= maxLength) {
      onChange?.(e)
    } else if (!maxLength) {
      onChange?.(e)
    }
  }

  return (
    <Grid size={12}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <Typography variant='h6'>
          {name}
          {required && (
            <Typography component='span' color='error.main' ml={0.5}>
              *
            </Typography>
          )}
        </Typography>
        <InfoTooltip content={tooltipContent} />
      </Box>
      <Box sx={{ position: 'relative', width: '864px' }}>
        <CustomTextField
          value={value}
          onChange={handleChange}
          fullWidth
          multiline
          minRows={4}
          placeholder={placeholder}
        />
        {maxLength && <TextCountLabel value={currentLength} limit={maxLength} />}
      </Box>
    </Grid>
  )
}

function AutoMessage() {
  const [activeTab, setActiveTab] = useState('chat message')
  const [messageValues, setMessageValues] = useState({})

  const handleTabChange = event => {
    if (event.callbackType === 'tab') {
      setActiveTab(event.data)
    }
  }

  const handleMessageChange = (index, e) => {
    setMessageValues(prev => ({
      ...prev,
      [index]: e.target.value
    }))
  }

  // 필수 필드 검증
  const isSaveDisabled = useMemo(() => {
    if (activeTab !== 'chat message') return false

    return CHAT_MESSAGE_CONFIG.inputs.some((input, index) => {
      if (input.required) {
        const value = messageValues[index] || ''
        return value.trim() === ''
      }
      return false
    })
  }, [activeTab, messageValues])

  const handleSave = () => {
    // 저장 로직
    console.log('저장:', messageValues)
  }

  // 탭에 따른 컨텐츠 렌더링
  const renderTabContent = () => {
    switch (activeTab) {
      case 'chat message':
        return (
          <Grid container spacing={6}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Typography variant='h6'>{CHAT_MESSAGE_CONFIG.title}</Typography>
              <Typography variant='body2'>{CHAT_MESSAGE_CONFIG.description}</Typography>
            </Box>
            <Grid size={12} border={1} borderColor='customColors.inputBorder' borderRadius='6px' sx={{ p: 6 }}>
              {CHAT_MESSAGE_CONFIG.inputs.map((input, index) => (
                <MessageInput
                  key={index}
                  name={input.name}
                  required={input.required}
                  placeholder={input.placeholder}
                  maxLength={input.maxLength}
                  value={messageValues[index] || ''}
                  onChange={e => handleMessageChange(index, e)}
                  tooltipContent={input.tooltipContent}
                />
              ))}
            </Grid>
          </Grid>
        )
      case 'kakao message':
        return <div>카카오톡 상담톡 자동 메시지 컨텐츠</div>
      default:
        return null
    }
  }

  return (
    <Grid container direction='column' spacing={6}>
      <Grid size={12}>
        <BaseCard>
          <TabBox
            tabList={AUTO_MESSAGE_TAB_LIST}
            callbackEvent={handleTabChange}
            activeTab={activeTab}
            marginBottom={4}
            sx={{ px: '30px', py: '15px' }}
          />
          <Grid size={12} borderTop={1} borderColor='divider'>
            <BaseCardContent>{renderTabContent()}</BaseCardContent>
          </Grid>
        </BaseCard>
      </Grid>
      {activeTab === 'chat message' && (
        <Grid size={12}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button variant='contained' color='primary' onClick={handleSave} disabled={isSaveDisabled}>
              저장
            </Button>
          </Box>
        </Grid>
      )}
    </Grid>
  )
}

export default AutoMessage
