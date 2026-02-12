import Dialog from '@mui/material/Dialog'
import CustomDialogTitle from '@/components/dialog/BaseDialog/CustomDialogTitle'
import DialogContent from '@mui/material/DialogContent'
import CustomTextField from '@core/components/mui/TextField'
import Button from '@mui/material/Button'
import DialogActions from '@mui/material/DialogActions'
import { getOperationTicketUrl } from '../../../shared/utils'

const CounselDetailDialog = ({ open, onClose, roomDetail = null, chatRoomId = null }) => {
  const handleOpenVoiceTextHistory = () => {
    const brandId = roomDetail?.brand?.id
    const callId = roomDetail?.callId ?? chatRoomId
    const url = getOperationTicketUrl({ brandId, callId, view: 'voice-text' })
    if (url) window.open(url, '_blank', 'width=460,height=640')
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
      <CustomDialogTitle title='상담 상세' />
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <CustomTextField
          fullWidth
          labelText='날짜'
          name='counselDate'
          placeholder='상담 날짜'
          InputProps={{
            readOnly: true
          }}
        />
        <CustomTextField
          fullWidth
          labelText='직원 수기 작성 내용'
          name='counselDetail'
          placeholder='직원 수기 작성 내용'
          multiline
          rows={6}
          InputProps={{
            readOnly: true
          }}
        />
        <Button variant='tonal' color='success' fullWidth onClick={handleOpenVoiceTextHistory}>
          <i className='tabler-wave-sine mr-2' style={{ fontSize: '16px' }} />
          음성 텍스트 변환 내역
        </Button>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', pb: '44px' }}>
        <Button variant='contained' color='primary' onClick={onClose}>
          확인
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default CounselDetailDialog
