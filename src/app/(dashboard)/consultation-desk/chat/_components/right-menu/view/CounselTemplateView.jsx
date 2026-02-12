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
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogActions from '@mui/material/DialogActions'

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

const TemplateItemBox = ({ template, onUseTemplate, isEnabled = false }) => {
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
          <Button
            variant='outlined'
            color='primary'
            size='small'
            fullWidth
            disabled={!isEnabled}
            onClick={() => onUseTemplate?.(template)}
          >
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
  const { chatRoomId, roomDetail, selectedFromTabValue, setTemplateMessage } = useRightMenuController()
  const [selectedBrandId, setSelectedBrandId] = useState('all')
  const [searchType, setSearchType] = useState('all')
  const [templateKeyword, setTemplateKeyword] = useState('')
  const [templateList, setTemplateList] = useState([])
  const [filteredTemplateList, setFilteredTemplateList] = useState([])
  const [loading, setLoading] = useState(false)
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState(null)
  const brandInfosFromStore = useSelector(state => state.workplaceSlice?.authority?.brandInfos ?? [])
  const currentAgentId = useSelector(state => state.userInfo?.info?.agentId)

  // 템플릿 사용 버튼 활성화 조건 확인
  // 1. chatRoomId가 있어야 함 (현재 채팅방이 선택되어 있어야 함)
  // 2. 입력 가능한 상태여야 함 (ChatInputField가 렌더링되는 조건과 동일)
  //    - WAITING, ASSIGN 상태가 아니어야 함
  //    - SUMMARY_WAITING, TAKE_OVER_ROOM 상태가 아니어야 함
  //    - ACTIVE 또는 HOLD 상태여야 함
  // 3. 현재 사용자가 해당 상담건의 상담사여야 함
  // 4. 전체 탭에서 선택한 경우가 아니어야 함 (전체 탭에서는 입력 불가)
  const isTemplateButtonEnabled = (() => {
    if (!chatRoomId) return false

    // 전체 탭에서 선택한 경우 비활성화
    if (selectedFromTabValue === 'all') return false

    const status = roomDetail?.status
    const roomAgentId = roomDetail?.agent?.id

    // 입력 불가능한 상태 체크 (ChatInputField가 렌더링되지 않는 상태)
    const isWaitingOrAssign = status === 'WAITING' || status === 'ASSIGN'
    const isSummaryWaiting = status === 'SUMMARY_WAITING' || status === 'TAKE_OVER_ROOM'

    // 입력 가능한 상태: WAITING/ASSIGN/SUMMARY_WAITING이 아니고, ACTIVE 또는 HOLD 상태
    const isInputEnabled = !isWaitingOrAssign && !isSummaryWaiting && (status === 'ACTIVE' || status === 'HOLD')

    // 현재 사용자가 상담사인지 확인
    const isCurrentAgent =
      currentAgentId != null && roomAgentId != null && String(currentAgentId) === String(roomAgentId)

    return isInputEnabled && isCurrentAgent
  })()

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

  // 템플릿 필터링 함수
  const filterTemplates = (templates, keyword, type) => {
    if (!keyword || keyword.trim() === '') {
      return templates
    }

    const searchKeyword = keyword.trim().toLowerCase()

    return templates.filter(template => {
      if (type === 'all') {
        // 전체 검색: 제목, 내용, 태그 모두 검색
        const titleMatch = template.question?.toLowerCase().includes(searchKeyword) || false
        const contentMatch = template.answer?.toLowerCase().includes(searchKeyword) || false
        const tagLabels = Array.isArray(template.tags)
          ? template.tags
              .map(tag => (typeof tag === 'string' ? tag : tag?.searchKey || tag?.name || ''))
              .join(' ')
              .toLowerCase()
          : ''
        const tagMatch = tagLabels.includes(searchKeyword)

        return titleMatch || contentMatch || tagMatch
      } else if (type === 'title') {
        // 제목만 검색
        return template.question?.toLowerCase().includes(searchKeyword) || false
      } else if (type === 'content') {
        // 내용만 검색
        return template.answer?.toLowerCase().includes(searchKeyword) || false
      } else if (type === 'tags') {
        // 태그만 검색
        const tagLabels = Array.isArray(template.tags)
          ? template.tags
              .map(tag => (typeof tag === 'string' ? tag : tag?.searchKey || tag?.name || ''))
              .join(' ')
              .toLowerCase()
          : ''
        return tagLabels.includes(searchKeyword)
      }
      return true
    })
  }

  // 조회 버튼 클릭 핸들러
  const handleSearch = () => {
    const filtered = filterTemplates(templateList, templateKeyword, searchType)
    setFilteredTemplateList(filtered)
  }

  // 템플릿 사용 버튼 클릭 핸들러
  const handleUseTemplate = template => {
    setSelectedTemplate(template)
    setTemplateDialogOpen(true)
  }

  // 다이얼로그 닫기 핸들러
  const handleCloseDialog = () => {
    setTemplateDialogOpen(false)
    setSelectedTemplate(null)
  }

  // 템플릿 전송 방법 선택 핸들러
  const handleTemplateSendMethod = method => {
    if (!selectedTemplate?.answer) {
      handleCloseDialog()
      return
    }

    if (method === 'edit') {
      // 수정 후 보내기: ChatInputField의 인풋창에 텍스트 설정
      setTemplateMessage(selectedTemplate.answer, 'set')
    } else if (method === 'send') {
      // 즉시 보내기: ChatInputField에서 즉시 전송
      setTemplateMessage(selectedTemplate.answer, 'send')
    }
    handleCloseDialog()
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
        // 초기 로드 시 필터링 없이 전체 리스트 표시
        setFilteredTemplateList(formattedTemplates)
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setTemplateList([])
          setFilteredTemplateList([])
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
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        handleSearch()
                      }
                    }}
                  />
                </Box>
              </Box>
            }
          />
        </Box>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', justifyContent: 'flex-end', px: 6, pb: 4 }}>
          <Button
            variant='contained'
            color='primary'
            sx={{ textTransform: 'none', flexShrink: 0 }}
            onClick={handleSearch}
          >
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
          템플릿 목록 (
          <span style={{ color: 'var(--mui-palette-primary-main)' }}>
            {filteredTemplateList.length} / {templateList.length}
          </span>
          )
        </Typography>
      </Box>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
          overflowY: 'auto',
          maxHeight: '100%',
          flex: 1,
          minHeight: 0
        }}
      >
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1, minHeight: 0 }}>
            <Typography variant='body2' color='text.secondary'>
              로딩 중...
            </Typography>
          </Box>
        ) : filteredTemplateList.length === 0 ? (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              flex: 1,
              minHeight: 0,
              gap: '10px'
            }}
          >
            <i className='tabler-mood-empty' style={{ fontSize: 24, color: 'var(--mui-palette-text-secondary)' }} />
            <Typography variant='body2' color='text.secondary'>
              {templateList.length === 0 ? '상담 템플릿이 없습니다.' : '검색 결과가 없습니다.'}
            </Typography>
          </Box>
        ) : (
          filteredTemplateList.map(template => (
            <TemplateItemBox
              key={template.id}
              template={template}
              onUseTemplate={handleUseTemplate}
              isEnabled={isTemplateButtonEnabled}
            />
          ))
        )}
      </Box>

      {/* 템플릿 전송 방법 선택 다이얼로그 */}
      <Dialog
        open={templateDialogOpen}
        onClose={handleCloseDialog}
        maxWidth={false}
        sx={{
          '& .MuiDialog-paper': {
            width: '600px',
            maxWidth: '600px',
            margin: 'auto'
          }
        }}
      >
        <DialogContent>
          <DialogContentText>템플릿을 보내실 방법을 선택해주세요</DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 6, pb: 6, gap: 1 }}>
          <div>
            <Button
              name='edit'
              variant='tonal'
              color='secondary'
              onClick={() => handleTemplateSendMethod('edit')}
              sx={{ flex: 1 }}
            >
              수정 후 보내기
            </Button>
            <Button
              name='send'
              variant='contained'
              color='primary'
              onClick={() => handleTemplateSendMethod('send')}
              sx={{ flex: 1 }}
            >
              즉시 보내기
            </Button>
          </div>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default CounselTemplateView
