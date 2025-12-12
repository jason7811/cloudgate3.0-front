import { Box } from '@mui/material'
import { BrandCard, BrandCardContent } from '@brand/components'
import { StatusBadge } from './StatusBadge'
import { ItemInfo } from './ItemInfo'
import { ItemActions } from './ItemActions'

/**
 * ItemCard - 재사용 가능한 아이템 카드 컴포넌트
 *
 * @param {object} statusBadge - StatusBadge props { label, variant, getStyles }
 * @param {object} info - ItemInfo props { title, subtitle, metaItems, width, sx }
 * @param {object} actions - ItemActions props { showDivider, dividerPosition, alignItems, gap, sx }
 * @param {ReactNode} children - ItemActions 내부에 렌더링할 액션 컴포넌트들
 * @param {ReactNode} extraContent - info와 같은 선상에 배치할 추가 컨텐츠 (optional)
 * @param {object} cardSx - BrandCard에 적용할 추가 스타일
 * @param {object} contentSx - BrandCardContent에 적용할 추가 스타일
 */
export const ItemCard = ({ statusBadge, info, actions = {}, children, extraContent, cardSx = {}, contentSx = {} }) => {
  return (
    <BrandCard sx={{ mb: 2, ...cardSx }}>
      <BrandCardContent sx={contentSx}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          {/* 상태 배지 */}
          {statusBadge && (
            <StatusBadge label={statusBadge.label} variant={statusBadge.variant} getStyles={statusBadge.getStyles} />
          )}

          {/* 정보 영역 */}
          {info && (
            <ItemInfo
              title={info.title}
              subtitle={info.subtitle}
              metaItems={info.metaItems}
              width={info.width}
              sx={info.sx}
            />
          )}

          {/* 추가 컨텐츠 */}
          {extraContent && (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
                alignItems: 'flex-end',
                ml: 'auto',
                textAlign: 'right'
              }}
            >
              {extraContent}
            </Box>
          )}

          {/* 액션 영역 */}
          {children && (
            <ItemActions
              showDivider={actions.showDivider}
              dividerPosition={actions.dividerPosition}
              alignItems={actions.alignItems}
              gap={actions.gap}
              sx={actions.sx}
            >
              {children}
            </ItemActions>
          )}
        </Box>
      </BrandCardContent>
    </BrandCard>
  )
}
