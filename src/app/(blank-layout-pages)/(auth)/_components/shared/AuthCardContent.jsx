'use client'

// MUI Imports
import CardContent from '@mui/material/CardContent'

// ** 인증 페이지 카드 컨텐츠 (공통 스타일)
export default function AuthCardContent({ children, sx, ...props }) {
  return (
    <CardContent
      sx={{
        p: 12,
        '&:last-child': { paddingBottom: theme => `${theme.spacing(12)} !important` },
        ...sx
      }}
      {...props}
    >
      {children}
    </CardContent>
  )
}
