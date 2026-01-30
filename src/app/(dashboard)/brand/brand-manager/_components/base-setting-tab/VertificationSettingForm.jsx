'use client'

/* React Imports */
import { useState, useEffect } from 'react'

/* MUI Imports */
import { Radio, RadioGroup, Switch } from '@mui/material'
import Grid from '@mui/material/Grid2'
import FormControlLabel from '@mui/material/FormControlLabel'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

/* Custom Components Imports */
import RadioBox from '@/components/forms/RadioBox/RadioBox'
import BaseTitleCard from '@/@brand/components/BaseTitleCard'
import StyledRadioBox from '@/components/forms/RadioBox/styled/styledRadioBox'
import InfoTooltip from '@/components/display/InfoTooltip/InfoTooltip'
import AlertTwc from '@/components/dialog/AlertTwc/AlertTwc'

/* Constants Imports */
import { VERIFICATION_SETTING_TOOLTIP_CONTENTS } from '@/app/(dashboard)/brand/brand-manager/_components/shared'

/* brand API Imports */
import api from '@/api/brandApi'

const VertificationSettingForm = ({ customerAuth }) => {
  const [isUsed, setIsUsed] = useState(false)
  const [vertificationType, setVertificationType] = useState('SMS')
  const [kakaoFailMessageUsed, setKakaoFailMessageUsed] = useState(false)
  const [customOptId, setCustomOptId] = useState(null)
  const [successDialogOpen, setSuccessDialogOpen] = useState(false) // 등록 성공

  useEffect(() => {
    // console.log('변화가 생긴경우 customerAuth -> ', customerAuth)
    setCustomOptId(customerAuth.authenticationId ?? null)
    setIsUsed(customerAuth.useAuthentication ?? false)
    setVertificationType(customerAuth.sendChannel ?? 'SMS')
    setKakaoFailMessageUsed(customerAuth.useMessageOnFail ?? false)
  }, [customerAuth])

  const handleSave = () => {
    // console.log('저장 isUsed -> ', isUsed)

    const Data = {
      authenticationId: customOptId,
      sendData: {
        definitionName: 'AUTHENTICATION',
        data: JSON.stringify({
          useAuthentication: isUsed,
          authenticationNumberSendChannel: vertificationType,
          useAlternativeMessageOnFail: kakaoFailMessageUsed,
          useWebchatRepeat: null
        })
      }
    }
    api
      .brandManagement()
      .saveCustomerAuthSettings(Data)
      .then(res => {
        try {
          if (res.status === 200) {
            setSuccessDialogOpen(true)
          }
        } catch (e) {
          console.log(e)
        }
      })
      .catch(err => {
        console.error('상담 대기 안내 설정 저장 error ->', err)
      })
  }

  const handleSuccessDialogClose = () => {
    setSuccessDialogOpen(false)
  }

  return (
    <Grid container direction='column'>
      <BaseTitleCard
        title='고객 본인 인증 설정'
        subtitle='고객 본인 인증 상태 변경은 상담 중인 방에도 즉시 적용됩니다. SMS와 카카오톡 알림톡 채널이 연동되고 템플릿이 등록된 경우에만 고객 본인 인증을 사용할 수 있습니다.'
        onSave={handleSave}
        showSaveButton={true}
      >
        <RadioGroup
          name='vertification-setting-group'
          value={String(isUsed)}
          onChange={e => setIsUsed(e.target.value === 'true')}
        >
          <Grid container spacing={'20px'}>
            <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
              <RadioBox
                value='true'
                label='사용'
                caption='본인 인증 알림톡 템플릿은 1개만 등록 가능. 수정 시 기존 템플릿 삭제 후 새 템플릿 등록 가능.'
                control={<Radio />}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
              <RadioBox
                value='false'
                label='사용 안 함'
                caption='알림톡 템플릿을 삭제하면 본인 인증 사용 설정이 자동으로 "사용 안 함"으로 변경.'
                control={<Radio />}
              />
            </Grid>
          </Grid>
        </RadioGroup>
        {isUsed && (
          <Grid size={{ xs: 12 }} sx={{ display: 'flex', flexDirection: 'column' }}>
            <StyledRadioBox focus={true} padding='12px'>
              <RadioGroup
                name='vertification-type-group'
                value={vertificationType}
                onChange={e => setVertificationType(e.target.value)}
                sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 2, marginLeft: 2 }}
              >
                <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 4, width: '100%' }}>
                  <FormControlLabel
                    sx={{ gap: '10px', whiteSpace: 'nowrap', margin: 0, marginTop: 2 }}
                    value='SMS'
                    control={<Radio />}
                    label={
                      <Typography variant='body1Medium' color='text.primary'>
                        SMS
                      </Typography>
                    }
                  />
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 4,
                    width: '100%'
                  }}
                >
                  <Box sx={{ flex: 1, display: 'flex', alignItems: 'center' }}>
                    <FormControlLabel
                      sx={{ gap: '10px', whiteSpace: 'nowrap', margin: 0, marginBottom: '3px' }}
                      value='KAKAO_INSTANT_MESSAGE'
                      control={<Radio />}
                      label={
                        <Typography variant='body1Medium' color='text.primary'>
                          알림톡
                        </Typography>
                      }
                    />
                  </Box>
                  <Box
                    sx={{
                      flex: 1,
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 2,
                      justifyContent: 'flex-end',
                      marginRight: 2
                    }}
                  >
                    <Typography variant='body1' color='text.primary'>
                      알림톡 실패 시 메시지 사용
                    </Typography>
                    <InfoTooltip content={VERIFICATION_SETTING_TOOLTIP_CONTENTS} />
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Switch
                        checked={kakaoFailMessageUsed === true}
                        onChange={e => setKakaoFailMessageUsed(e.target.checked)}
                      />
                      <Typography variant='body1' color='text.primary'>
                        {kakaoFailMessageUsed ? '사용' : '사용 안 함'}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </RadioGroup>
            </StyledRadioBox>
          </Grid>
        )}
        {/* 본인인증 설정 완료 알림 */}
        <AlertTwc
          title=''
          message='본인인증 설정이 저장되었습니다.'
          isOpen={successDialogOpen}
          useCancel={false}
          setButton={{ name: '확인', color: 'primary' }}
          callbackAlertEvent={handleSuccessDialogClose}
        />
      </BaseTitleCard>
    </Grid>
  )
}

export default VertificationSettingForm
