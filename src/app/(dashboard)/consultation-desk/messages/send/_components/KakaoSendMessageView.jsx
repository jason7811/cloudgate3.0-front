import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import CustomTextField from '@/@core/components/mui/TextField'

const KakaoSendMessageView = ({ onOpenTemplate }) => {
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
            <div className='flex flex-col gap-2 align-center justify-center bg-[#FFE91A] py-[10px] px-[20px]'>
              <Typography variant='body1Medium' style={{ fontWeight: 700 }}>
                알림톡 도착
              </Typography>
            </div>
            <div className='flex flex-col gap-1 px-[20px]'>
              <Typography variant='body1' color='text.primary'>
                안녕하세요. <br />
                더화이트커뮤니케이션입니다.
              </Typography>
              <div className='flex flex-row items-center gap-1'>
                <CustomTextField placeholder='이름' sx={{ width: '94px' }} bgColor='white' />
                <Typography variant='body1' color='text.primary'>
                  님의 상담이 접수되었으며,
                </Typography>
              </div>
              <div className='flex flex-row items-center gap-1'>
                <CustomTextField placeholder='YYYY.MM.DD' sx={{ width: '138px' }} />
                <Typography variant='body1' color='text.primary'>
                  에 연락 드리겠습니다.{' '}
                </Typography>
              </div>
            </div>
            <div className='px-[20px]'>
              <Button variant='tonal' color='secondary' fullWidth sx={{ pointerEvents: 'none', cursor: 'default' }}>
                더화이트커뮤니케이션(주)
              </Button>
            </div>
          </Box>
          <div className='flex flex-col gap-4 align-center justify-center'>
            <Button variant='contained' color='primary' fullWidth>
              보내기
            </Button>
            <div className='flex align-center justify-center gap-2'>
              <Button
                variant='tonal'
                color='primary'
                size='small'
                startIcon={<i className='tabler-bookmark' />}
                onClick={onOpenTemplate}
              >
                템플릿 선택
              </Button>
            </div>
          </div>
        </Box>
      </Box>
    </Box>
  )
}

export default KakaoSendMessageView
