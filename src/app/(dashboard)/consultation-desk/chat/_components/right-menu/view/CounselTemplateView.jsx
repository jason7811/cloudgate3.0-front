'use client'

import { useState } from 'react'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { SelectTwc } from '@/components/forms/SelectTwc'
import CustomTextField from '@/@core/components/mui/TextField'
import Button from '@mui/material/Button'
import BaseInfoItem from '../ui/BaseInfoItem'
import { useSelector } from 'react-redux'
import Chip from '@mui/material/Chip'

const TEMPLATE_TYPE_LIST = [
  { id: 'title', name: '제목' },
  { id: 'content', name: '내용' },
  { id: 'tags', name: '태그' }
]

const TemplateMockData = [
  {
    id: 1,
    question: '환불 및 교환 안내',
    answer:
      '고객님의 환불 및 교환 요청을 접수해드리겠습니다. 주문번호와 상품명을 알려주시면 빠르게 처리해드리겠습니다.',
    tags: ['환불', '교환', '고객서비스'],
    createDate: '2025-01-15 10:12:12',
    type: '상담 템플릿'
  },
  {
    id: 2,
    question: '배송 문의 안내',
    answer: '배송 관련 문의사항을 확인 중입니다. 주문번호를 알려주시면 현재 배송 상태를 확인해드리겠습니다.',
    tags: ['배송', '문의'],
    createDate: '2025-01-20 10:14:12',
    type: '상담 템플릿'
  },
  {
    id: 3,
    question: '상품 불량 신고',
    answer: '상품 불량으로 인한 불편을 드려 죄송합니다. 사진과 함께 상세 내용을 알려주시면 즉시 처리해드리겠습니다.',
    tags: ['불량', '교환', '신고'],
    createDate: '2025-02-01 10:15:12',
    type: '상담 템플릿'
  },
  {
    id: 4,
    question: '할인 쿠폰 안내',
    answer: '고객님께 특별 할인 쿠폰을 발급해드렸습니다. 쿠폰번호를 확인하시고 결제 시 적용해주세요.',
    tags: ['쿠폰', '할인', '이벤트'],
    createDate: '2025-02-05 10:16:12',
    type: '개인 템플릿'
  },
  {
    id: 5,
    question: '회원 등급 안내',
    answer: '고객님의 현재 회원 등급과 혜택을 안내해드립니다. 추가 문의사항이 있으시면 언제든지 말씀해주세요.',
    tags: ['회원', '등급', '혜택'],
    createDate: '2025-02-08 10:17:12',
    type: '개인 템플릿'
  },
  {
    id: 6,
    question: '주문 취소 처리',
    answer:
      '주문 취소 요청을 확인했습니다. 취소 사유를 알려주시면 처리해드리겠습니다. 환불은 영업일 기준 3-5일 소요됩니다.',
    tags: ['주문취소', '환불'],
    createDate: '2025-02-10 10:18:12',
    type: '상담 템플릿'
  }
]

/** "yyyy-mm-dd hh:mm:ss" → { datePart: "yyyy-mm-dd", timePart: "hh:mm" } (초 제외) */
const formatCreateDate = str => {
  if (!str || typeof str !== 'string') return { datePart: '', timePart: '' }
  const [datePart, timeFull] = str.trim().split(/\s+/)
  const timePart = timeFull ? timeFull.slice(0, 5) : '' // "hh:mm:ss" → "hh:mm"
  return { datePart: datePart || '', timePart }
}

const TemplateItemBox = ({ template }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        py: 4,
        borderBottom: '1px solid',
        borderColor: 'divider'
      }}
    >
      <div className='flex flex-col gap-[15px]'>
        <div className='flex flex-col gap-1'>
          <TemplateItem title='제목' description={template.question} />
          <TemplateItem title='내용' description={template.answer} />
          <TemplateItem
            title='태그'
            content={
              <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                {template.tags.map(tag => (
                  <Chip
                    key={tag}
                    label={tag}
                    size='small'
                    variant='tonal'
                    color='secondary'
                    sx={{ minWidth: '24px' }}
                  />
                ))}
              </Box>
            }
          />
          <TemplateItem
            title='등록일'
            content={(() => {
              const { datePart, timePart } = formatCreateDate(template.createDate)
              return (
                <Box component='span' sx={{ display: 'inline-flex', alignItems: 'baseline', gap: 0.5 }}>
                  <Typography component='span' variant='body2' color='text.secondary'>
                    {datePart}
                  </Typography>
                  {timePart && (
                    <Typography component='span' variant='body2' color='text.disabled'>
                      {timePart}
                    </Typography>
                  )}
                </Box>
              )
            })()}
          />
        </div>
        <div className='px-6'>
          <Button variant='outlined' color='primary' size='small' fullWidth>
            템플릿 사용
          </Button>
        </div>
      </div>
    </Box>
  )
}

const TemplateItem = ({ title, description = '', content }) => {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 2, px: 6, py: '2px' }}>
      <Box sx={{ width: '70px', flexShrink: 0 }}>
        <Typography variant='body2Medium'>{title}</Typography>
      </Box>
      {content ? (
        content
      ) : (
        <Typography
          variant='body2'
          sx={{
            whiteSpace: 'pre-line',
            color: 'text.secondary'
          }}
        >
          {description}
        </Typography>
      )}
    </Box>
  )
}

const CounselTemplateView = () => {
  const [templateType, setTemplateType] = useState('all')
  const [templateKeyword, setTemplateKeyword] = useState('')
  const brandInfosFromStore = useSelector(state => state.workplaceSlice?.authority?.brandInfos ?? [])
  const handleSelectChange = (field, data) => {
    setTemplateType(data?.[field])
  }

  return (
    <>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Box>
          <BaseInfoItem
            label='지점명'
            labelMaxWidth='44px'
            content={
              <SelectTwc
                value={templateType}
                listData={{ id: 'templateType', data: brandInfosFromStore }}
                callbackData={data => handleSelectChange('templateType', data)}
                useAll={true}
              />
            }
          />
          <BaseInfoItem
            label='조회'
            labelMaxWidth='44px'
            content={
              <Box sx={{ display: 'flex', gap: 1, width: '100%', flex: 1, minWidth: 0 }}>
                <Box sx={{ width: '120px', flexShrink: 0 }}>
                  <SelectTwc
                    value={templateType}
                    listData={{ id: 'templateType', data: TEMPLATE_TYPE_LIST }}
                    callbackData={data => handleSelectChange('templateType', data)}
                    useAll={true}
                  />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <CustomTextField
                    fullWidth
                    placeholder='검색어 입력'
                    value={templateKeyword}
                    onChange={e => setTemplateKeyword(e.target.value)}
                  />
                </Box>
              </Box>
            }
          />
        </Box>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', justifyContent: 'flex-end', px: 6, pb: 4 }}>
          <Button variant='contained' color='primary' sx={{ textTransform: 'none', flexShrink: 0 }}>
            조회
          </Button>
        </Box>
      </Box>
      <Box
        sx={{
          flexShrink: 0,
          height: 46,
          display: 'flex',
          alignItems: 'center',
          px: 6,
          borderTop: '1px solid',
          borderBottom: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Typography variant='h6'>
          템플릿 목록 (<span style={{ color: 'var(--mui-palette-primary-main)' }}>0</span>)
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, overflowY: 'auto', maxHeight: '100%' }}>
        {TemplateMockData.map(template => (
          <TemplateItemBox key={template.id} template={template} />
        ))}
      </Box>
    </>
  )
}

export default CounselTemplateView
