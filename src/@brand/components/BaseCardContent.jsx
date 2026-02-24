'use client'

// MUI Imports
import { CardContent } from '@mui/material'

// ** 기본 카드 컨텐츠 (공통 스타일, MUI 기본 CardContent 패딩(spacing(6) = 48px) 사용)
// MUI 기본 CardContent 패딩(spacing(6) = 48px) 사용
export const BaseCardContent = ({ children, sx, fullWidth, ...props }) => {
  return (
    <CardContent
      sx={{
        // 기본 패딩 사용 (spacing(6) = 48px)
        // p: 12 제거하여 MUI 기본값 사용
        ...sx
      }}
      {...props}
    >
      {children}
    </CardContent>
  )
}

export default BaseCardContent
