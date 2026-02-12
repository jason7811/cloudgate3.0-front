'use client'

import { useState } from 'react'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import IconButton from '@/@core/components/mui/IconButton'
import BaseInfoItem from '../ui/BaseInfoItem'
import PersonalTemplateDialog from './dialog/PersonalTemplateDialog'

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
          <TemplateItem content={template.message} />
        </div>
        <div className='px-6 flex flex-row gap-2'>
          <Button variant='outlined' color='primary' size='small' fullWidth>
            템플릿 사용
          </Button>
          <IconButton
            variant='outlined'
            color='secondary'
            size='small'
            sx={{
              width: 30,
              height: 30,
              minWidth: 30,
              minHeight: 30
            }}
          >
            <i className='tabler-edit' />
          </IconButton>
          <IconButton
            variant='outlined'
            color='secondary'
            size='small'
            sx={{
              width: 30,
              height: 30,
              minWidth: 30,
              minHeight: 30
            }}
          >
            <i className='tabler-trash' />
          </IconButton>
        </div>
      </div>
    </Box>
  )
}

const TemplateItem = ({ content }) => {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'start', gap: 2, px: 6, py: '2px' }}>
      <Box sx={{ width: '70px', flexShrink: 0 }}>
        <Typography variant='body2Medium'>내용</Typography>
      </Box>
      <Typography variant='body2' sx={{ whiteSpace: 'pre-line', color: 'text.secondary' }}>
        {content}
      </Typography>
    </Box>
  )
}
const TemplateMockData = [
  {
    templateId: 1,
    message:
      '톡/메일의 경우 메시지 대화창에 바로 보내기 (기존과 동일한 사양으로 적용) 콜의 경우 상담 내용에 해당 내용 자동 입력됨.'
  },
  {
    templateId: 2,
    message: '배송 문의 안내'
  },
  {
    templateId: 3,
    message: '상품 불량 신고'
  },
  {
    templateId: 4,
    message: '할인 쿠폰 안내'
  },
  {
    templateId: 5,
    message: '회원 등급 안내'
  },
  {
    templateId: 6,
    message: '주문 취소 처리'
  }
]

const PersonalTemplateView = () => {
  const [open, setOpen] = useState(false)
  const handleOpen = () => setOpen(true)
  const handleClose = () => setOpen(false)
  return (
    <>
      <BaseInfoItem label='조회' labelMaxWidth='44px' value='templateKeyword' placeholder='검색어 입력' />
      <div className='flex flex-row gap-[10px] px-6 pt-[10px] pb-4 justify-end'>
        <Button variant='contained' color='primary' sx={{ textTransform: 'none', flexShrink: 0 }}>
          조회
        </Button>
      </div>
      <Box
        sx={{
          flexShrink: 0,
          height: 46,
          display: 'flex',
          alignItems: 'center',
          px: 6,
          borderTop: '1px solid',
          borderBottom: '1px solid',
          borderColor: 'divider',
          justifyContent: 'space-between'
        }}
      >
        <Typography variant='h6'>
          템플릿 목록 (<span style={{ color: 'var(--mui-palette-primary-main)' }}>0</span>)
        </Typography>
        <Button variant='tonal' color='primary' size='small' sx={{ minWidth: '52px' }} onClick={handleOpen}>
          등록
        </Button>
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, overflowY: 'auto', maxHeight: '100%' }}>
        {TemplateMockData.map(template => (
          <TemplateItemBox key={template.templateId} template={template} />
        ))}
      </Box>
      <PersonalTemplateDialog open={open} onClose={handleClose} />
    </>
  )
}

export default PersonalTemplateView
