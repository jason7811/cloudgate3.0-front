'use client'

// React Imports
import { useState } from 'react'

// MUI Imports
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Fade from '@mui/material/Fade'
import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import InputAdornment from '@mui/material/InputAdornment'

// Custom Components Imports
import CustomDialogTitle from '@/components/dialog/BaseDialog/CustomDialogTitle'
import CustomTextField from '@/@core/components/mui/TextField'
import InfoBox from '@/@brand/components/InfoBox'

// Constants Imports
import { KAKAO_ALARM_DIALOG_TITLE, KAKAO_ALARM_SUCCESS_SUBTITLE, KAKAO_ALARM_DIALOG_INFO } from './const'

const KakaoAlarmDialog = ({ isOpen, onClose, status, isLinked }) => {
  const [searchId, setSearchId] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')

  const getStatusText = () => {
    if (isLinked) return '연동 완료'
    if (status === 'pending') return '연동 요청 중'
    if (status === 'rejected') return '반려'
    return '연동 전'
  }

  const handleSubmit = () => {
    // TODO: 연동 로직 구현
    console.log('연동 요청:', { searchId, phoneNumber })
    onClose()
  }

  return (
    <Dialog maxWidth='sm' fullWidth open={isOpen} onClose={onClose} TransitionComponent={Fade}>
      <CustomDialogTitle title={KAKAO_ALARM_DIALOG_TITLE} subtitle={KAKAO_ALARM_SUCCESS_SUBTITLE} />
      <DialogContent sx={{ px: 11, py: 6 }}>
        <Grid container spacing={4} component='form' id='kakao-alarm-form'>
          {/* 검색용 아이디 */}
          <Grid size={12}>
            <CustomTextField
              fullWidth
              required
              labelText='검색용 아이디'
              placeholder='검색 아이디 앞에 @을 꼭 입력해주세요. 예시: @클라우드게이트'
              value={searchId}
              onChange={e => setSearchId(e.target.value)}
            />
          </Grid>

          {/* 발송 실패 시 대체 문자번호 */}
          <Grid size={12}>
            <CustomTextField
              fullWidth
              required
              labelText='발송 실패 시 대체 문자번호'
              placeholder='-없이 번호만 입력하세요.'
              value={phoneNumber}
              onChange={e => setPhoneNumber(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <i
                      className='tabler-info-circle'
                      style={{ fontSize: '1rem', color: 'var(--mui-palette-text-secondary)' }}
                    />
                  </InputAdornment>
                )
              }}
            />
          </Grid>

          {/* 연동 상태 */}
          <Grid size={12}>
            <CustomTextField
              fullWidth
              labelText='연동 상태'
              value={getStatusText()}
              InputProps={{
                readOnly: true
              }}
            />
          </Grid>

          {/* 안내 텍스트 */}
          <Grid size={12}>
            <InfoBox content={KAKAO_ALARM_DIALOG_INFO} width='full' />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', pb: '44px' }}>
        <Button variant='tonal' color='secondary' onClick={onClose}>
          취소
        </Button>
        <Button variant='contained' color='primary' onClick={handleSubmit}>
          연동
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default KakaoAlarmDialog
