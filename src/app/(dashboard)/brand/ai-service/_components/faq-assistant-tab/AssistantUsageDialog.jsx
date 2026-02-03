'use client'

import { Dialog, DialogContent, DialogActions, Button } from '@mui/material'
import Fade from '@mui/material/Fade'
import Grid from '@mui/material/Grid2'
import CustomDialogTitle from '@/components/dialog/BaseDialog/CustomDialogTitle'
import CustomTextField from '@core/components/mui/TextField'
import ChannelRadioBox from '@/app/(dashboard)/brand/channel/_components/ChannelRadioBox'
import { Typography } from '@mui/material'
import { RadioGroup, Radio } from '@mui/material'
import RadioBox from '@/components/forms/RadioBox/RadioBox'
import Box from '@mui/material/Box'

// ChannelRadioBox가 value={value || ''}를 쓰므로 false가 ''로 바뀌어 '사용 안 함'이 선택 안 됨 → 문자열로 통일
const USE_OPTIONS = [
  { value: 'true', label: '사용' },
  { value: 'false', label: '사용 안 함' }
]

const AssistantUsageDialog = ({
  open,
  onClose,
  brandName,
  aiFaqAssistantData,
  useAssistant,
  selectedAssistantId,
  onUseAssistantChange,
  onSelectedAssistantIdChange,
  onSave
}) => {
  return (
    <Dialog maxWidth='sm' fullWidth open={open} onClose={onClose} TransitionComponent={Fade}>
      <CustomDialogTitle title='어시스턴트 설정' />
      <DialogContent sx={{ px: 11, pb: 6, textAlign: 'left' }}>
        <Grid container spacing={4} sx={{ display: 'flex', flexDirection: 'column' }}>
          {/* 지점명 */}
          <Grid size={{ xs: 12 }}>
            <CustomTextField
              fullWidth
              labelText='지점명'
              placeholder='지점명을 입력하세요.'
              disabled
              readOnly
              value={brandName || ''}
            />
          </Grid>
          {/* 서비스 이용 - value는 문자열('true'/'false')로 넘겨서 ChannelRadioBox의 value||'' 때문에 false가 ''로 바뀌는 문제 방지 */}

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <ChannelRadioBox
              title='서비스 이용'
              options={USE_OPTIONS}
              value={
                useAssistant === true || useAssistant === 'true'
                  ? 'true'
                  : useAssistant === false || useAssistant === 'false'
                    ? 'false'
                    : ''
              }
              onChange={e => onUseAssistantChange(e.target.value === 'true')}
            />
            {/* 어시스턴트 */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Typography variant='h6' color='text.primary'>
                어시스턴트
              </Typography>
              <RadioGroup
                name='counsel-registration-group'
                value={selectedAssistantId != null ? String(selectedAssistantId) : ''}
                onChange={e => {
                  const selectedId = e.target.value
                  const option = (aiFaqAssistantData ?? []).find(o => String(o.id) === selectedId)
                  onSelectedAssistantIdChange(option ? option.id : selectedId)
                }}
                sx={{ display: 'block' }}
              >
                <Grid container columnSpacing='24px' direction='column' rowSpacing={2}>
                  {(aiFaqAssistantData ?? []).map(option => (
                    <Grid key={option.id}>
                      <RadioBox value={String(option.id)} label={option.name} control={<Radio />} />
                    </Grid>
                  ))}
                </Grid>
              </RadioGroup>
            </Box>
          </Box>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', px: 11, pb: 6, textAlign: 'center' }}>
        <Button variant='tonal' color='secondary' onClick={onClose}>
          취소
        </Button>
        <Button variant='contained' color='primary' onClick={onSave}>
          저장
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default AssistantUsageDialog
