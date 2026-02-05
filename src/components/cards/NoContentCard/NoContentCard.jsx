import React from 'react'

import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

import { BaseCard, BaseCardContent } from '@/@brand/components'
import { CONTENT_WIDTH } from '@/@brand/config/sizeConfig'

/**
 * NoContentCard - 빈 상태를 표시하는 공통 컴포넌트
 *
 * @param {string|ReactNode} message - 표시할 메시지 (기본값: '등록된 데이터가 없습니다.')
 *                                      문자열인 경우 \n을 줄바꿈으로 처리
 *                                      ReactNode인 경우 그대로 렌더링
 * @param {string} icon - 아이콘 클래스명 (기본값: 'tabler-mood-empty')
 * @param {string} height - 카드 높이 (기본값: '260px')
 * @param {string} width - 카드 가로 길이 (기본값: CONTENT_WIDTH). '100%' 전달 시 풀사이즈(컨테이너 전체)
 * @param {boolean} fullWidth - true이면 min/max 제한 없이 가로 100% (width='100%'와 동일)
 * @param {object} sx - 추가 스타일
 */
export const NoContentCard = ({
  message,
  icon = 'tabler-mood-empty',
  height = '260px',
  width = CONTENT_WIDTH,
  fullWidth: fullWidthProp = false,
  children,
  shadow = true,
  sx
}) => {
  // width='100%' 또는 fullWidth 전달 시 BaseCard에 fullWidth로 전달 (풀사이즈 적용)
  const fullWidth = fullWidthProp || width === '100%'
  const defaultMessage = '등록된 데이터가 없습니다.'

  // 메시지 렌더링 함수
  const renderMessage = () => {
    if (!message) {
      return defaultMessage
    }

    // ReactNode인 경우 그대로 반환
    if (typeof message !== 'string') {
      return message
    }

    // 문자열인 경우 그대로 반환 (whiteSpace: 'pre-line'으로 줄바꿈 처리)
    return message
  }

  return (
    <BaseCard
      fullWidth={fullWidth}
      sx={{ height: height, boxShadow: shadow ? 'var(--mui-customShadows-md)' : 'none', ...sx }}
    >
      <BaseCardContent
        sx={{
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <Grid container justifyContent='center' alignItems='center' flexDirection='column' spacing='10px'>
          <Box
            sx={{
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <i className={`${icon} text-[24px] text-extra-main`} />
          </Box>
          <Typography variant='body2' color='text.secondary' align='center' sx={{ whiteSpace: 'pre-line' }}>
            {renderMessage()}
          </Typography>
          {children}
        </Grid>
      </BaseCardContent>
    </BaseCard>
  )
}

export default NoContentCard
