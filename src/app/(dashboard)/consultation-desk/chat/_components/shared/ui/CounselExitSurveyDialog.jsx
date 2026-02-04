'use client'
import { useState, useEffect } from 'react'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import { SelectTwc } from '@/components/forms/SelectTwc'
import api from '@/api/deskApi'

const SURVEY_LIST_DEFAULTS = {
  id: 'surveyType',
  placeholder: '설문조사를 선택하세요',
  data: []
}

//* 설문조사 사용하는 브랜드의 경우 별도 상담 종료 Dialog
const CounselExitSurveyDialog = ({ isOpen, onClose }) => {
  const [sendSurveyLink, setSendSurveyLink] = useState(true)
  const [surveyType, setSurveyType] = useState('')
  const [surveyListData, setSurveyListData] = useState(SURVEY_LIST_DEFAULTS)

  // TODO: 설문조사 리스트 조회 api 호출해야 하는데 파라미터 값을 모릅니다.................... 추후 수정 필요
  useEffect(() => {
    if (!isOpen) return
    api
      .chatRoomTab()
      .getSurveyList({ sendData: {} })
      .then(res => {
        const raw = res?.data
        const list = raw?.data ?? raw?.content ?? (Array.isArray(raw) ? raw : [])
        const arr = Array.isArray(list) ? list : []
        const data = arr.map(item => ({
          id: item.id ?? item.surveyId ?? String(item.id ?? item.surveyId ?? ''),
          name: item.name ?? item.title ?? item.surveyName ?? String(item.id ?? item.surveyId ?? '-')
        }))
        setSurveyListData(prev => ({ ...prev, data }))
      })
      .catch(() => setSurveyListData(SURVEY_LIST_DEFAULTS))
  }, [isOpen])

  return (
    <Dialog open={isOpen} onClose={onClose} PaperProps={{ sx: { width: '600px', maxWidth: '600px' } }}>
      <Box p={6}>
        <Typography variant='h5'>상담을 종료하시겠습니까?</Typography>
      </Box>
      <DialogContent sx={{ px: 6, pt: 0, pb: 6 }}>
        <Box sx={{ mb: 3 }}>
          <FormControlLabel
            control={<Checkbox checked={sendSurveyLink} onChange={e => setSendSurveyLink(e.target.checked)} />}
            label='설문조사 링크 발송하기'
          />
        </Box>
        <SelectTwc
          listData={surveyListData}
          value={surveyType}
          callbackData={data => setSurveyType(data.surveyType ?? '')}
          isDisabled={!sendSurveyLink}
        />
      </DialogContent>
      <DialogActions>
        <Button variant='tonal' color='secondary' onClick={onClose}>
          취소
        </Button>
        <Button variant='contained' color='primary' onClick={onClose}>
          종료
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default CounselExitSurveyDialog
