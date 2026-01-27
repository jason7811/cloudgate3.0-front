import { Box } from '@mui/material'

import { BaseCard, BaseCardContent } from '@brand/components'
import { StatusBadge } from './StatusBadge'
import { ItemInfo } from './ItemInfo'
import { ItemActions } from './ItemActions'

/**
 * ItemCard - 재사용 가능한 아이템 카드 컴포넌트
 *
 * @param {object} statusBadge - StatusBadge props { label, variant, getStyles }
 * @param {object} info - ItemInfo props { title, subtitle, metaItems, width, sx }
 * @param {object} actions - ItemActions props {
 *   showDivider, dividerPosition, alignItems, gap, sx,
 *   hasButtons: { onView, onEdit, onDelete, disabled }
 * }
 * @param {ReactNode} children - ItemActions 내부에 렌더링할 추가 액션 컴포넌트들 (optional)
 * @param {ReactNode} extraContent - info와 같은 선상에 배치할 추가 컨텐츠 (optional)
 * @param {object} cardSx - BaseCard에 적용할 추가 스타일
 * @param {object} contentSx - BaseCardContent에 적용할 추가 스타일
 */
export const ItemCard = ({ statusBadge, info, actions = {}, children, extraContent, cardSx = {}, contentSx = {} }) => {
  const hasActions = actions.hasButtons || children

  return (
    <BaseCard sx={{ mb: 2, ...cardSx }}>
      <BaseCardContent sx={contentSx}>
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
              onClick={actions.hasButtons?.onEdit}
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
              onClick={actions.hasButtons.onEdit}
            >
              {extraContent}
            </Box>
          )}

          {/* 액션 영역 */}
          {hasActions && (
            <ItemActions showDivider={actions.showDivider} hasButtons={actions.hasButtons} sx={actions.sx} />
          )}
        </Box>
      </BaseCardContent>
    </BaseCard>
  )
}
