import React from 'react'
import Card from '@mui/material/Card'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { RIGHT_MENU_VIEW, useRightMenuController } from '../shared'
import {
  CustomerInfoView,
  OrderInfoView,
  ProductSearchView,
  ProductDetailView,
  AiFaqAssistantView,
  CounselTemplateView,
  PersonalTemplateView,
  CounselHistoryView,
  CounselNoteView
} from './view'

function RightMenu() {
  const { chatRoomId, selectedView } = useRightMenuController()

  const title = (() => {
    switch (selectedView) {
      case RIGHT_MENU_VIEW.CUSTOMER_INFO:
        return '고객 정보'
      case RIGHT_MENU_VIEW.ORDER_INFO:
        return '주문 정보'
      case RIGHT_MENU_VIEW.PRODUCT_SEARCH:
        return '상품 검색'
      case RIGHT_MENU_VIEW.PRODUCT_DETAIL:
        return '상품 정보'
      case RIGHT_MENU_VIEW.AI_FAQ_ASSISTANT:
        return 'AI FAQ 어시스턴트'
      case RIGHT_MENU_VIEW.COUNSEL_TEMPLATE:
        return '상담 템플릿'
      case RIGHT_MENU_VIEW.PERSONAL_TEMPLATE:
        return '개인 템플릿'
      case RIGHT_MENU_VIEW.COUNSEL_HISTORY:
        return '상담 내역'
      case RIGHT_MENU_VIEW.COUNSEL_NOTE:
        return '상담 기록 입력'
      default:
        return '고객 정보'
    }
  })()

  const content = (() => {
    switch (selectedView) {
      case RIGHT_MENU_VIEW.CUSTOMER_INFO:
        return <CustomerInfoView />
      case RIGHT_MENU_VIEW.ORDER_INFO:
        return <OrderInfoView />
      case RIGHT_MENU_VIEW.PRODUCT_SEARCH:
        return <ProductSearchView />
      case RIGHT_MENU_VIEW.PRODUCT_DETAIL:
        return <ProductDetailView />
      case RIGHT_MENU_VIEW.AI_FAQ_ASSISTANT:
        return <AiFaqAssistantView />
      case RIGHT_MENU_VIEW.COUNSEL_TEMPLATE:
        return <CounselTemplateView />
      case RIGHT_MENU_VIEW.PERSONAL_TEMPLATE:
        return <PersonalTemplateView />
      case RIGHT_MENU_VIEW.COUNSEL_HISTORY:
        return <CounselHistoryView />
      case RIGHT_MENU_VIEW.COUNSEL_NOTE:
        return <CounselNoteView />
      default:
        return <CustomerInfoView />
    }
  })()

  return (
    <Card sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <Box sx={{ p: '17px', pl: '24px', pr: 3, flexShrink: 0 }}>
        <Typography variant='h6'>{title}</Typography>
      </Box>
      <Box sx={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>{content}</Box>
    </Card>
  )
}

export default RightMenu
