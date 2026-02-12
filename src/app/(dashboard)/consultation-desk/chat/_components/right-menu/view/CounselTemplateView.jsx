'use client'

import { useState, useEffect } from 'react'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { SelectTwc } from '@/components/forms/SelectTwc'
import CustomTextField from '@/@core/components/mui/TextField'
import Button from '@mui/material/Button'
import BaseInfoItem from '../ui/BaseInfoItem'
import { useSelector } from 'react-redux'
import Chip from '@mui/material/Chip'
import api from '@/api/deskApi'
import { useRightMenuController } from '../../shared'

const TEMPLATE_TYPE_LIST = [
  { id: 'title', name: '제목' },
  { id: 'content', name: '내용' },
  { id: 'tags', name: '태그' }
]

/** "yyyy-mm-dd hh:mm:ss" → { datePart: "yyyy-mm-dd", timePart: "hh:mm" } (초 제외) */
const formatCreateDate = str => {
  if (!str || typeof str !== 'string') return { datePart: '', timePart: '' }
  const [datePart, timeFull] = str.trim().split(/\s+/)
  const timePart = timeFull ? timeFull.slice(0, 5) : '' // "hh:mm:ss" → "hh:mm"
  return { datePart: datePart || '', timePart }
}

const TemplateItemBox = ({ template }) => {
  // tags가 배열인 경우 처리 (API 응답은 [{id, searchKey}] 형태)
  const tagLabels = Array.isArray(template.tags)
    ? template.tags.map(tag => (typeof tag === 'string' ? tag : tag?.searchKey || tag?.name || ''))
    : []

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
                {tagLabels.map((tag, index) => (
                  <Chip
                    key={tag || index}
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
  const { chatRoomId, roomDetail } = useRightMenuController()
  const [selectedBrandId, setSelectedBrandId] = useState('all')
  const [searchType, setSearchType] = useState('all')
  const [templateKeyword, setTemplateKeyword] = useState('')
  const [templateList, setTemplateList] = useState([])
  const [loading, setLoading] = useState(false)
  const brandInfosFromStore = useSelector(state => state.workplaceSlice?.authority?.brandInfos ?? [])

  // 채팅방이 선택되어 있으면 해당 브랜드로 고정
  const fixedBrandId = chatRoomId ? roomDetail?.brand?.id : null
  const isBrandFixed = !!fixedBrandId

  // 채팅방이 선택되어 있으면 해당 브랜드 ID 사용, 없으면 선택된 브랜드 사용
  useEffect(() => {
    if (fixedBrandId) {
      setSelectedBrandId(fixedBrandId)
    }
  }, [fixedBrandId])

  const handleBrandSelectChange = (field, data) => {
    // 채팅방이 선택되어 있으면 브랜드 변경 불가
    if (isBrandFixed) return
    const selectedValue = data?.[field]
    setSelectedBrandId(selectedValue || 'all')
  }

  const handleSearchTypeChange = (field, data) => {
    setSearchType(data?.[field] || 'all')
  }

  // 템플릿 목록 조회
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)

    // sendData 객체 생성 - selectedBrandId가 'all'이면 brandId 파라미터 제외
    const sendData = {
      page: 1,
      size: 9999999,
      templateType: 'TEXT'
    }

    // selectedBrandId가 'all'이 아니면 brandId 추가
    if (selectedBrandId !== 'all' && selectedBrandId) {
      sendData.brandId = selectedBrandId
    }

    api
      .chatRoomTab()
      .getMailTemplateList({
        sendData
      })
      .then(res => {
        if (controller.signal.aborted) return

        // API 응답 데이터 처리
        const raw = res?.data?.data ?? res?.data?.content ?? res?.data ?? []
        const templates = Array.isArray(raw) ? raw : []

        // 응답 데이터를 화면에 표시할 형태로 변환
        const formattedTemplates = templates.map(template => ({
          id: template.id,
          question: template.question || '',
          answer: template.answer || '',
          tags: template.tags || [],
          createDate: template.createDate || ''
        }))

        setTemplateList(formattedTemplates)
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setTemplateList([])
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })

    return () => controller.abort()
  }, [selectedBrandId, brandInfosFromStore, fixedBrandId])

  return (
    <>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Box>
          <BaseInfoItem
            label='지점명'
            labelMaxWidth='44px'
            content={
              <SelectTwc
                value={selectedBrandId}
                listData={{ id: 'brandId', data: brandInfosFromStore }}
                callbackData={data => handleBrandSelectChange('brandId', data)}
                useAll={true}
                isDisabled={isBrandFixed}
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
                    value={searchType}
                    listData={{ id: 'searchType', data: TEMPLATE_TYPE_LIST }}
                    callbackData={data => handleSearchTypeChange('searchType', data)}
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
          템플릿 목록 (<span style={{ color: 'var(--mui-palette-primary-main)' }}>{templateList.length}</span>)
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, overflowY: 'auto', maxHeight: '100%' }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
            <Typography variant='body2' color='text.secondary'>
              로딩 중...
            </Typography>
          </Box>
        ) : templateList.length === 0 ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
            <Typography variant='body2' color='text.secondary'>
              템플릿이 없습니다.
            </Typography>
          </Box>
        ) : (
          templateList.map(template => <TemplateItemBox key={template.id} template={template} />)
        )}
      </Box>
    </>
  )
}

export default CounselTemplateView
