'use client'

import { useState, useEffect } from 'react'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import Button from '@mui/material/Button'
import DialogActions from '@mui/material/DialogActions'
import CustomDialogTitle from '@/components/dialog/BaseDialog/CustomDialogTitle'
import TextCountLabel from '@/components/display/TextCountLabel/TextCountLabel'
import ContentWithPlaceholders from './view/KakaoContentWithPlaceholders'

/** 카카오 알림톡 템플릿 목데이터 (buttons, imageList, imgUrl: null 가능) */
const MOCK_TEMPLATES = [
  {
    id: 1835,
    name: '설문조사',
    content: '<%브랜드명%> 고객님! 아래 링크를 눌러 설문조사를 진행해주세요. (방긋)\n\n▶설문조사 :\n<%설문URL%>',
    buttons: null,
    imageList: null,
    imgUrl: null
  },
  {
    id: 1836,
    name: '예약 확인',
    content: '<%브랜드명%> 고객님, 예약이 완료되었습니다. \n방문 일시: <%방문일시%>',
    buttons: null,
    imageList: null,
    imgUrl: null
  },
  {
    id: 1837,
    name: '배송 안내',
    content: '<%브랜드명%> 주문하신 상품이 출고되었습니다. \n배송 조회: <%배송조회URL%>',
    buttons: null,
    imageList: null,
    imgUrl: null
  },
  {
    id: 1838,
    name: '결제 완료',
    content: '결제가 정상적으로 완료되었습니다.\n이용해 주셔서 감사합니다.',
    buttons: null,
    imageList: null,
    imgUrl: null
  },
  {
    id: 1839,
    name: '쿠폰 발급',
    content: '고객님께 <%할인율%> 할인 쿠폰이 발급되었습니다. \n마이페이지에서 확인 후 사용해 주세요.',
    buttons: null,
    imageList: null,
    imgUrl: null
  },
  {
    id: 1840,
    name: '단축 안내',
    content: '오늘 14시 오픈. 선착순 50명.',
    buttons: null,
    imageList: null,
    imgUrl: null
  },
  {
    id: 1842,
    name: '캐치콘 이벤트',
    content: '고객님께 <%할인%> 할인 쿠폰이 발급되었습니다. \n마이페이지에서 확인 후 사용해 주세요.',
    buttons: null,
    imageList: null,
    imgUrl: null
  }
]

const TemplateCard = ({ template, selected, onSelect }) => {
  return (
    <Box
      onClick={() => onSelect(template)}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        width: 252,
        minHeight: 280,
        pt: 2,
        pb: 1,
        px: 2,
        border: '2px solid',
        borderColor: selected ? 'primary.main' : 'divider',
        borderRadius: '8px',
        cursor: 'pointer',
        transition: 'border-color 0.2s',
        boxSizing: 'border-box'
      }}
    >
      <Box sx={{ mb: 2 }}>
        <Typography
          variant='h6'
          fontWeight={600}
          color='text.primary'
          textAlign='center'
          noWrap
          sx={{ flexShrink: 0, mb: 1 }}
        >
          {template.name}
        </Typography>
        <TextCountLabel value={template.content.length} limit={1000} justifyContent='center' />
      </Box>
      {template.imgUrl && (
        <Box
          component='img'
          src={template.imgUrl}
          alt=''
          sx={{ width: '100%', height: 80, objectFit: 'cover', borderRadius: 1, flexShrink: 0, mb: 1 }}
        />
      )}
      <Box
        sx={{
          height: 226,
          flexShrink: 0,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: '6px',
          overflow: 'hidden',
          bgcolor: 'customColors.greyLight'
        }}
      >
        <Box sx={{ flexShrink: 0, bgcolor: '#FFE91A', py: 1, px: '10px' }}>
          <Typography variant='body2' fontWeight={700}>
            알림톡 도착
          </Typography>
        </Box>

        <Box sx={{ flex: 1, minHeight: 0, overflow: 'auto', p: '10px' }}>
          <ContentWithPlaceholders content={template.content} />
        </Box>
        {template.buttons && template.buttons.length > 0 && (
          <Box sx={{ flexShrink: 0, px: 1.5, pb: 1.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            {template.buttons.map((btn, i) => (
              <Button key={i} variant='tonal' color='secondary' fullWidth size='small' sx={{ pointerEvents: 'none' }}>
                {btn.name ?? btn.title ?? '버튼'}
              </Button>
            ))}
          </Box>
        )}
        <Box sx={{ flexShrink: 0, p: '10px' }}>
          <Button
            variant='tonal'
            color='secondary'
            size='small'
            fullWidth
            sx={{ pointerEvents: 'none', cursor: 'default' }}
          >
            더화이트커뮤니케이션(주)
          </Button>
        </Box>
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', my: 1 }}>
        <Radio
          checked={selected}
          onChange={() => onSelect(template)}
          onClick={e => e.stopPropagation()}
          sx={{ mt: 1, p: 0 }}
        />
      </Box>
    </Box>
  )
}

export default function KakaoTemplateDialog({ open, onClose, onConfirm }) {
  const [templates, setTemplates] = useState([])
  const [selectedId, setSelectedId] = useState(null)

  useEffect(() => {
    // TODO: API 연동 시 교체
    setTemplates(MOCK_TEMPLATES)
  }, [])

  const handleSelect = template => {
    setSelectedId(template.id)
  }

  const handleConfirm = () => {
    const selected = templates.find(t => t.id === selectedId)
    if (selected && onConfirm) onConfirm(selected)
    onClose()
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth PaperProps={{ sx: { maxHeight: 998, maxWidth: 888 } }}>
      <CustomDialogTitle title='카카오톡 템플릿 선택' />
      <DialogContent sx={{ overflow: 'auto', pb: 0, px: '50px' }}>
        <RadioGroup name='template-radio' sx={{ display: 'flex', flexDirection: 'row', gap: 4 }}>
          {templates.map(t => (
            <TemplateCard key={t.id} template={t} selected={selectedId === t.id} onSelect={handleSelect} />
          ))}
        </RadioGroup>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', pb: '44px', mt: 6 }}>
        <Button variant='tonal' color='secondary' onClick={onClose}>
          취소
        </Button>
        <Button variant='contained' color='primary' onClick={handleConfirm} disabled={selectedId == null}>
          선택
        </Button>
      </DialogActions>
    </Dialog>
  )
}
