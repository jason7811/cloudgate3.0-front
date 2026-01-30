import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Chip from '@mui/material/Chip'
import { useRef, useState } from 'react'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import { getChannelIcon } from '../../shared/util'
import AssignAgentDialog from './AssignAgentDialog'

const ChatNavbarButton = ({ icon, onClick }) => {
  return (
    <IconButton sx={{ padding: '7px !important' }} onClick={onClick}>
      <i className={icon} style={{ fontSize: '20px', color: 'var(--mui-palette-secondary-main)' }} />
    </IconButton>
  )
}

const ChatNavbar = ({ containerWidth, customer = {} }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownAnchorRef = useRef(null)
  const isWide = containerWidth >= 590
  const customerName = customer.name
  const customerPhone = customer.phoneNumber || '-'
  const userKey = customer.userKey || '-'
  const channelIcon = getChannelIcon(customer.channelName) || null
  const [assignAgentDialogOpen, setAssignAgentDialogOpen] = useState(false)

  const assignAgentHandler = () => {
    setAssignAgentDialogOpen(true)
  }

  return (
    <Box
      sx={{
        display: 'flex',
        height: '62px',
        backgroundColor: 'white',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingLeft: '20px'
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Box
          component='img'
          src={channelIcon}
          alt={customer.channelName}
          sx={{
            display: 'flex',
            gap: '4px',
            borderRadius: '50%',
            backgroundColor: 'customColors.chatBg',
            width: '38px',
            height: '38px'
          }}
        />
        <Box>
          <div className='flex items-center gap-2'>
            <Typography variant='body1Medium' color='text.main'>
              {customerName || userKey}
            </Typography>
            {customerPhone && customerPhone !== '-' && (
              <Chip
                label={customerPhone}
                sx={{
                  backgroundColor: 'text.lighterOpacity',
                  m: 0,
                  p: 0,
                  minHeight: 0,
                  height: 'auto',
                  '& .MuiChip-label': {
                    p: 0,
                    px: '10px',
                    py: '2px'
                  }
                }}
              />
            )}
          </div>
          <div className='flex items-center gap-2'>
            <Typography variant='body2Medium' color='success.main'>
              상담 중
            </Typography>
            <Typography variant='body2' color='text.subtitle'>
              (2026-01-28 10:00)
            </Typography>
          </div>
        </Box>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px', p: '14px' }}>
        {isWide && (
          <>
            <ChatNavbarButton icon='tabler-user' onClick={() => {}} />
            <ChatNavbarButton icon='tabler-shopping-cart' onClick={() => {}} />
            <ChatNavbarButton icon='tabler-file-search' onClick={() => {}} />
            <ChatNavbarButton icon='tabler-file-ai' onClick={() => {}} />
            <ChatNavbarButton icon='tabler-bookmark' onClick={() => {}} />
            <ChatNavbarButton icon='tabler-star' onClick={() => {}} />
            <ChatNavbarButton icon='tabler-history' onClick={() => {}} />
            <Divider orientation='vertical' variant='middle' flexItem />
          </>
        )}
        <IconButton
          ref={dropdownAnchorRef}
          sx={{
            padding: '7px !important',
            backgroundColor: dropdownOpen ? 'primary.lighterOpacity' : 'transparent',
            '&:hover': {
              backgroundColor: dropdownOpen ? 'primary.lighterOpacity' : 'action.hover'
            }
          }}
          onClick={() => setDropdownOpen(prev => !prev)}
        >
          <i
            className='tabler-dots-vertical'
            style={{
              fontSize: '20px',
              color: dropdownOpen ? 'var(--mui-palette-primary-main)' : 'var(--mui-palette-secondary-main)'
            }}
          />
        </IconButton>
        <Menu
          anchorEl={dropdownAnchorRef.current}
          open={dropdownOpen}
          onClose={() => setDropdownOpen(false)}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'right'
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'right'
          }}
        >
          {!isWide && (
            <div>
              <MenuItem onClick={() => {}}>고객 정보</MenuItem>
              <MenuItem onClick={() => {}}>주문 정보</MenuItem>
              <MenuItem onClick={() => {}}>상품 검색</MenuItem>
              <MenuItem onClick={() => {}}>AI FAQ 어시스턴트</MenuItem>
              <MenuItem onClick={() => {}}>상담 템플릿</MenuItem>
              <MenuItem onClick={() => {}}>개인 템플릿</MenuItem>
              <MenuItem onClick={() => {}}>상담 내역</MenuItem>
              <Divider variant='middle' flexItem sx={{ alignSelf: 'center', height: 'auto', mx: 4 }} />
            </div>
          )}
          <MenuItem onClick={assignAgentHandler}>담당자 배정</MenuItem>
          <MenuItem onClick={() => {}}>상담 종료</MenuItem>
        </Menu>
      </Box>
      <AssignAgentDialog open={assignAgentDialogOpen} onClose={() => setAssignAgentDialogOpen(false)} />
    </Box>
  )
}

export default ChatNavbar
