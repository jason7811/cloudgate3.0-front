'use client'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

// Components
import CloudgateLogo from '@/components/Logo/CloudgateLogo'
import HimartLogo from '@/components/Logo/HimartLogo'

// ** 인증 페이지 헤더 (로고 + 제목)
export default function AuthHeader({
  title,
  subtitle,
  showHimartLogo = false,
  himartSubtitle,
  logoHeight = 30,
  titleAlign = 'center',
  sx
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        width: '100%',
        ...sx
      }}
    >
      {/* 클라우드게이트 로고 */}
      <CloudgateLogo height={logoHeight} />

      {/* 하이마트 로고 + 안내문 (로그인 페이지용) */}
      {showHimartLogo && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            textAlign: 'left',
            gap: 2,
            width: '100%',
            maxWidth: 380,
            mt: 2
          }}
        >
          <HimartLogo height={24} />
          {himartSubtitle && (
            <Typography fontSize='13px' color='secondary'>
              {himartSubtitle}
            </Typography>
          )}
        </Box>
      )}

      {/* 제목 */}
      {title && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: titleAlign === 'center' ? 'center' : 'flex-start',
            textAlign: titleAlign,
            gap: 2,
            width: '100%'
          }}
        >
          <Typography variant='h5'>{title}</Typography>
          {subtitle && (
            <Typography fontSize='13px' color='secondary' sx={{ px: 1 }}>
              {subtitle}
            </Typography>
          )}
        </Box>
      )}
    </Box>
  )
}
