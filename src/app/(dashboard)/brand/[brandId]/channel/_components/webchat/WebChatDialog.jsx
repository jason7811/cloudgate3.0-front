import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Fade from '@mui/material/Fade'
import CustomDialogTitle from '@/components/BaseDialog/CustomDialogTitle'
import { useAlert } from '@/components/AlertTwc'
import { Box } from '@mui/material'

const WebChatDialog = ({ isOpen, onClose, status, isLinked, isEnabled }) => {
  const { open, handleClose } = useAlert(null, {
    isOpen,
    callbackEvent: onClose
  })

  // 상태에 따른 내용 결정
  const getContent = () => {
    if (isLinked && isEnabled) {
      return {
        title: '웹챗/챗봇',
        content: '연동 완료 상태입니다. (사용 중)'
      }
    }

    if (isLinked && !isEnabled) {
      return {
        title: '웹챗/챗봇',
        content: '연동 완료 상태입니다. (사용 안 함)'
      }
    }

    return {
      title: '웹챗/챗봇',
      content: '연동 전 상태입니다.'
    }
  }

  const { title, content } = getContent()

  return (
    <Dialog maxWidth='sm' fullWidth open={open} onClose={handleClose} disableEnforceFocus TransitionComponent={Fade}>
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

export default WebChatDialog
