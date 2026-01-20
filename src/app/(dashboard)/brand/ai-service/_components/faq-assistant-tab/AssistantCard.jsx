'use client'

import { useSearchParams, useRouter } from 'next/navigation'

/* Mui Imports */
import { Box, Typography } from '@mui/material'

/* Custom Components Imports */
import { ItemCard } from '@/components/cards/ItemCard'

/* Constants Imports */
import { ASSISTANT_STATUS_LABELS } from '@/app/(dashboard)/brand/ai-service/_components/faq-assistant-tab/shared/const'
import { AssistantStatusStyles } from '@/app/(dashboard)/brand/ai-service/_components/faq-assistant-tab/shared/styles'

/**
 * 어시스턴트 카드 컴포넌트
 */
export const AssistantCard = ({ assistant, brandCustomOptionMap, onDelete }) => {
  const { id, name, description, faqCount } = assistant
  const { customOption, customOptionId, customOptionJson, defaultOption, definitionName } = brandCustomOptionMap
  // const isSyncing = status === 'syncing'
  const isSyncing = customOptionJson.useAssistanceId && id === customOptionJson.uploadAssistanceId ? true : false
  const status =
    customOptionJson.useAssistanceId && id === customOptionJson.useAssistanceId
      ? 'active'
      : customOptionJson.useAssistanceId && id === customOptionJson.uploadAssistanceId
        ? 'syncing'
        : 'inactive'
  const searchParams = useSearchParams()
  const router = useRouter()
  const brandId = searchParams.get('brandId')
  const useAssistanceId = customOptionJson.useAssistanceId

  console.log('AssistantCard id : ', id)
  console.log('AssistantCard name : ', name)
  // console.log('AssistantCard description : ', description)
  // console.log('AssistantCard status : ', status)
  // console.log('AssistantCard faqCount : ', faqCount)

  // console.log('AssistantCard customOption : ', customOption)
  // console.log('AssistantCard customOptionId : ', customOptionId)
  // console.log('AssistantCard customOptionJson : ', customOptionJson)
  // console.log('AssistantCard defaultOption : ', defaultOption)
  console.log('AssistantCard useAssistanceId : ', useAssistanceId)

  const handleEdit = () => {
    router.push(
      `/brand/ai-service/edit?brandId=${brandId}&assistantId=${id}&tab=ai%20faq&useAssistanceId=${useAssistanceId}`
    )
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
            valueColor: 'primary.main',
            valueVariant: 'body2'
          }
        ]
      : []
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
      <Typography variant='body1Medium' component='span' color='text.subtitle' sx={{ textAlign: 'right' }}>
        등록된 FAQ
      </Typography>
      <Typography variant='h6' component='span' color='text.primary' sx={{ textAlign: 'right' }}>
        {faqCount || 0}개
      </Typography>
    </Box>
  )

  return (
    <ItemCard
      statusBadge={statusBadge}
      info={info}
      extraContent={!isSyncing ? extraContent : undefined}
      actions={{
        showDivider: true,
        hasButtons: isSyncing
          ? {
              // 동기화 중일 때는 보기 버튼만 표시
              onView: () => {}
            }
          : {
              // 일반 상태일 때는 수정/삭제 버튼 표시
              onEdit: handleEdit,
              onDelete: onDelete
            }
      }}
    />
  )
}
