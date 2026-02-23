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

/** 바이트 계산 (EUC-KR 기준: 영문/숫자 1바이트, 한글 2바이트) */
const getByteLength = str => {
  if (!str) return 0
  let bytes = 0
  for (let i = 0; i < str.length; i++) {
    bytes += str.charCodeAt(i) < 128 ? 1 : 2
  }
  return bytes
}

const SMS_BYTE_LIMIT = 90

/** byteSize, hasImage 기준으로 표시 타입 반환 */
const getDisplayType = (byteSize, hasImage) => {
  if (hasImage) return 'MMS'
  return byteSize <= SMS_BYTE_LIMIT ? 'SMS' : 'LMS'
}

const MOCK_TEMPLATES = [
  {
    id: 1,
    title: '예약 확인',
    content: '고객님, 예약이 완료되었습니다. 방문 일시를 확인해 주세요.',
    image: [
      'https://picsum.photos/seed/sms1/400/300',
      'https://picsum.photos/seed/sms2/400/300',
      'https://picsum.photos/seed/sms3/400/300'
    ]
  },
  {
    id: 2,
    title: '배송 안내',
    content:
      '[배송 안내] 주문하신 상품이 출고되었습니다. 배송 조회는 앱에서 확인 가능합니다.[배송 안내] 주문하신 상품이 출고되었습니다. 배송 조회는 앱에서 확인 가능합니다.[배송 안내] 주문하신 상품이 출고되었습니다. 배송 조회는 앱에서 확인 가능합니다.[배송 안내] 주문하신 상품이 출고되었습니다. 배송 조회는 앱에서 확인 가능합니다.',
    image: []
  },
  {
    id: 3,
    title: '결제 완료',
    content: '결제가 정상적으로 완료되었습니다. 이용해 주셔서 감사합니다.',
    image: []
  },
  {
    id: 4,
    title: '회원 혜택',
    content:
      '이번 달 회원 전용 할인 이벤트가 진행 중입니다. 앱에서 자세한 내용을 확인해 보세요. 기한은 말일까지입니다.',
    hasImage: true,
    image: [
      'https://picsum.photos/seed/sms4/400/300',
      'https://picsum.photos/seed/sms5/400/300',
      'https://picsum.photos/seed/sms6/400/300'
    ]
  },
  {
    id: 5,
    title: '단축 안내',
    content: '오늘 14시 오픈. 선착순 50명.',
    image: []
  },
  {
    id: 6,
    title: '캐치콘 이벤트',
    content: '신규 가입 시 웰컴 쿠폰을 드립니다. 지금 바로 앱에서 받아가세요. 유효기간 7일.',
    image: []
  },
  {
    id: 7,
    title: '점검 안내',
    content: '시스템 점검으로 2024.01.15 02:00~05:00 서비스가 일시 중단됩니다. 불편을 드려 죄송합니다.',
    image: []
  },
  {
    id: 8,
    title: '비밀번호 재설정',
    content: '비밀번호 재설정 요청이 접수되었습니다. 본인이 아닐 경우 고객센터로 연락 부탁드립니다.',
    image: []
  },
  {
    id: 9,
    title: '쿠폰 발급',
    content: '고객님께 10% 할인 쿠폰이 발급되었습니다. 마이페이지에서 확인 후 사용해 주세요.',
    image: []
  },
  {
    id: 10,
    title: '장문 공지',
    content:
      '안녕하세요. 2024년 1분기 정기 점검이 예정되어 있습니다. 일시: 1/20 00:00~06:00, 해당 시간에는 일부 서비스 이용이 제한될 수 있사오니 참고 부탁드립니다.',
    image: []
  },
  {
    id: 11,
    title: '이미지 프로모션',
    content: '봄맞이 이벤트가 시작되었습니다. 다양한 혜택을 확인해 보세요.',
    image: []
  },
  {
    id: 12,
    title: '고객 만족 설문',
    content: '서비스 이용 후 간단한 설문에 참여해 주시면 소정의 기프티콘을 드립니다. 링크에서 응답 부탁드립니다.',
    image: []
  }
].map(t => {
  const byteSize = getByteLength(t.content)
  return {
    ...t,
    byteSize,
    type: getDisplayType(byteSize, t.image.length > 0)
  }
})

const TemplateCard = ({ template, selected, onSelect }) => {
  return (
    <Box
      onClick={() => onSelect(template)}
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        width: '252px',
        height: '280px',
        paddingTop: '15px',
        border: '2px solid',
        borderColor: selected ? 'primary.main' : 'divider',
        borderRadius: '8px',
        cursor: 'pointer',
        transition: 'border-color 0.2s'
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, flex: 1, minWidth: 0, width: '100%', px: 4 }}>
        <Typography variant='h6' fontWeight={600} color='text.primary' textAlign='center'>
          {template.title}
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant='InputLabel' color='text.disabled'>
            {template.type} (
            <Box component='span' sx={{ color: 'error.main' }}>
              {template.byteSize}
            </Box>
            /90 byte)
          </Typography>
          {template.image.length > 0 && (
            <i className='tabler-photo' style={{ fontSize: '16px', color: 'text.primary' }} />
          )}
        </Box>
        <Box
          borderTop='1px solid'
          borderBottom='1px solid'
          borderColor='divider'
          py='10px'
          gap='10px'
          sx={{ display: 'flex', flexDirection: 'column' }}
        >
          <Box sx={{ overflow: 'auto', height: '162px' }}>
            {template.image?.length > 0 && (
              <Box sx={{ display: 'flex', flexDirection: 'row', gap: '2px', mb: 2 }}>
                {template.image.map(image => (
                  <Box
                    key={image}
                    component='img'
                    src={image}
                    alt={template.title}
                    sx={{ width: 70, height: 70, objectFit: 'cover', flexShrink: 0 }}
                  />
                ))}
              </Box>
            )}
            <Typography variant='body1' color='text.primary' sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
              {template.content}
            </Typography>
          </Box>
        </Box>
      </Box>
      <Radio
        checked={selected}
        onChange={() => onSelect(template)}
        onClick={e => e.stopPropagation()}
        size='small'
        sx={{ m: 2, p: 0 }}
      />
    </Box>
  )
}

export default function SMSTemplateDialog({ open, onClose, onConfirm }) {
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
    <Dialog open={open} onClose={onClose} fullWidth PaperProps={{ sx: { maxHeight: 930, width: 836, maxWidth: 836 } }}>
      <CustomDialogTitle title='템플릿 선택' />
      <DialogContent sx={{ overflow: 'auto' }}>
        <RadioGroup name='template-radio' sx={{ display: 'flex', flexDirection: 'row', gap: 4 }}>
          {templates.map(t => (
            <TemplateCard key={t.id} template={t} selected={selectedId === t.id} onSelect={handleSelect} />
          ))}
        </RadioGroup>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center' }}>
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
