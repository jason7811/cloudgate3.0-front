'use client'

import { useState, useEffect, useCallback } from 'react'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import IconButton from '@/@core/components/mui/IconButton'
import BaseInfoItem from '../ui/BaseInfoItem'
import PersonalTemplateDialog from './dialog/PersonalTemplateDialog'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogActions from '@mui/material/DialogActions'
import api from '@/api/deskApi'
import { useRightMenuController } from '../../shared'
import { useSelector } from 'react-redux'
import { AlertTwc, useAlert } from '@/components/dialog/AlertTwc'

const TemplateItemBox = ({ template, onEdit, onUseTemplate, onDelete, isEnabled = false }) => {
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
            onClick={() => onEdit?.(template)}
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
            onClick={() => onDelete?.(template)}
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
  const { chatRoomId, roomDetail, selectedFromTabValue, setTemplateMessage } = useRightMenuController()
  const [open, setOpen] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState(null)
  const [allTemplateList, setAllTemplateList] = useState([])
  const [templateList, setTemplateList] = useState([])
  const [searchKeyword, setSearchKeyword] = useState('')
  const [loading, setLoading] = useState(false)
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState(null)
  const [deletingTemplate, setDeletingTemplate] = useState(null)
  const { alertOpen, alertMessage, showAlert, closeAlert } = useAlert()

  // 개인 템플릿 목록 조회 함수
  const fetchTemplateList = useCallback(() => {
    setLoading(true)

    api
      .chatRoomTab()
      .getCustomTemplateList({
        sendData: {}
      })
      .then(res => {
        // API 응답 데이터 처리
        const raw = res?.data?.data ?? res?.data?.content ?? res?.data ?? []
        const templates = Array.isArray(raw) ? raw : []

        // 응답 데이터를 화면에 표시할 형태로 변환
        const formattedTemplates = templates.map(template => ({
          templateId: template.templateId ?? template.id,
          message: template.message ?? template.content ?? ''
        }))

        setAllTemplateList(formattedTemplates)
        setTemplateList(formattedTemplates)
      })
      .catch(() => {
        setAllTemplateList([])
        setTemplateList([])
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  // 개인 템플릿 목록 조회 (초기 로드)
  useEffect(() => {
    fetchTemplateList()
  }, [fetchTemplateList])

  const handleOpen = () => {
    setEditingTemplate(null)
    setOpen(true)
  }

  const handleClose = () => {
    setEditingTemplate(null)
    setOpen(false)
  }

  const handleEdit = template => {
    setEditingTemplate(template)
    setOpen(true)
  }

  const handleSaveSuccess = savedTemplate => {
    // 저장 성공 후 델타 업데이트: API 응답 데이터로 로컬 상태만 업데이트
    if (savedTemplate) {
      if (editingTemplate) {
        // 수정: 해당 항목만 업데이트
        setAllTemplateList(prev =>
          prev.map(t =>
            t.templateId === savedTemplate.templateId || t.templateId === editingTemplate.templateId
              ? {
                  templateId: savedTemplate.templateId ?? savedTemplate.id ?? editingTemplate.templateId,
                  message: savedTemplate.message ?? savedTemplate.content ?? ''
                }
              : t
          )
        )
        setTemplateList(prev =>
          prev.map(t =>
            t.templateId === savedTemplate.templateId || t.templateId === editingTemplate.templateId
              ? {
                  templateId: savedTemplate.templateId ?? savedTemplate.id ?? editingTemplate.templateId,
                  message: savedTemplate.message ?? savedTemplate.content ?? ''
                }
              : t
          )
        )
      } else {
        // 추가: 새 항목을 리스트 앞에 추가
        const newTemplate = {
          templateId: savedTemplate.templateId ?? savedTemplate.id,
          message: savedTemplate.message ?? savedTemplate.content ?? ''
        }
        setAllTemplateList(prev => {
          const updatedList = [newTemplate, ...prev]
          // 검색어가 있으면 필터링 적용, 없으면 전체 리스트에 추가
          if (searchKeyword.trim()) {
            filterTemplates(updatedList, searchKeyword)
          } else {
            setTemplateList(updatedList)
          }
          return updatedList
        })
      }
    } else {
      // 응답이 없으면 재조회 (fallback)
      fetchTemplateList()
    }
  }

  // 템플릿 필터링 함수
  const filterTemplates = (templates, keyword) => {
    if (!keyword.trim()) {
      setTemplateList(templates)
      return
    }
    const filtered = templates.filter(template =>
      template.message?.toLowerCase().includes(keyword.toLowerCase().trim())
    )
    setTemplateList(filtered)
  }

  // 조회 버튼 클릭 핸들러
  const handleSearch = () => {
    filterTemplates(allTemplateList, searchKeyword)
  }

  // Enter 키 입력 핸들러
  const handleSearchKeyPress = e => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  const currentAgentId = useSelector(state => state.userInfo?.info?.agentId)

  // 템플릿 사용 버튼 활성화 조건 확인 (CounselTemplateView와 동일)
  const isTemplateButtonEnabled = (() => {
    if (!chatRoomId) return false

    // 전체 탭에서 선택한 경우 비활성화
    if (selectedFromTabValue === 'all') return false

    const status = roomDetail?.status
    const roomAgentId = roomDetail?.agent?.id

    // 입력 불가능한 상태 체크
    const isWaitingOrAssign = status === 'WAITING' || status === 'ASSIGN'
    const isSummaryWaiting = status === 'SUMMARY_WAITING' || status === 'TAKE_OVER_ROOM'

    // 입력 가능한 상태: WAITING/ASSIGN/SUMMARY_WAITING이 아니고, ACTIVE 또는 HOLD 상태
    const isInputEnabled = !isWaitingOrAssign && !isSummaryWaiting && (status === 'ACTIVE' || status === 'HOLD')

    // 현재 사용자가 상담사인지 확인
    const isCurrentAgent =
      currentAgentId != null && roomAgentId != null && String(currentAgentId) === String(roomAgentId)

    return isInputEnabled && isCurrentAgent
  })()

  // 템플릿 사용 버튼 클릭 핸들러
  const handleUseTemplate = template => {
    setSelectedTemplate(template)
    setTemplateDialogOpen(true)
  }

  // 다이얼로그 닫기 핸들러
  const handleCloseTemplateDialog = () => {
    setTemplateDialogOpen(false)
    setSelectedTemplate(null)
  }

  // 템플릿 전송 방법 선택 핸들러
  const handleTemplateSendMethod = method => {
    if (!selectedTemplate?.message) {
      handleCloseTemplateDialog()
      return
    }

    if (method === 'edit') {
      // 수정 후 보내기: ChatInputField의 인풋창에 텍스트 설정
      setTemplateMessage(selectedTemplate.message, 'set')
    } else if (method === 'send') {
      // 즉시 보내기: ChatInputField에서 즉시 전송
      setTemplateMessage(selectedTemplate.message, 'send')
    }
    handleCloseTemplateDialog()
  }

  // 삭제 버튼 클릭 핸들러
  const handleDeleteClick = template => {
    setDeletingTemplate(template)
    showAlert({
      title: '템플릿 삭제',
      message: '정말 삭제하시겠습니까?',
      useCancel: true,
      setButton: { name: '삭제', color: 'primary' }
    })
  }

  // 삭제 확인 다이얼로그 콜백
  const handleDeleteConfirm = buttonName => {
    if (buttonName === 'ok' && deletingTemplate?.templateId) {
      const templateIdToDelete = deletingTemplate.templateId
      // 삭제 API 호출 (쿼리 파라미터로 전송)
      api
        .chatRoomTab()
        .postDeleteCustomTemplate({
          customTemplateId: templateIdToDelete
        })
        .then(() => {
          // 삭제 성공 후 델타 업데이트: 리스트에서 해당 항목 제거
          setAllTemplateList(prev => prev.filter(t => t.templateId !== templateIdToDelete))
          setTemplateList(prev => prev.filter(t => t.templateId !== templateIdToDelete))
          setDeletingTemplate(null)
        })
        .catch(err => {
          console.error('템플릿 삭제 실패:', err)
          // 삭제 실패 알림
          showAlert({
            title: '',
            message: '삭제에 실패했습니다.',
            useCancel: false,
            setButton: { name: '확인', color: 'primary' }
          })
        })
    }
    if (buttonName !== 'ok') {
      setDeletingTemplate(null)
    }
    closeAlert()
  }

  return (
    <>
      <BaseInfoItem
        label='조회'
        labelMaxWidth='44px'
        value='templateKeyword'
        placeholder='검색어 입력'
        displayValue={searchKeyword}
        onChange={e => setSearchKeyword(e.target.value)}
        onKeyPress={handleSearchKeyPress}
      />
      <div className='flex flex-row gap-[10px] px-6 pt-[10px] pb-4 justify-end'>
        <Button
          variant='contained'
          color='primary'
          sx={{ textTransform: 'none', flexShrink: 0 }}
          onClick={handleSearch}
        >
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
          템플릿 목록 (<span style={{ color: 'var(--mui-palette-primary-main)' }}>{templateList.length}</span>)
        </Typography>
        <Button variant='tonal' color='primary' size='small' sx={{ minWidth: '52px' }} onClick={handleOpen}>
          등록
        </Button>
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
        ) : templateList.length === 0 ? (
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
              개인 템플릿이 없습니다.
            </Typography>
          </Box>
        ) : (
          templateList.map((template, index) => (
            <TemplateItemBox
              key={template.templateId ?? `template-${index}`}
              template={template}
              onEdit={handleEdit}
              onUseTemplate={handleUseTemplate}
              onDelete={handleDeleteClick}
              isEnabled={isTemplateButtonEnabled}
            />
          ))
        )}
      </Box>
      <PersonalTemplateDialog
        open={open}
        onClose={handleClose}
        templateId={editingTemplate?.templateId}
        initialContent={editingTemplate?.message || ''}
        onSuccess={handleSaveSuccess}
      />

      {/* 템플릿 전송 방법 선택 다이얼로그 */}
      <Dialog
        open={templateDialogOpen}
        onClose={handleCloseTemplateDialog}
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

      {/* 삭제 확인 다이얼로그 */}
      <AlertTwc
        title={alertMessage?.title}
        message={alertMessage?.message}
        isOpen={alertOpen}
        useCancel={alertMessage?.useCancel}
        setButton={alertMessage?.setButton}
        callbackAlertEvent={handleDeleteConfirm}
      />
    </>
  )
}

export default PersonalTemplateView
