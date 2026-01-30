'use client'

// ** MUI Imports
import Button from '@mui/material/Button'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import DialogContentText from '@mui/material/DialogContentText'
import Dialog from '@mui/material/Dialog'

/**
 * AlertTwc - 커스텀 알림 다이얼로그 UI 컴포넌트
 *
 * @param {string} title - 다이얼로그 제목
 * @param {string} message - 다이얼로그 메시지
 * @param {boolean} isOpen - 다이얼로그 열림 상태
 * @param {boolean} useCancel - 취소 버튼 사용 여부
 * @param {object} setButton - 확인 버튼 설정 (name: 버튼 텍스트, color: 버튼 색상)
 * @param {function} callbackAlertEvent - 다이얼로그 이벤트 콜백 함수
 */
const AlertTwc = props => {
  const { title, message, isOpen, useCancel, setButton, callbackAlertEvent, confirmDisabled } = props

  // Dialog 닫기 핸들러 (backdrop, escapeKeyDown 처리)
  const handleClose = (event, reason) => {
    // 백드롭 클릭 시 닫기 방지
    if (reason === 'backdropClick' || reason === 'escapeKeyDown') {
      return
    }

    // 다른 방법으로 닫을 때는 콜백 호출
    callbackAlertEvent?.('cancel')
  }

  // 버튼 클릭 핸들러 (버튼 name 전달하고 다이얼로그 닫기)
  const buttonClickHandler = event => {
    const buttonName = event.currentTarget.name

    callbackAlertEvent?.(buttonName) // 콜백 호출 (버튼 이름 전달)
  }

  return (
    <Dialog
      open={isOpen}
      onClose={handleClose}
      maxWidth={false}
      sx={{
        '& .MuiDialog-paper': {
          width: '600px',
          maxWidth: '600px',
          margin: 'auto'
        }
      }}
    >
      {/* 다이얼로그 제목 */}
      {title && <DialogTitle>{title}</DialogTitle>}

      {/* 다이얼로그 내용 */}
      <DialogContent>
        <DialogContentText style={{ whiteSpace: 'pre-line' }}>{message}</DialogContentText>
      </DialogContent>

      {/* 다이얼로그 액션 버튼 */}
      <DialogActions>
        {/* 취소 버튼 (옵션) */}
        {useCancel && (
          <Button name='cancel' variant='tonal' color='secondary' onClick={buttonClickHandler}>
            취소
          </Button>
        )}
        {/* 확인 버튼 */}
        <Button
          name='ok'
          variant='contained'
          color={setButton?.color || 'primary'}
          onClick={buttonClickHandler}
          disabled={confirmDisabled}
        >
          {setButton?.name || '확인'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default AlertTwc
