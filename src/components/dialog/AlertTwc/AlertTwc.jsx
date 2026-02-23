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
const FOCUS_DELAY_MS = 100 // 포커스 이동 후 콜백 지연 (aria-hidden 경고 방지)

const AlertTwc = props => {
  const {
    title,
    message,
    isOpen,
    useCancel,
    setButton,
    callbackAlertEvent,
    confirmDisabled,
    changePosition = false
  } = props

  // aria-hidden 경고 방지 로직 추가
  // -> 포커스를 body로 옮긴 뒤 지연 후 콜백 실행
  const moveFocusAndClose = buttonName => {
    const activeEl = document.activeElement
    if (activeEl?.blur) activeEl.blur()

    if (document.body) {
      const hadTabindex = document.body.hasAttribute('tabindex')
      if (!hadTabindex) document.body.setAttribute('tabindex', '-1')
      document.body.focus({ preventScroll: true })
      if (!hadTabindex) setTimeout(() => document.body.removeAttribute('tabindex'), 300)
    }

    setTimeout(() => {
      callbackAlertEvent?.(buttonName)
    }, FOCUS_DELAY_MS)
  }

  const handleClose = (event, reason) => {
    if (reason === 'backdropClick' || reason === 'escapeKeyDown') return
    moveFocusAndClose('cancel')
  }

  const buttonClickHandler = event => {
    moveFocusAndClose(event.currentTarget.name)
  }

  return (
    <Dialog
      open={isOpen}
      onClose={handleClose}
      disableRestoreFocus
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
        {useCancel && !changePosition && (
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
        {/* 취소 버튼 (옵션) && 위치 변경 (옵션) */}
        {useCancel && changePosition && (
          <Button name='cancel' variant='tonal' color='secondary' onClick={buttonClickHandler}>
            취소
          </Button>
        )}
      </DialogActions>
    </Dialog>
  )
}

export default AlertTwc
