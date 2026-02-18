'use client'

import { useState, useRef } from 'react'
import { BaseCard } from '@/@brand/components'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid2'
import { SelectTwc } from '@/components/forms/SelectTwc'
import RadioGroup from '@mui/material/RadioGroup'
import Radio from '@mui/material/Radio'
import StyledRadioBox from '@/components/forms/RadioBox/styled/styledRadioBox'
import CustomTextField from '@/@core/components/mui/TextField'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import TextCountLabel from '@/components/display/TextCountLabel/TextCountLabel'
import { Controller, useForm } from 'react-hook-form'
import SMSTemplateDialog from './_components/SMSTemplateDialog'

const TabIcon = ({ icon, iconSrc, label, isSelected, onClick }) => {
  return (
    <Box
      onClick={onClick}
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '10px',
        cursor: onClick ? 'pointer' : 'default',
        ...(!isSelected && {
          '&:hover > *:first-child': {
            backgroundColor: 'customColors.outlineBorder'
          },
          '&:hover > *:last-child': {
            fontWeight: 600
          }
        })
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
          borderRadius: '6px',
          ...(isSelected && { boxShadow: '0px 2px 6px 0px rgba(0,0,0,0.15)' })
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

/** SMS/LMS 바이트 계산 (EUC-KR 기준: 영문/숫자 1바이트, 한글 2바이트) */
const getByteLength = str => {
  if (!str) return 0
  let bytes = 0
  for (let i = 0; i < str.length; i++) {
    bytes += str.charCodeAt(i) < 128 ? 1 : 2
  }
  return bytes
}

const SMS_BYTE_LIMIT = 90
const LMS_BYTE_LIMIT = 2000

export default function MessageSendPage() {
  const [selectedTab, setSelectedTab] = useState(TAB_VALUES.SMS)
  const [branchName, setBranchName] = useState('all')
  const [sendMessageType, setSendMessageType] = useState('direct')
  const [senderNumber, setSenderNumber] = useState('010-1234-1234')
  const [optOutNumber, setOptOutNumber] = useState('080-123-1234')
  const [recipients, setRecipients] = useState('')
  const [isAgree, setIsAgree] = useState(false)
  const handleTabClick = value => () => setSelectedTab(value)
  const [open, setOpen] = useState(false)
  const [attachedImages, setAttachedImages] = useState([])
  const fileInputRef = useRef(null)
  const handleOpen = () => setOpen(true)
  const handleClose = () => setOpen(false)
  const handleBranchNameChange = value => setBranchName(value)

  const handleImageAttachClick = () => {
    fileInputRef.current?.click()
  }
  const handleImageFileChange = e => {
    const files = e.target.files ? Array.from(e.target.files) : []
    if (!files.length) return
    const newItems = files.map(file => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      file,
      preview: URL.createObjectURL(file)
    }))
    setAttachedImages(prev => [...prev, ...newItems])
    e.target.value = ''
  }
  const removeAttachedImage = id => {
    setAttachedImages(prev => {
      const item = prev.find(p => p.id === id)
      if (item?.preview) URL.revokeObjectURL(item.preview)
      return prev.filter(p => p.id !== id)
    })
  }

  const { control, watch } = useForm({
    defaultValues: {
      message: ''
    }
  })

  const messageValue = watch('message')
  const byteLength = getByteLength(messageValue || '')
  const hasImages = attachedImages.length > 0
  const isLMS = !hasImages && byteLength > SMS_BYTE_LIMIT
  const messageLabel = hasImages ? 'MMS' : isLMS ? 'LMS' : 'SMS'
  const messageLimit = messageLabel === 'LMS' ? LMS_BYTE_LIMIT : SMS_BYTE_LIMIT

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
                value={recipients}
                onChange={e => setRecipients(e.target.value)}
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
              <input
                ref={fileInputRef}
                type='file'
                accept='image/*'
                multiple
                style={{ display: 'none' }}
                onChange={handleImageFileChange}
              />
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  height: '627px'
                }}
              >
                <Box sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
                  {/* 테두리 박스: 그 안에 인풋 영역(이미지+텍스트)이 세로 full */}
                  <Box
                    sx={{
                      flex: 1,
                      minHeight: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      border: '1px solid var(--mui-palette-divider)',
                      borderRadius: '6px',
                      overflow: 'hidden'
                    }}
                  >
                    <Controller
                      name='message'
                      control={control}
                      render={({ field }) => (
                        <>
                          {/* 인풋 영역: 상단 이미지(있을 때) + 텍스트 인풋(세로 full), 스크롤 가능 */}
                          <Box
                            sx={{
                              flex: 1,
                              minHeight: 0,
                              display: 'flex',
                              flexDirection: 'column',
                              p: 2,
                              overflow: 'auto'
                            }}
                          >
                            {attachedImages.length > 0 && (
                              <Box
                                sx={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '10px',
                                  mb: '10px',
                                  flexShrink: 0
                                }}
                              >
                                {attachedImages.map(({ id, preview }) => (
                                  <Box
                                    key={id}
                                    sx={{
                                      position: 'relative',
                                      maxWidth: 388,
                                      flexShrink: 0
                                    }}
                                  >
                                    <Box
                                      component='img'
                                      src={preview}
                                      alt='첨부'
                                      sx={{
                                        width: '100%',
                                        maxWidth: 388,
                                        height: 'auto',
                                        display: 'block',
                                        borderRadius: 1,
                                        objectFit: 'contain',
                                        backgroundColor: 'action.hover'
                                      }}
                                    />
                                    <Box
                                      onClick={() => removeAttachedImage(id)}
                                      sx={{
                                        position: 'absolute',
                                        top: 8,
                                        right: 8,
                                        width: 30,
                                        height: 30,
                                        borderRadius: '6px',
                                        backgroundColor: 'customColors.paperBg',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        cursor: 'pointer',
                                        color: 'secondary.main',
                                        '&:hover': { backgroundColor: 'customColors.chatBg' }
                                      }}
                                    >
                                      <i className='tabler-trash' style={{ fontSize: 20 }} />
                                    </Box>
                                  </Box>
                                ))}
                              </Box>
                            )}
                            <TextField
                              {...field}
                              fullWidth
                              multiline
                              variant='standard'
                              placeholder={`메시지를 입력하세요,\n90byte 초과 시 LMS로 자동 전환되고,\n이미지 첨부 시 MMS로 자동 전환됩니다.`}
                              InputProps={{ disableUnderline: true }}
                              sx={{
                                flexShrink: 0,
                                minHeight: 70,
                                '& .MuiInputBase-root': {
                                  border: 'none',
                                  padding: '0px 6px',
                                  minHeight: 100,
                                  alignItems: 'flex-start'
                                },
                                '& textarea': { minHeight: '100px !important' }
                              }}
                            />
                          </Box>
                        </>
                      )}
                    />
                  </Box>
                  <Box sx={{ py: 1, flexShrink: 0 }}>
                    <TextCountLabel label={messageLabel} value={byteLength} limit={messageLimit} unit=' byte' />
                  </Box>
                </Box>
                <div className='flex flex-col gap-4 align-center justify-center'>
                  <Button variant='contained' color='primary' fullWidth>
                    보내기
                  </Button>
                  <div className='flex align-center justify-center gap-2'>
                    <Button
                      variant='tonal'
                      color='primary'
                      size='small'
                      startIcon={<i className='tabler-bookmark' />}
                      onClick={handleOpen}
                    >
                      템플릿 선택
                    </Button>
                    <Button
                      variant='tonal'
                      color='primary'
                      size='small'
                      startIcon={<i className='tabler-photo' />}
                      onClick={handleImageAttachClick}
                    >
                      이미지 첨부
                    </Button>
                  </div>
                </div>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </BaseCard>
      <SMSTemplateDialog open={open} onClose={handleClose} />
    </Box>
  )
}
