'use client'

import Grid from '@mui/material/Grid2'
import { BrandCard, BrandCardContent } from '@brand/components'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import BaseSettingTitleCard from '@/app/(dashboard)/brand/[brandId]/brand-manager/_components/shared/BaseSettingTitleCard'
import FormControlLabel from '@mui/material/FormControlLabel'
import { useState } from 'react'
import RadioGroup from '@mui/material/RadioGroup'
import Radio from '@mui/material/Radio'
import InfoTooltip from '@/components/InfoTooltip/InfoTooltip'
import CustomTextField from '@/@core/components/mui/TextField'
import Box from '@mui/material/Box'
import { WAITING_GUIDE_ENABLED_TOOLTIP_CONTENTS } from '@/features/brand/brand-manager/lib/constants'

const WaitingGuideForm = () => {
  const [waitingGuideEnabled, setWaitingGuideEnabled] = useState('enabled')
  const [waitingGuideMessage, setWaitingGuideMessage] = useState('대기 인원은 {n}명입니다. 잠시 기다려 주세요!')

  const handleSave = () => {
    console.log('저장')
  }
  const handleChange = event => {
    setWaitingGuideEnabled(event.target.value)
  }

  return (
    <BaseSettingTitleCard
      title='상담 대기 안내 설정'
      subtitle={`채팅 상담 운영 시 상담 요청에 대기 인원이 있을 경우 상담 채널에 안내 메시지를 전송할 수 있습니다.\n사용으로 설정 시 상담 채널(웹챗/챗봇, 카카오톡 상담톡, 네이버톡톡, 이메일)에 안내 메시지가 자동으로 전송됩니다.`}
      onSave={handleSave}
      showSaveButton={true}
    >
      <Grid size={{ xs: 12 }}>
        <RadioGroup
          row
          aria-label='controlled'
          name='controlled'
          value={waitingGuideEnabled}
          onChange={handleChange}
          sx={{ gap: 3 }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <FormControlLabel value='enabled' control={<Radio />} label='사용' sx={{ mr: 0 }} />
            <InfoTooltip content={WAITING_GUIDE_ENABLED_TOOLTIP_CONTENTS} />
          </Box>
          <FormControlLabel value='disabled' control={<Radio />} label='사용 안 함' />
        </RadioGroup>
      </Grid>
      <Grid size={{ xs: 12 }}>
        <CustomTextField
          fullWidth
          labelText='대기 안내 메시지'
          placeholder='대기 인원은 {n}명입니다. 잠시 기다려 주세요!'
          value={waitingGuideMessage}
          disabled={waitingGuideEnabled === 'disabled'}
        />
      </Grid>
    </BaseSettingTitleCard>
  )
}

export default WaitingGuideForm
