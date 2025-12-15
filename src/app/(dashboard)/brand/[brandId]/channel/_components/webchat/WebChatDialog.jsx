import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

const WebChatDialog = ({ isOpen, onClose }) => {
  const { open, handleClose: originalHandleClose } = useAlert(null, {
    isOpen,
    callbackEvent: callbackClose
  })

  return (
    <Dialog open={isOpen} onClose={onClose}>
      <DialogTitle>
        <Typography variant='h6'>WebChat</Typography>
      </DialogTitle>
      <DialogContent>
        <Typography variant='body1'>WebChat</Typography>
      </DialogContent>
      <DialogActions>
        <Button variant='contained' color='primary' onClick={onClose}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default WebChatDialog
