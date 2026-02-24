import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import ContentWithPlaceholders from './KakaoContentWithPlaceholders'

const DEFAULT_MESSAGE_CONTENT = `안녕하세요.
더화이트커뮤니케이션입니다.

<%이름%> 님의 상담이 접수되었으며,
<%날짜%> 에 연락 드리겠습니다.`

const KakaoSendMessageView = ({ onOpenTemplate, content }) => {
  const messageContent = content ?? DEFAULT_MESSAGE_CONTENT

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, p: 6, pl: 0 }}>
      <Typography variant='InputLabel'>발송 메시지</Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6, height: '627px' }}>
        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            border: '1px solid var(--mui-palette-divider)',
            borderRadius: '6px',
            overflow: 'hidden',
            p: 6,
            gap: 6
          }}
        >
          <Box
            sx={{
              flex: 1,
              minHeight: 0,
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              border: '1px solid var(--mui-palette-divider)',
              borderRadius: '6px',
              overflow: 'hidden',
              backgroundColor: 'customColors.greyLight',
              gap: 3
            }}
          >
            <Box sx={{ flexShrink: 0, bgcolor: '#FFE91A', py: 1.25, px: 2.5 }}>
              <Typography variant='body1Medium' fontWeight={700}>
                알림톡 도착
              </Typography>
            </Box>
            <Box
              sx={{ flex: 1, minHeight: 0, overflow: 'auto', p: 2.5, display: 'flex', flexDirection: 'column', gap: 4 }}
            >
              <ContentWithPlaceholders content={messageContent} />
              <Box sx={{ flexShrink: 0 }}>
                <Button
                  variant='tonal'
                  color='secondary'
                  fullWidth
                  size='small'
                  sx={{ pointerEvents: 'none', cursor: 'default' }}
                >
                  더화이트커뮤니케이션(주)
                </Button>
              </Box>
            </Box>
          </Box>
          <Box
            sx={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center', justifyContent: 'center' }}
          >
            <Button variant='contained' color='primary' fullWidth>
              보내기
            </Button>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
              <Button
                variant='tonal'
                color='primary'
                size='small'
                startIcon={<i className='tabler-bookmark' />}
                onClick={onOpenTemplate}
              >
                템플릿 선택
              </Button>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  )
}

export default KakaoSendMessageView
