import { useState, useRef } from 'react'
import Card from '@mui/material/Card'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import IconButton from '@mui/material/IconButton'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Popover from '@mui/material/Popover'

const SPRITE_IMAGE_URL = '/images/illustrations/img_sprite01.png'

/** 카카오톡 상담톡 채널일 때만 이모지 버튼 활성화 */
const KAKAO_TALK_CHANNELS = ['KAKAO_TALK', 'KAKAO_COUNSEL', 'KAKAO']

const ChatInputField = ({ channelName = '' }) => {
  const [message, setMessage] = useState('')
  const [emojiPopoverOpen, setEmojiPopoverOpen] = useState(false)
  const emojiButtonRef = useRef(null)
  const isKakaoTalkChat = KAKAO_TALK_CHANNELS.includes(String(channelName))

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
          <IconButton
            size='small'
            sx={{
              color: 'text.secondary',
              padding: '1px',
              '&:hover': {
                backgroundColor: 'action.hover'
              }
            }}
          >
            <i className='tabler-photo' style={{ fontSize: '20px' }} />
          </IconButton>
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
            sx={{
              color: 'text.secondary',
              padding: '1px',
              '&:hover': {
                backgroundColor: 'action.hover'
              }
            }}
          >
            <i className='tabler-file-ai' style={{ fontSize: '20px' }} />
          </IconButton>{' '}
          <Divider orientation='vertical' flexItem sx={{ height: '24px', mx: '4px' }} />
          <IconButton
            size='small'
            sx={{
              color: 'text.secondary',
              padding: '1px',
              '&:hover': {
                backgroundColor: 'action.hover'
              }
            }}
          >
            <i className='tabler-player-pause' style={{ fontSize: '20px' }} />
          </IconButton>
          <IconButton
            size='small'
            sx={{
              color: 'text.secondary',
              padding: '1px',
              '&:hover': {
                backgroundColor: 'action.hover'
              }
            }}
          >
            <i className='tabler-arrow-autofit-right' style={{ fontSize: '20px' }} />
          </IconButton>
        </Box>

        {/* 오른쪽 아이콘 그룹 */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, justifyContent: 'flex-end' }}>
          {/* 전송 버튼 */}
          <Button
            variant='contained'
            color='primary'
            sx={{
              '&:hover': {
                backgroundColor: 'primary.dark',
                boxShadow: '0 4px 8px rgba(0, 0, 0, 0.15)'
              }
            }}
          >
            전송
          </Button>
        </Box>
      </Box>
    </Card>
  )
}

export default ChatInputField
