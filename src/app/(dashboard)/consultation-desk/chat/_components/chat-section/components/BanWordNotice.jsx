import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'

/**
 * 금칙어 안내 노티 (입력창 바로 위 배치)
 * - 빨간 테두리, 연한 빨간/핑크 배경
 * - 왼쪽: 빨간 느낌표 아이콘
 * - 가운데: "금칙어 글자색은 배경색과 동일합니다. 마우스 드래그로 확인해주세요."
 * - 오른쪽: 닫기(X) 버튼
 */
// TODO: 실제 소켓을 통해 banWord 수신 시에 뜨도록 설정 필요 (현재는 화면에 표시하는 부분이 없음)
const BanWordNotice = ({ onClose, open = true }) => {
  if (!open) return null

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        maxWidth: '560px',

        px: 4,
        py: 3,
        borderRadius: '8px',
        border: '1px solid',
        borderColor: 'error.main',
        backgroundColor: 'white'
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '30px',
          height: '30px',
          borderRadius: '6px',
          backgroundColor: 'error.lightOpacity',
          flexShrink: 0,
          color: 'error.main'
        }}
      >
        <i className='tabler-alert-circle' style={{ fontSize: '22px' }} />
      </Box>
      <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center', px: 2 }}>
        <Typography variant='body1' color='error.main' sx={{ textAlign: 'center' }}>
          금칙어 글자색은 배경색과 동일합니다. 마우스 드래그로 확인해주세요.
        </Typography>
      </Box>
      <IconButton
        onClick={onClose}
        sx={{
          color: 'error.main',
          p: 1,
          flexShrink: 0,
          '&:hover': {
            backgroundColor: 'error.lightOpacity'
          }
        }}
      >
        <i className='tabler-x' style={{ fontSize: '20px' }} />
      </IconButton>
    </Box>
  )
}

export default BanWordNotice
