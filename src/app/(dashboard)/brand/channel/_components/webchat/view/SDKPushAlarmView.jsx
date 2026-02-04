'use client'
import { useState, useRef, useEffect } from 'react'

import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import Typography from '@mui/material/Typography'

import CustomTextField from '@core/components/mui/TextField'
import InfoBox from '@brand/components/InfoBox'
import FileUploadWithChip from '@/components/inputs/FileUploadWithChip'
import StyledRadioBox from '@/components/forms/RadioBox/styled/styledRadioBox'

import ChannelRadioBox from '../../ChannelRadioBox'
import { WEBCHAT_NATIVE_SDK_PUSH_ALARM_INFO, USE_OPTIONS } from '../../const'

const SDKPushAlarmView = ({ initialConfig = null, onChange, onValidationChange }) => {
  const fileInputRef = useRef(null)

  // 초기값 지원 (서버가 wrapper { data: ... }로 내려줄 수 있음)
  const init = initialConfig?.data ?? initialConfig ?? null

  const [sdkPushAlarmUse, setSDKPushAlarmUse] = useState('unused')
  const [sdkPushAlarmTitle, setSDKPushAlarmTitle] = useState('')
  const [firebaseKeyFile, setFirebaseKeyFile] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const [uploadedFile, setUploadedFile] = useState(null)

  useEffect(() => {
    if (!init) return
    const isUseAndroid = init?.isUseAndroid ?? init?.useAndroid ?? init?.is_use_android ?? false
    const appName = init?.appName ?? init?.app_name ?? init?.mobileAppName ?? ''
    const hasFile = Boolean(init?.androidFileName || init?.androidFile)

    setSDKPushAlarmUse(isUseAndroid || !!appName ? 'used' : 'unused')
    setSDKPushAlarmTitle(typeof appName === 'string' ? appName : '')
    setFirebaseKeyFile(hasFile)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialConfig])

  const isUsed = sdkPushAlarmUse === 'used'

  const handleSDKPushAlarmUseChange = event => setSDKPushAlarmUse(event.target.value)
  const handleSDKPushAlarmTitleChange = event => setSDKPushAlarmTitle(event.target.value)

  const handleFirebaseKeyFileChange = event => {
    setFirebaseKeyFile(event.target.checked)
    if (!event.target.checked) {
      setUploadedFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleChevronClick = () => {
    if (!isUsed) return
    setIsExpanded(prev => !prev)
  }

  const handleFileChange = event => {
    const file = event.target.files?.[0]
    if (file) setUploadedFile(file)
  }

  const handleRemoveFile = () => {
    setUploadedFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  // validation: 변경이 있을 때만 부모에 알림 (onValidationChange)
  useEffect(() => {
    if (!onValidationChange) return

    let valid = false
    if (sdkPushAlarmUse === 'unused') {
      valid = true
    } else {
      const hasAppName = sdkPushAlarmTitle.trim() !== ''
      if (!hasAppName) valid = false
      else if (firebaseKeyFile) valid = uploadedFile !== null
      else valid = true
    }
    onValidationChange(valid)
  }, [sdkPushAlarmUse, sdkPushAlarmTitle, firebaseKeyFile, uploadedFile, onValidationChange])

  // draft -> 부모 전달 (부모는 저장 시점에만 API 호출함)
  useEffect(() => {
    if (!onChange) return
    const draft = {
      use: sdkPushAlarmUse,
      mobileAppName: sdkPushAlarmTitle,
      aosChecked: firebaseKeyFile,
      aosFile: uploadedFile
    }
    onChange(draft)
  }, [sdkPushAlarmUse, sdkPushAlarmTitle, firebaseKeyFile, uploadedFile, onChange])

  return (
    <Box
      sx={{
        width: '100%',
        boxSizing: 'border-box',
        overflowX: 'hidden',
        px: { xs: 1.5, sm: 2, md: 0 },
        py: 0
      }}
    >
      <Grid
        container
        direction='column'
        spacing={3} // 24px
        sx={{ width: '100%', boxSizing: 'border-box' }}
      >
        {/* 사용 라디오 */}
        <Grid xs={12} sx={{ width: '100%', maxWidth: '100%' }}>
          <ChannelRadioBox
            title='네이티브 SDK 푸시 알림 사용 설정'
            options={USE_OPTIONS}
            value={sdkPushAlarmUse}
            onChange={handleSDKPushAlarmUseChange}
            name='sdk-push-alarm-use-radio-group'
          />
        </Grid>

        {/* 어플명 : 부모 컨테이너에 minWidth:0 을 줘서 fullWidth 동작하게 함 */}
        <Grid xs={12} sx={{ width: '100%', maxWidth: '100%' }}>
          <Box sx={{ width: '100%', maxWidth: '100%', boxSizing: 'border-box', minWidth: 0 }}>
            <CustomTextField
              fullWidth
              required
              labelText='어플명'
              value={sdkPushAlarmTitle}
              onChange={handleSDKPushAlarmTitleChange}
              name='sdk-push-alarm-title-text-field'
              placeholder='알림을 받을 어플리케이션 이름을 입력해주세요.'
              disabled={!isUsed}
            />
          </Box>
        </Grid>

        {/* Firebase 키 파일 옵션 + 확장 토글 */}
        <Grid xs={12} sx={{ width: '100%', maxWidth: '100%' }}>
          <StyledRadioBox padding={16} sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                gap: 1,
                alignItems: 'center',
                width: '100%',
                boxSizing: 'border-box',
                flexWrap: 'wrap'
              }}
            >
              <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0, maxWidth: '100%' }}>
                <FormControlLabel
                  control={
                    <Checkbox checked={firebaseKeyFile} onChange={handleFirebaseKeyFileChange} disabled={!isUsed} />
                  }
                  label={
                    <Typography variant='h6' component='span' color={isUsed ? 'text.primary' : 'text.disabled'}>
                      Firebase 서비스 계정 키 파일
                    </Typography>
                  }
                />
                <Typography
                  variant='body2'
                  color={isUsed ? 'text.primary' : 'text.disabled'}
                  ml={7}
                  sx={{ whiteSpace: 'normal' }}
                >
                  <Typography
                    variant='body2'
                    component='span'
                    color={isUsed ? 'primary.main' : 'primary.disabled'}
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
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: isUsed ? 'pointer' : 'not-allowed',
                  ml: 'auto',
                  flex: '0 0 auto'
                }}
                onClick={handleChevronClick}
              >
                <i
                  className={`tabler-chevron-${isExpanded ? 'down' : 'right'} text-[24px]`}
                  style={{
                    color: isUsed ? 'var(--mui-palette-text-primary)' : 'var(--mui-palette-action-disabled)',
                    pointerEvents: isUsed ? 'auto' : 'none'
                  }}
                />
              </Box>
            </Box>

            {isExpanded && isUsed && (
              <Box sx={{ pl: 4, width: '100%', boxSizing: 'border-box' }}>
                <Box sx={{ width: '100%', maxWidth: '100%', overflowX: 'auto' }}>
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
              </Box>
            )}
          </StyledRadioBox>
        </Grid>

        {/* InfoBox */}
        <Grid xs={12} sx={{ width: '100%', maxWidth: '100%' }}>
          <Box sx={{ width: '100%', boxSizing: 'border-box' }}>
            <InfoBox width='100%' content={WEBCHAT_NATIVE_SDK_PUSH_ALARM_INFO} />
          </Box>
        </Grid>
      </Grid>
    </Box>
  )
}

export default SDKPushAlarmView
