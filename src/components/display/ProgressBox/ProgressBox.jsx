import { Box, Typography } from '@mui/material'

/**
 * ProgressBox - 진행 단계를 표시하는 컴포넌트
 *
 * @param {Array} items - 진행 항목 배열 [{ icon, text }]
 * @param {number} currentStep - 현재 진행중인 단계 (0부터 시작)
 */
const ProgressBox = ({ items = [], currentStep = 0 }) => {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {items.map((item, index) => {
        const isCompleted = index < currentStep
        const isCurrent = index === currentStep
        const isNext = index > currentStep

        // 상태에 따른 스타일 결정
        let iconBoxSx = {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '6px',
          borderRadius: '6px',
          '& svg, & i': {
            fontSize: '22px'
          }
        }

        if (isCompleted) {
          // variant: tonal, color: primary
          iconBoxSx = {
            ...iconBoxSx,
            backgroundColor: 'var(--mui-palette-primary-lightOpacity)',
            color: 'var(--mui-palette-primary-main)'
          }
        } else if (isCurrent) {
          // variant: contained, color: primary
          iconBoxSx = {
            ...iconBoxSx,
            backgroundColor: 'var(--mui-palette-primary-main)',
            color: 'var(--mui-palette-primary-contrastText)',
            boxShadow: 'var(--mui-customShadows-primary-sm)'
          }
        } else if (isNext) {
          // variant: tonal, color: secondary
          iconBoxSx = {
            ...iconBoxSx,
            backgroundColor: 'var(--mui-palette-secondary-lightOpacity)',
            color: 'var(--mui-palette-secondary-main)'
          }
        }

        return (
          <Box
            key={index}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px',
              borderRadius: '4px'
            }}
          >
            {/* 아이콘 박스 */}
            <Box sx={iconBoxSx}>{typeof item.icon === 'string' ? <i className={item.icon} /> : item.icon}</Box>

            {/* 텍스트 */}
            <Typography
              variant='body1Medium'
              color={isCompleted ? 'text.disabled' : 'text.primary'}
              sx={{ flex: 1, marginLeft: '4px' }}
            >
              {item.text}
            </Typography>
          </Box>
        )
      })}
    </Box>
  )
}

export default ProgressBox
