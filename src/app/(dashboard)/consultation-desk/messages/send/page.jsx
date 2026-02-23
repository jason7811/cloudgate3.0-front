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
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import { useForm } from 'react-hook-form'
import SMSTemplateDialog from './_components/SMSTemplateDialog'
import SMSSendMessageView from './_components/view/SMSSendMessageView'
import FileUploadWithChip from '@/components/inputs/FileUploadWithChip/FileUploadWithChip'
import UserCustomChip from '@/app/(dashboard)/brand/chat-counsel/_components/shared/UserCustomChip'
import KakaoSendMessageView from './_components/view/KakaoSendMessageView'
import KakaoTemplateDialog from './_components/KakaoTemplateDialog'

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
  const [smsTemplateOpen, setSmsTemplateOpen] = useState(false)
  const [kakaoTemplateOpen, setKakaoTemplateOpen] = useState(false)
  const [attachedImages, setAttachedImages] = useState([])
  const [kakaoMessageContent, setKakaoMessageContent] = useState('')
  const [uploadedFile, setUploadedFile] = useState(null)
  const fileInputRef = useRef(null)
  const excelFileInputRef = useRef(null)
  const handleOpenSmsTemplate = () => setSmsTemplateOpen(true)
  const handleOpenKakaoTemplate = () => setKakaoTemplateOpen(true)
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
      if (item?.preview && item.preview.startsWith('blob:')) URL.revokeObjectURL(item.preview)
      return prev.filter(p => p.id !== id)
    })
  }
  const handleFileChange = e => {
    const file = e.target.files?.[0]
    if (file) setUploadedFile(file)
    e.target.value = ''
  }
  const handleRemoveFile = () => setUploadedFile(null)

  const { control, watch, setValue } = useForm({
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
              {sendMessageType === 'bulk' && (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div className='flex flex-row items-center gap-2'>
                    <Typography variant='h6' color='text.primary'>
                      엑셀 파일 등록
                    </Typography>
                    <UserCustomChip label='0' />
                  </div>
                  <div className='flex flex-row items-center gap-4'>
                    <Button variant='tonal' color='success' onClick={() => {}} size='small'>
                      샘플 다운로드
                    </Button>
                    <Typography variant='body2' color='text.secondary'>
                      엑셀 파일을 다운로드하여 발송 대상 정보를 작성합니다.
                    </Typography>
                  </div>
                  <div className='flex flex-row items-center gap-2'>
                    <FileUploadWithChip
                      accept='.xlsx,.xls,.csv'
                      uploadedFile={uploadedFile}
                      fileInputRef={excelFileInputRef}
                      onFileChange={handleFileChange}
                      onRemoveFile={handleRemoveFile}
                      useBytesToMB={false}
                      noContentlabel='업로드 된 파일이 없습니다.'
                    />
                  </div>
                </Box>
              )}
              {sendMessageType === 'direct' && (
                <CustomTextField
                  label='발송 대상'
                  placeholder={`휴대폰 번호를 콤마(,)로 구분해서 입력하세요.\n예) 01012345678, 01012345678`}
                  value={recipients}
                  onChange={e => setRecipients(e.target.value)}
                  fullWidth
                  multiline
                  rows={3}
                />
              )}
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
              {selectedTab === TAB_VALUES.SMS && (
                <FormControlLabel
                  control={<Checkbox checked={isAgree} onChange={e => setIsAgree(e.target.checked)} />}
                  label='(광고) 문구 및 수신거부 표시'
                />
              )}
              {selectedTab === TAB_VALUES.KAKAO && (
                <FormControlLabel
                  control={<Checkbox checked={isAgree} onChange={e => setIsAgree(e.target.checked)} />}
                  label='발송 실패 시 SMS/LMS 전환 발송'
                />
              )}
            </Box>
          </Grid>
          <Grid size={6}>
            {selectedTab === TAB_VALUES.SMS && (
              <SMSSendMessageView
                control={control}
                attachedImages={attachedImages}
                removeAttachedImage={removeAttachedImage}
                fileInputRef={fileInputRef}
                onImageAttachClick={handleImageAttachClick}
                onImageFileChange={handleImageFileChange}
                messageLabel={messageLabel}
                byteLength={byteLength}
                messageLimit={messageLimit}
                onOpenTemplate={handleOpenSmsTemplate}
              />
            )}
            {selectedTab === TAB_VALUES.KAKAO && (
              <KakaoSendMessageView
                content={kakaoMessageContent}
                onOpenTemplate={handleOpenKakaoTemplate}
              />
            )}
          </Grid>
        </Grid>
      </BaseCard>
      <SMSTemplateDialog
        open={smsTemplateOpen}
        onClose={() => setSmsTemplateOpen(false)}
        onConfirm={template => {
          if (!template) return
          setValue('message', template.content)
          if (template.image?.length) {
            // 이미지가 있는 템플릿 선택 시 기존 첨부 이미지는 비우고 템플릿 이미지로 교체
            const newItems = template.image.map((url, i) => ({
              id: `template-${Date.now()}-${i}`,
              preview: url,
              file: null
            }))
            setAttachedImages(prev => {
              prev.forEach(item => {
                if (item.preview && item.preview.startsWith('blob:')) URL.revokeObjectURL(item.preview)
              })
              return newItems
            })
          }
        }}
      />
      <KakaoTemplateDialog
        open={kakaoTemplateOpen}
        onClose={() => setKakaoTemplateOpen(false)}
        onConfirm={template => {
          if (template) setKakaoMessageContent(template.content)
        }}
      />
    </Box>
  )
}
