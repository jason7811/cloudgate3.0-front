'use client'

import { Box, Divider, Typography } from '@mui/material'
import { useParams } from 'next/navigation'
import { useRouter } from 'next/navigation'
import { ItemCard, ItemEditDeleteButtons, ItemViewButton } from '@components/ItemCard'
import { ASSISTANT_STATUS_LABELS, AssistantStatusStyles } from '@features/brand/ai-service/lib/styles'

/**
 * 어시스턴트 카드 컴포넌트
 */
export const AssistantCard = ({ assistant, onDelete }) => {
  const { id, name, description, status, faqs } = assistant
  const isSyncing = status === 'syncing'
  const params = useParams()
  const router = useRouter()

  const handleEdit = () => {
    router.push(`/brand/${params.brandId}/ai-service/edit?assistantId=${id}&tab=ai%20faq`)
  }

  // 상태 배지 설정
  const statusBadge = {
    label: ASSISTANT_STATUS_LABELS[status] || status,
    variant: 'assistant',
    getStyles: theme => AssistantStatusStyles[status]?.(theme) || AssistantStatusStyles.inactive(theme)
  }

  // 정보 영역 설정
  const info = {
    title: name,
    subtitle: description,
    metaItems: isSyncing
      ? [
          {
            label: '',
            value: `새로운 설정으로 어시스턴트가 동기화 중입니다.\n설정된 내용을 확인하시려면 새로고침을 해주세요.`,
            valueColor: 'primary.main'
          }
        ]
      : []
  }

  // 액션 영역 설정
  const actions = {
    alignItems: 'stretch',
    gap: '24px'
  }

  // 등록된 FAQ 영역 (name, description과 같은 선상에 배치)
  const extraContent = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'flex-end',
        gap: '4px',
        marginRight: '8px'
      }}
    >
      <Typography variant='body1' component='span' color='text.subtitle' sx={{ fontWeight: '500', textAlign: 'right' }}>
        등록된 FAQ
      </Typography>
      <Typography variant='h6' component='span' color='text.primary' sx={{ textAlign: 'right' }}>
        {faqs?.length || 0}개
      </Typography>
    </Box>
  )

  return (
    <ItemCard
      statusBadge={statusBadge}
      info={info}
      actions={actions}
      extraContent={!isSyncing ? extraContent : undefined}
    >
      <Divider orientation='vertical' flexItem sx={{ height: '67px' }} />
      {isSyncing ? (
        // 동기화 중일 때는 보기 버튼만 표시
        <ItemViewButton />
      ) : (
        // 일반 상태일 때는 수정/삭제 버튼 표시
        <>
          <ItemEditDeleteButtons onEdit={handleEdit} onDelete={onDelete} />
        </>
      )}
    </ItemCard>
  )
}
