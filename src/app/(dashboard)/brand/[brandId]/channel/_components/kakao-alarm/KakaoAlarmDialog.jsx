// MUI Imports
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Fade from '@mui/material/Fade'
import { Box } from '@mui/material'

// Custom Components Imports
import CustomDialogTitle from '@/components/dialog/BaseDialog/CustomDialogTitle'
import { useAlert } from '@/components/dialog/AlertTwc'

const KakaoAlarmDialog = ({ isOpen, onClose, status, isLinked }) => {
  const { open, handleClose } = useAlert(null, {
    isOpen,
    callbackEvent: onClose
  })

  // 상태에 따른 내용 결정
  const getContent = () => {
    if (isLinked) {
      return {
        title: '카카오 알림톡',
        content: '연동 완료 상태입니다.'
      }
    }

    if (status === 'pending') {
      return {
        title: '카카오 알림톡',
        content: '연동 요청 중 상태입니다.'
      }
    }

    if (status === 'rejected') {
      return {
        title: '카카오 알림톡',
        content: '반려 상태입니다.'
      }
    }

    return {
      title: '카카오 알림톡',
      content: '연동 전 상태입니다.'
    }
  }

  const { title, content } = getContent()

  return (
    <Dialog
      maxWidth='sm' // 650px
      fullWidth
      open={open}
      onClose={handleClose}
      TransitionComponent={Fade}
    >
      <CustomDialogTitle title={title} />
      <DialogContent>
        <Box sx={{ textAlign: 'center', py: 2 }}>
          <Typography variant='body1'>{content}</Typography>
        </Box>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', pb: '44px' }}>
        <Button variant='contained' color='primary' onClick={handleClose}>
          확인
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default KakaoAlarmDialog
