'use client'
import { useState, useRef, useEffect } from 'react'

import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import Typography from '@mui/material/Typography'

import CustomTextField from '@core/components/mui/TextField'
import InfoBox from '@brand/components/InfoBox'
import FileUploadWithChip from '@components/FileUploadWithChip'
import StyledRadioBox from '@components/RadioBox/styled/styledRadioBox'

import ChannelRadioBox from '../../ChannelRadioBox'
import { WEBCHAT_NATIVE_SDK_PUSH_ALARM_INFO } from '../../const'

const SDKPushAlarmView = ({ onValidationChange }) => {
  const fileInputRef = useRef(null)
  const onValidationChangeRef = useRef(onValidationChange)
  const [sdkPushAlarmUse, setSDKPushAlarmUse] = useState('unused')
  const [sdkPushAlarmTitle, setSDKPushAlarmTitle] = useState('')
  const [firebaseKeyFile, setFirebaseKeyFile] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const [uploadedFile, setUploadedFile] = useState(null)

  // onValidationChange ref 업데이트
  useEffect(() => {
    onValidationChangeRef.current = onValidationChange
  }, [onValidationChange])

  const options = [
    { value: 'used', label: '사용' },
    { value: 'unused', label: '사용 안 함' }
  ]

  const handleSDKPushAlarmUseChange = event => {
    setSDKPushAlarmUse(event.target.value)
  }

  const handleSDKPushAlarmTitleChange = event => {
    setSDKPushAlarmTitle(event.target.value)
  }

  // 유효성 검사: 사용일 경우 어플명이 필수, Firebase 키 파일 체크 시 파일 업로드 필수
  useEffect(() => {
    if (onValidationChangeRef.current) {
      let isValid = false

      if (sdkPushAlarmUse === 'unused') {
        // 사용 안 함일 경우 항상 유효
        isValid = true
      } else if (sdkPushAlarmUse === 'used') {
        // 사용일 경우 어플명이 필수
        if (sdkPushAlarmTitle.trim() === '') {
          isValid = false
        } else {
          // Firebase 키 파일을 체크했으면 파일 업로드 필수
          if (firebaseKeyFile) {
            isValid = uploadedFile !== null
          } else {
            // Firebase 키 파일을 체크하지 않았으면 어플명만 있으면 유효
            isValid = true
          }
        }
      }

      onValidationChangeRef.current(isValid)
    }
  }, [sdkPushAlarmUse, sdkPushAlarmTitle, firebaseKeyFile, uploadedFile])

  const handleFirebaseKeyFileChange = event => {
    setFirebaseKeyFile(event.target.checked)
    // 체크 해제 시 업로드된 파일만 제거 (확장 상태는 유지)
    if (!event.target.checked) {
      setUploadedFile(null)
    }
  }

  const handleChevronClick = () => {
    // 사용 안 함일 때는 클릭 불가
    if (sdkPushAlarmUse !== 'used') return
    setIsExpanded(!isExpanded)
  }

  const handleFileChange = event => {
    const file = event.target.files?.[0]
    if (file) {
      setUploadedFile(file)
    }
  }

  const handleRemoveFile = () => {
    setUploadedFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <Grid container direction='column' spacing={2}>
      <ChannelRadioBox
        title='네이티브 SDK 푸시 알림 사용 설정'
        options={options}
        value={sdkPushAlarmUse}
        onChange={handleSDKPushAlarmUseChange}
        name='sdk-push-alarm-use-radio-group'
      />
      <CustomTextField
        required
        labelText='어플명'
        value={sdkPushAlarmTitle}
        onChange={handleSDKPushAlarmTitleChange}
        name='sdk-push-alarm-title-text-field'
        placeholder='알림을 받을 어플리케이션 이름을 입력해주세요.'
        disabled={sdkPushAlarmUse !== 'used'}
      />
      <StyledRadioBox padding={16} sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1, alignItems: 'center', width: '100%' }}>
          <Grid container direction='column' sx={{ flex: 1 }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={firebaseKeyFile}
                  onChange={handleFirebaseKeyFileChange}
                  disabled={sdkPushAlarmUse !== 'used'}
                />
              }
              label={
                <Typography
                  variant='h6'
                  component='span'
                  color={sdkPushAlarmUse === 'used' ? 'text.primary' : 'text.disabled'}
                >
                  Firebase 서비스 계정 키 파일
                </Typography>
              }
            />
            <Typography variant='body2' color={sdkPushAlarmUse === 'used' ? 'text.primary' : 'text.disabled'} ml={7}>
              <Typography
                variant='body2'
                component='span'
                color={sdkPushAlarmUse === 'used' ? 'primary.main' : 'primary.disabled'}
                sx={{ cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
                onClick={() => {
                  window.open(
                    'https://firebase.google.com/docs/cloud-messaging/send/v1-api?hl=ko#authorize-http-v1-send-requests',
                    '_blank'
                  )
                }}
              >
                '수동으로 사용자 인증 정보 제공'
              </Typography>{' '}
              방법을 참고하여, <br />
              비공개 키 JSON 파일을 첨부해 주세요.
            </Typography>
          </Grid>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: sdkPushAlarmUse === 'used' ? 'pointer' : 'not-allowed',
              ml: 'auto'
            }}
            onClick={handleChevronClick}
          >
            <i
              className={`tabler-chevron-${isExpanded ? 'down' : 'right'} text-[24px]`}
              style={{
                color:
                  sdkPushAlarmUse === 'used' ? 'var(--mui-palette-text-primary)' : 'var(--mui-palette-action-disabled)',
                pointerEvents: sdkPushAlarmUse === 'used' ? 'auto' : 'none'
              }}
            />
          </Box>
        </Box>
        {isExpanded && sdkPushAlarmUse === 'used' && (
          <Box sx={{ pl: 4 }}>
            <FileUploadWithChip
              accept='.json'
              maxFileSizeMB={2}
              uploadedFile={uploadedFile}
              fileInputRef={fileInputRef}
              onFileChange={handleFileChange}
              onRemoveFile={handleRemoveFile}
              useStorage='true'
              useBytesToMB={false}
              disabled={!firebaseKeyFile}
              noContentlabel='Fcm에서 다운로드한 service-account.json 파일을 업로드해주세요.'
            />
          </Box>
        )}
      </StyledRadioBox>
      <InfoBox width='100%' content={WEBCHAT_NATIVE_SDK_PUSH_ALARM_INFO} />
    </Grid>
  )
}

export default SDKPushAlarmView
