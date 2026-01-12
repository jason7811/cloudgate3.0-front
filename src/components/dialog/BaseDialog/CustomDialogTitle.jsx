import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'

/**
 * CustomDialogTitle - 커스텀 다이얼로그 제목 컴포넌트
 * 공통 Typography 패턴을 제공하는 재사용 가능한 컴포넌트
 *
 * 사용 방법:
 * <CustomDialogTitle title="제목" subtitle="부제목" />
 */
const CustomDialogTitle = ({ title, subtitle, titleSx }) => {
  return (
    <DialogTitle
      sx={{
        pt: '44px',
        textAlign: 'center',
        fontSize: '26px',
        ...titleSx
      }}
    >
      <Typography component='div' variant='h4' sx={{ paddingBottom: subtitle ? '8px' : 0 }}>
        {title}
      </Typography>
      {subtitle && (
        <Typography component='div' variant='body1' color='text.secondary'>
          {subtitle}
        </Typography>
      )}
    </DialogTitle>
  )
}

export default CustomDialogTitle
