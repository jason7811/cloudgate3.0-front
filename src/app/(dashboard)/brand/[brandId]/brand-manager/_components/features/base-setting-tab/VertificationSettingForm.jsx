'use client'

import BaseSettingTitleCard from '@app/(dashboard)/brand/[brandId]/brand-manager/_components/shared/BaseSettingTitleCard'
import { RadioGroup, Switch } from '@mui/material'
import RadioBox from '@components/RadioBox/RadioBox'
import { Radio } from '@mui/material'
import { useState } from 'react'
import Grid from '@mui/material/Grid2'
import FormControlLabel from '@mui/material/FormControlLabel'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import StyledRadioBox from '@/components/RadioBox/styled/styledRadioBox'
import InfoTooltip from '@/components/InfoTooltip/InfoTooltip'
import { VERIFICATION_SETTING_TOOLTIP_CONTENTS } from '@features/brand/brand-manager/lib/constants'

const VertificationSettingForm = () => {
  const [isUsed, setIsUsed] = useState('unused')
  const [vertificationType, setVertificationType] = useState('sms')
  const [kakaoFailMessageUsed, setKakaoFailMessageUsed] = useState(false)

  const handleSave = () => {
    console.log('저장')
  }

  return (
    <Grid container direction='column'>
      <BaseSettingTitleCard
        title='고객 본인 인증 설정'
        subtitle='고객 본인 인증 상태 변경은 상담 중인 방에도 즉시 적용됩니다. SMS와 카카오톡 알림톡 채널이 연동되고 템플릿이 등록된 경우에만 고객 본인 인증을 사용할 수 있습니다.'
        onSave={handleSave}
        showSaveButton={true}
      >
        <RadioGroup name='vertification-setting-group' value={isUsed} onChange={e => setIsUsed(e.target.value)}>
          <Grid container spacing={'20px'}>
            <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
              <RadioBox
                value='used'
                label='사용'
                caption='본인 인증 알림톡 템플릿은 1개만 등록 가능. 수정 시 기존 템플릿 삭제 후 새 템플릿 등록 가능.'
                control={<Radio />}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
              <RadioBox
                value='unused'
                label='사용 안 함'
                caption='알림톡 템플릿을 삭제하면 본인 인증 사용 설정이 자동으로 "사용 안 함"으로 변경.'
                control={<Radio />}
              />
            </Grid>
          </Grid>
        </RadioGroup>
        {isUsed === 'used' && (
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
                    value='sms'
                    control={<Radio />}
                    label={
                      <Typography variant='body1' fontWeight={500} color='text.primary'>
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
                      value='kakao'
                      control={<Radio />}
                      label={
                        <Typography variant='body1' fontWeight={500} color='text.primary'>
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
      </BaseSettingTitleCard>
    </Grid>
  )
}

export default VertificationSettingForm
