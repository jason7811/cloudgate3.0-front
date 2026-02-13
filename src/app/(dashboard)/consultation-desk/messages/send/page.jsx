'use client'

import { useState } from 'react'
import { BaseCard } from '@/@brand/components'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid2'
import { SelectTwc } from '@/components/forms/SelectTwc'
import RadioGroup from '@mui/material/RadioGroup'
import Radio from '@mui/material/Radio'
import StyledRadioBox from '@/components/forms/RadioBox/styled/styledRadioBox'
import CustomTextField from '@/@core/components/mui/TextField'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import TextCountLabel from '@/components/display/TextCountLabel/TextCountLabel'

const TabIcon = ({ icon, iconSrc, label, isSelected, onClick }) => {
  return (
    <Box
      onClick={onClick}
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '10px',
        cursor: onClick ? 'pointer' : 'default'
      }}
    >
      <Box
        sx={{
          p: 2,
          width: 40,
          height: 40,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: isSelected ? 'primary.main' : 'action.focus',
          borderRadius: '6px'
        }}
      >
        {iconSrc ? (
          <Box
            component='img'
            src={iconSrc}
            alt=''
            sx={{
              width: 24,
              height: 24,
              objectFit: 'contain',
              ...(isSelected && { filter: 'brightness(0) invert(1)' })
            }}
          />
        ) : (
          <i
            className={icon}
            style={{
              fontSize: '24px',
              color: isSelected ? 'var(--mui-palette-primary-contrastText)' : 'var(--mui-palette-secondary-main)'
            }}
          />
        )}
      </Box>
      <Typography variant='h6' color={isSelected ? 'primary.main' : 'text.primary'}>
        {label}
      </Typography>
    </Box>
  )
}

const TAB_VALUES = { SMS: 'sms', KAKAO: 'kakao' }

export default function MessageSendPage() {
  const [selectedTab, setSelectedTab] = useState(TAB_VALUES.KAKAO)
  const [branchName, setBranchName] = useState('all')
  const [sendMessageType, setSendMessageType] = useState('direct')
  const [message, setMessage] = useState('')
  const [senderNumber, setSenderNumber] = useState('010-1234-1234')
  const [optOutNumber, setOptOutNumber] = useState('080-123-1234')
  const [isAgree, setIsAgree] = useState(false)
  const handleTabClick = value => () => setSelectedTab(value)

  const handleBranchNameChange = value => setBranchName(value)

  return (
    <Box>
      <BaseCard fullWidth>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'start',
            alignItems: 'center',
            py: '15px',
            px: '30px',
            gap: '30px',
            borderBottom: '1px solid var(--mui-palette-divider)'
          }}
        >
          <TabIcon
            icon='tabler-mail'
            label='SMS'
            value={TAB_VALUES.SMS}
            isSelected={selectedTab === TAB_VALUES.SMS}
            onClick={handleTabClick(TAB_VALUES.SMS)}
          />
          <TabIcon
            iconSrc='/images/icon/kakao_tonal_icon.svg'
            label='카카오톡 알림톡'
            value={TAB_VALUES.KAKAO}
            isSelected={selectedTab === TAB_VALUES.KAKAO}
            onClick={handleTabClick(TAB_VALUES.KAKAO)}
          />
        </Box>
        <Grid container direction='row'>
          <Grid size={6} p={6}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
              <SelectTwc
                listData={{ id: 'branchName', label: '지점명', data: [{ id: 'all', name: '전체' }] }}
                value={branchName}
                onChange={handleBranchNameChange}
              />
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Typography variant='InputLabel'>발송 타입</Typography>
                <RadioGroup
                  name='send-message-type-group'
                  value={sendMessageType}
                  onChange={e => setSendMessageType(e.target.value)}
                  sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
                >
                  {/* 직접 발송 옵션 */}
                  <StyledRadioBox
                    checked={sendMessageType === 'direct'}
                    padding='24px'
                    onClick={e => {
                      setSendMessageType('direct')
                    }}
                    sx={{ cursor: 'pointer' }}
                  >
                    <div className='flex items-start gap-2 w-full'>
                      <Radio value='direct' checked={sendMessageType === 'direct'} onClick={e => e.stopPropagation()} />
                      <div
                        className='flex-1 flex-col gap-1'
                        onClick={e => {
                          if (e.target === e.currentTarget) {
                            setSendMessageType('direct')
                          }
                        }}
                      >
                        <Typography variant='body1Medium' color='text.primary'>
                          직접
                        </Typography>
                      </div>
                    </div>
                  </StyledRadioBox>

                  {/* 대량 발송 옵션 */}
                  <StyledRadioBox
                    checked={sendMessageType === 'bulk'}
                    padding='24px'
                    onClick={e => {
                      setSendMessageType('bulk')
                    }}
                    sx={{ cursor: 'pointer' }}
                  >
                    <div className='flex items-start gap-2 w-full'>
                      <Radio value='bulk' checked={sendMessageType === 'bulk'} onClick={e => e.stopPropagation()} />
                      <div
                        className='flex-1 flex-col gap-1'
                        onClick={e => {
                          if (e.target === e.currentTarget) {
                            setSendMessageType('bulk')
                          }
                        }}
                      >
                        <Typography variant='body1Medium' color='text.primary'>
                          대량 (엑셀 파일)
                        </Typography>
                        <Typography variant='body2' color='text.subtitle'>
                          대량 발송 시 이미지를 포함한 메시지는 엑셀 파일이 아닌 입력창에 등록해 주시고, 입력창과 엑셀
                          파일에 메시지를 모두 등록하시면 엑셀 기준으로 발송되오니 유의하세요.
                        </Typography>
                      </div>
                    </div>
                  </StyledRadioBox>
                </RadioGroup>
              </Box>
              <CustomTextField
                label='발송 대상'
                placeholder={`휴대폰 번호를 콤마(,)로 구분해서 입력하세요.\n예) 01012345678, 01012345678`}
                value={message}
                onChange={e => setMessage(e.target.value)}
                fullWidth
                multiline
                rows={3}
              />
              <div className='flex flex-row gap-[10px]'>
                <SelectTwc
                  listData={{
                    id: 'sender-number',
                    label: '발신 번호',
                    data: [
                      { id: '010-1234-1234', name: '010-1234-1234' },
                      { id: '080-123-1234', name: '080-123-1234' }
                    ]
                  }}
                  value={senderNumber}
                  callbackData={res => setSenderNumber(res['sender-number'] ?? '')}
                  fullWidth
                />
                <SelectTwc
                  listData={{
                    id: 'opt-out-number',
                    label: '수신 거부',
                    data: [
                      { id: '080-123-1234', name: '080-123-1234' },
                      { id: '010-1234-1234', name: '010-1234-1234' }
                    ]
                  }}
                  value={optOutNumber}
                  callbackData={res => setOptOutNumber(res['opt-out-number'] ?? '')}
                  fullWidth
                />
              </div>
              <FormControlLabel
                control={<Checkbox checked={isAgree} onChange={e => setIsAgree(e.target.checked)} />}
                label='(광고) 문구 및 수신거부 표시'
              />
            </Box>
          </Grid>
          <Grid size={6}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, p: 6, pl: 0 }}>
              <Typography variant='InputLabel'>발송 메시지</Typography>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  p: 6,
                  border: '1px solid var(--mui-palette-divider)',
                  borderRadius: '6px',
                  height: '627px'
                }}
              >
                <div className='flex flex-col'>
                  <CustomTextField
                    placeholder={`메시지를 입력하세요,\n90byte 초과 시 LMS로 자동 전환되고,\n이미지 첨부 시 MMS로 자동 전환됩니다.`}
                    fullWidth
                    multiline
                    rows={17}
                  />
                  <TextCountLabel value={message.length} limit={1000} />
                </div>
                <div className='flex flex-col gap-4 align-center justify-center'>
                  <Button variant='contained' color='primary' fullWidth>
                    보내기
                  </Button>
                  <div className='flex align-center justify-center gap-2'>
                    <Button variant='tonal' color='primary' size='small' startIcon={<i className='tabler-bookmark' />}>
                      템플릿 선택
                    </Button>

                    <Button variant='tonal' color='primary' size='small' startIcon={<i className='tabler-photo' />}>
                      이미지 첨부
                    </Button>
                  </div>
                </div>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </BaseCard>
    </Box>
  )
}
