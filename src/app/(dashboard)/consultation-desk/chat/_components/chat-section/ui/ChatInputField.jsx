import { useState, useRef, useEffect } from 'react'
import Card from '@mui/material/Card'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import IconButton from '@mui/material/IconButton'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Popover from '@mui/material/Popover'
import { AlertTwc } from '@/components/dialog/AlertTwc'
import { useCounselHoldToggle } from '../../shared'
import Tooltip from '@mui/material/Tooltip'
import { FileSendDialog } from '../components/FileSendDialog'
import TransferCounselDialog from '../components/TransferCounselDialog'
import api from '@/api/deskApi'

const SPRITE_IMAGE_URL = '/images/illustrations/img_sprite01.png'

/** 카카오톡 상담톡 채널일 때만 이모지 버튼 활성화 */
const KAKAO_TALK_CHANNELS = ['KAKAO_TALK', 'KAKAO_COUNSEL', 'KAKAO']

/** 보류중 상태일 때는 재개(play), 아니면 보류(pause) 아이콘/동작 */
const ChatInputField = ({
  chatRoomId,
  brandId,
  channelName = '',
  status = '',
  agentId,
  onTransferSuccess,
  onHoldSuccess,
  onSendFailed,
  templateMessage = null,
  onTemplateMessageApplied,
  isFaqSearchMode = false,
  onFaqSearchModeToggle
}) => {
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const sendingRef = useRef(false)
  const lastTemplateTimestampRef = useRef(0)
  const isHold = status === 'HOLD'
  const { openPauseAlert, openResumeAlert, handleConfirm, alertOpen, alertMessage, closeAlert } = useCounselHoldToggle({
    chatRoomId,
    onSuccess: () => onHoldSuccess?.(chatRoomId)
  })
  const [isFileSendDialogOpen, setIsFileSendDialogOpen] = useState(false)
  const [isTransferCounselDialogOpen, setIsTransferCounselDialogOpen] = useState(false)

  const handleCounselPauseClick = () => {
    openPauseAlert()
  }

  const handleResumeCounselClick = () => {
    openResumeAlert()
  }

  const handleImageSendClick = () => {
    setIsFileSendDialogOpen(true)
  }

  const handleTransferCounselClick = () => {
    setIsTransferCounselDialogOpen(true)
  }

  const handleSendMessage = async () => {
    const trimmed = message?.trim()
    if (!trimmed || chatRoomId == null || agentId == null) return
    if (sendingRef.current) return
    sendingRef.current = true
    setSending(true)
    try {
      await api.chatRoomTab().postSendTextChatMessage({
        sendData: {
          chatRoomId: Number(chatRoomId),
          assistanceFaqId: null,
          agentId: Number(agentId),
          message: trimmed,
          url: null
        }
      })
      setMessage('')
    } catch (err) {
      console.error('텍스트 메시지 전송 실패:', err)
      onSendFailed?.(trimmed)
    } finally {
      sendingRef.current = false
      setSending(false)
    }
  }

  const handleKeyDown = e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (e.repeat) return
      handleSendMessage()
    }
  }

  // 템플릿 메시지 처리
  useEffect(() => {
    if (!templateMessage || !templateMessage.text) return

    // 같은 템플릿 메시지가 중복 처리되지 않도록 timestamp 체크
    if (templateMessage.timestamp <= lastTemplateTimestampRef.current) return
    lastTemplateTimestampRef.current = templateMessage.timestamp

    if (templateMessage.action === 'set') {
      // 수정 후 보내기: 인풋창에 텍스트 설정
      setMessage(templateMessage.text)
      onTemplateMessageApplied?.()
    } else if (templateMessage.action === 'send') {
      // 즉시 보내기: 메시지 전송
      const sendTemplateMessage = async () => {
        const trimmed = templateMessage.text?.trim()
        if (!trimmed || chatRoomId == null || agentId == null) {
          onTemplateMessageApplied?.()
          return
        }
        if (sendingRef.current) {
          onTemplateMessageApplied?.()
          return
        }
        sendingRef.current = true
        setSending(true)
        try {
          await api.chatRoomTab().postSendTextChatMessage({
            sendData: {
              chatRoomId: Number(chatRoomId),
              assistanceFaqId: null,
              agentId: Number(agentId),
              message: trimmed,
              url: null
            }
          })
        } catch (err) {
          console.error('템플릿 메시지 전송 실패:', err)
          onSendFailed?.(trimmed)
        } finally {
          sendingRef.current = false
          setSending(false)
          onTemplateMessageApplied?.()
        }
      }
      sendTemplateMessage()
    }
  }, [templateMessage, chatRoomId, agentId, onTemplateMessageApplied, onSendFailed])

  return (
    <Card
      sx={{
        width: '100%',
        backgroundColor: 'white',
        padding: '16px',
        display: 'flex',
        paddingTop: '20px',
        paddingLeft: '20px',
        flexDirection: 'column',
        gap: '12px'
      }}
    >
      {/* 텍스트 입력 영역 */}
      <TextField
        multiline
        maxRows={4}
        placeholder='메시지를 입력해주세요.'
        value={message}
        onChange={e => setMessage(e.target.value)}
        onKeyDown={handleKeyDown}
        variant='standard'
        InputProps={{
          disableUnderline: true
        }}
        sx={{
          '& .MuiInputBase-root': {
            fontSize: '14px',
            padding: 0,
            color: 'text.main',
            '&::placeholder': {
              color: 'text.disabled',
              opacity: 1
            }
          },
          '& .MuiInputBase-input': {
            padding: 0,
            minHeight: '24px'
          }
        }}
      />

      {/* 하단 아이콘 및 버튼 영역 */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px'
        }}
      >
        {/* 왼쪽 아이콘 그룹 */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <Tooltip title='이미지 전송' arrow>
            <IconButton
              size='small'
              sx={{
                color: 'text.secondary',
                padding: '1px',
                '&:hover': {
                  backgroundColor: 'action.hover'
                }
              }}
              onClick={handleImageSendClick}
            >
              <i className='tabler-photo' style={{ fontSize: '20px' }} />
            </IconButton>
          </Tooltip>
          {/* <IconButton
            ref={emojiButtonRef}
            size='small'
            disabled={!isKakaoTalkChat}
            onClick={() => isKakaoTalkChat && setEmojiPopoverOpen(true)}
            sx={{
              color: isKakaoTalkChat ? 'text.secondary' : 'text.disabled',
              padding: '1px',
              '&:hover': isKakaoTalkChat ? { backgroundColor: 'action.hover' } : {},
              '&.Mui-disabled': { color: 'text.disabled' }
            }}
          >
            <i className='tabler-mood-smile' style={{ fontSize: '20px' }} />
          </IconButton>
          <Popover
            open={emojiPopoverOpen}
            anchorEl={emojiButtonRef.current}
            onClose={() => setEmojiPopoverOpen(false)}
            anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            transformOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            slotProps={{
              paper: {
                sx: {
                  borderRadius: '8px',
                  overflow: 'hidden',
                  p: 0,
                  transform: 'translateY(-8px)'
                }
              }
            }}
          >
            <Box
              component='img'
              src={SPRITE_IMAGE_URL}
              alt='이모지 스프라이트'
              sx={{ display: 'block', maxWidth: '100%', height: 'auto' }}
            />
          </Popover> */}
          <IconButton
            size='small'
            onClick={onFaqSearchModeToggle}
            aria-label={isFaqSearchMode ? 'FAQ 검색 모드 끄기' : 'FAQ 검색 모드 켜기'}
            sx={{
              color: isFaqSearchMode ? 'primary.main' : 'text.secondary',
              padding: '1px',
              '&:hover': {
                backgroundColor: 'action.hover'
              }
            }}
          >
            <i className='tabler-file-ai' style={{ fontSize: '20px' }} />
          </IconButton>{' '}
          <Divider orientation='vertical' flexItem sx={{ height: '24px', mx: '4px' }} />
          <Tooltip title={isHold ? '상담 재개' : '상담 보류'} arrow>
            <IconButton
              size='small'
              sx={{
                color: 'text.secondary',
                padding: '1px',
                '&:hover': {
                  backgroundColor: 'action.hover'
                }
              }}
              onClick={isHold ? handleResumeCounselClick : handleCounselPauseClick}
            >
              <i className={isHold ? 'tabler-player-play' : 'tabler-player-pause'} style={{ fontSize: '20px' }} />
            </IconButton>
          </Tooltip>
          <Tooltip title='상담 이관' arrow>
            <IconButton
              size='small'
              sx={{
                color: 'text.secondary',
                padding: '1px',
                '&:hover': {
                  backgroundColor: 'action.hover'
                }
              }}
              onClick={handleTransferCounselClick}
            >
              <i className='tabler-arrow-autofit-right' style={{ fontSize: '20px' }} />
            </IconButton>
          </Tooltip>
        </Box>

        {/* 오른쪽 아이콘 그룹 */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, justifyContent: 'flex-end' }}>
          {/* 전송 버튼 */}
          <Button
            variant='contained'
            color='primary'
            disabled={sending || !message?.trim()}
            onClick={handleSendMessage}
            sx={{
              '&:hover': {
                backgroundColor: 'primary.dark',
                boxShadow: '0 4px 8px rgba(0, 0, 0, 0.15)'
              }
            }}
          >
            {sending ? '전송 중...' : '전송'}
          </Button>
        </Box>
      </Box>
      <AlertTwc
        title={alertMessage?.title}
        message={alertMessage?.message}
        isOpen={alertOpen}
        useCancel={alertMessage?.useCancel}
        setButton={alertMessage?.setButton}
        onClose={closeAlert}
        callbackAlertEvent={handleConfirm}
      />

      <FileSendDialog
        isOpen={isFileSendDialogOpen}
        onClose={() => setIsFileSendDialogOpen(false)}
        brandId={brandId}
        chatRoomId={chatRoomId}
        channelName={channelName}
      />
      <TransferCounselDialog
        isOpen={isTransferCounselDialogOpen}
        onClose={() => setIsTransferCounselDialogOpen(false)}
        brandId={brandId}
        chatRoomId={chatRoomId}
        agentId={agentId}
        onTransferSuccess={onTransferSuccess}
      />
    </Card>
  )
}

export default ChatInputField
