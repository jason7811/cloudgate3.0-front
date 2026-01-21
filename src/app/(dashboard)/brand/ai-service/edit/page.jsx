'use client'

import { Suspense, useState, useEffect, useMemo, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import { Controller, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import Grid from '@mui/material/Grid2'
import { Button, Typography, Box } from '@mui/material'
import TitleHeader from '@components/navigation/TitleHeader/TitleHeader'
import { getAiFaqAssistantData } from '../_components/lib/mockData'
import { BaseCard, BaseCardContent } from '@brand/components'
import InfoBox from '@/@brand/components/InfoBox'
import CustomTable from '@/components/display/CustomTable/CustomTable'
import CustomTextField from '@core/components/mui/TextField'
import { getCategoryPath } from '@/utils/formatters/categoryFormatters'
import FaqDialog from './_components/FaqDialog'
import { AI_FAQ_EDIT_LIST_INFO_BOX_CONTENT } from '../_components/lib/const'
import AlertTwc from '@/components/dialog/AlertTwc/AlertTwc'

/**
 * 어시스턴트명 검증 스키마
 */
const assistantSchema = yup.object().shape({
  name: yup.string().required('어시스턴트명을 입력해주세요.').max(50, '어시스턴트명은 50자 이하여야 합니다.'),
  description: yup.string().max(200, '설명은 200자 이하여야 합니다.')
})

function AiServiceEditPageContent() {
  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')
  const assistantId = parseInt(searchParams.get('assistantId'), 10)
  const aiFaqAssistantData = getAiFaqAssistantData(brandId)

  const [assistant, setAssistant] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  const defaultValues = {
    name: '',
    description: ''
  }

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues,
    mode: 'onChange',
    resolver: yupResolver(assistantSchema)
  })

  const name = watch('name')

  // 이용중 상태 확인
  const isActive = assistant?.status === 'active'

  // 어시스턴트 데이터 로드
  useEffect(() => {
    if (!assistantId) {
      setIsLoading(false)
      return
    }

    const foundAssistant = aiFaqAssistantData.find(a => a.id === assistantId)
    if (foundAssistant) {
      setAssistant(foundAssistant)
      reset({
        name: foundAssistant.name,
        description: foundAssistant.description || ''
      })
    }
    setIsLoading(false)
  }, [assistantId, reset, aiFaqAssistantData])

  // 저장 핸들러
  const onSubmit = data => {
    console.log('저장', data)
    // TODO: API 호출로 저장
  }

  // * FAQ 테이블 로직 * //
  const faqs = assistant?.faqs || []

  // createdAt 기준 최신순 정렬
  const sortedFaqs = useMemo(() => {
    return [...faqs].sort((a, b) => {
      const dateA = new Date(a.createdAt || a.updatedAt || 0)
      const dateB = new Date(b.createdAt || b.updatedAt || 0)
      return dateB - dateA // 최신순 (내림차순)
    })
  }, [faqs])

  // FAQ 다이얼로그 상태 관리
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedFaq, setSelectedFaq] = useState(null)
  const [selectedIds, setSelectedIds] = useState([])
  const [deleteAlertOpen, setDeleteAlertOpen] = useState(false)
  const [deleteSuccessAlertOpen, setDeleteSuccessAlertOpen] = useState(false)

  // 다이얼로그 열기 공통 핸들러
  const handleOpenDialog = useCallback(faq => {
    setSelectedFaq(faq)
    setIsDialogOpen(true)
  }, [])

  // 행 클릭 핸들러 (모달 열기 등 동작)
  const handleRowClick = handleOpenDialog

  // 다이얼로그 닫기 핸들러
  const handleDialogClose = useCallback(() => {
    setIsDialogOpen(false)
    setSelectedFaq(null)
  }, [])

  // FAQ 추가 핸들러
  const handleAddClick = useCallback(() => {
    if (!isActive) {
      handleOpenDialog(null)
    }
  }, [isActive, handleOpenDialog])

  // 삭제 확인 핸들러
  const handleDeleteConfirm = useCallback(
    buttonName => {
      setDeleteAlertOpen(false)
      if (buttonName === 'ok') {
        // TODO: FAQ 삭제 로직 추가
        console.log('FAQ 삭제', selectedIds)
        setSelectedIds([])
        // 삭제 완료 alert 표시
        setDeleteSuccessAlertOpen(true)
      }
    },
    [selectedIds]
  )

  // 삭제 성공 알림 닫기 핸들러
  const handleDeleteSuccessAlertClose = useCallback(() => {
    setDeleteSuccessAlertOpen(false)
  }, [])

  // 버튼 이벤트 핸들러
  const handleButtonEvent = useCallback(
    (event, data) => {
      if (data.id === 'deleteRow') {
        if (data.selected && data.selected.length > 0 && !isActive) {
          // 선택된 항목들을 selectedIds에 설정
          setSelectedIds(data.selected)
          // 삭제 확인 모달 열기
          setDeleteAlertOpen(true)
        }
      } else if (data.id === 'addRow') {
        handleAddClick()
      }
      else if (data.id === 'sampleDownload') {
        console.log('내보내기', data.selected)
      }
    },
    [isActive, handleAddClick]
  )

  // FAQ 저장 핸들러
  const handleFaqSave = useCallback(
    data => {
      if (selectedFaq) {
        // 수정
        console.log('FAQ 수정', data)
      } else {
        // 등록
        console.log('FAQ 등록', data)
      }
      handleDialogClose()
    },
    [selectedFaq, handleDialogClose]
  )

  // 테이블 헤더 정의
  const headCells = [
    {
      id: 'category',
      label: '카테고리',
      align: 'center',
      cellAlign: 'center',
      width: '230px',
      render: (value, row) => {
        const categoryPath = getCategoryPath(row.category, row.subCategory, row.detailCategory)
        return (
          <Typography
            variant='body2'
            color='text.primary'
            sx={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              wordBreak: 'break-word',
              marginLeft: '6px'
            }}
          >
            {categoryPath}
          </Typography>
        )
      }
    },
    {
      id: 'question',
      label: '질문',
      align: 'center',
      cellAlign: 'left',
     
    },
    {
      id: 'adoptionCount',
      label: '답변 채택 수',
      align: 'center',
      width: '120px',
      render: value => (
        <Typography variant='body2' color='text.primary'>
          {value?.toLocaleString() || 0}
        </Typography>
      )
    },
    {
      id: 'updatedAt',
      label: '업데이트일',
      align: 'center',
      width: '130px',
      type: 'date',
      dateLayout: 'vertical'
    }
  ]

  // 타이틀 JSX (숫자 부분만 primary 색상)
  const title = (
    <>
      등록된 FAQ(
      <Box component='span' sx={{ color: 'primary.main' }}>
        {sortedFaqs.length}
      </Box>
      )
    </>
  )

  if (isLoading) {
    return (
      <Grid container rowSpacing={6}>
        <Grid size={12}>
          <Typography>로딩 중...</Typography>
        </Grid>
      </Grid>
    )
  }

  if (!assistantId || !assistant) {
    return (
      <Grid container rowSpacing={6}>
        <Grid size={12}>
          <Typography>어시스턴트를 찾을 수 없습니다.</Typography>
        </Grid>
      </Grid>
    )
  }

  return (
    <Grid container rowSpacing={6}>
      <Grid size={12}>
        <TitleHeader
          title='AI FAQ 어시스턴트 수정'
          subtitle='어시스턴트의 FAQ를 등록 및 추가하여 관리할 수 있습니다.'
          additionalData={assistant ? { assistantName: assistant.name } : undefined}
        />
      </Grid>

      <InfoBox content={AI_FAQ_EDIT_LIST_INFO_BOX_CONTENT} />
      {/* 어시스턴트 정보 수정 폼 */}
      <Grid size={12}>
        <BaseCard>
          <BaseCardContent>
            {/* 어시스턴트명 */}
            <Grid container spacing={2} size={12}>
              <Grid size='grow'>
                <Controller
                  name='name'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      labelText='어시스턴트명'
                      required
                      maxLength={50}
                      value={field.value || ''}
                      placeholder='어시스턴트명을 입력하세요.'
                      inputProps={{ readOnly: isActive }}
                      error={Boolean(errors.name)}
                      {...(errors.name && { helperText: errors.name.message })}
                    />
                  )}
                />
              </Grid>
              <Grid size='auto' sx={{ display: 'flex', alignItems: 'flex-end' }}>
                <Button
                  variant='contained'
                  color='primary'
                  onClick={handleSubmit(onSubmit)}
                  disabled={!isDirty || !name || isActive}
                >
                  수정
                </Button>
              </Grid>
            </Grid>
          </BaseCardContent>
        </BaseCard>
      </Grid>

      {/* FAQ 리스트 */}
      <BaseCard>
        <Grid size={12}>
          <CustomTable
            title={title}
            data={sortedFaqs}
            headCells={headCells}
            buttonList={[
              { id: 'deleteRow' },
              { id: 'addRow' },
              { id: 'sampleDownload', name: '내보내기', icon: 'tabler-upload', variant: 'tonal', color: 'success' }
            ]}
            emptyMessage='등록된 FAQ가 없습니다.'
            onRowClick={handleRowClick}
            onButtonEvent={handleButtonEvent}
            disabled={isActive}
            isActionActive={isDialogOpen}
          />
          <FaqDialog
            isOpen={isDialogOpen}
            callbackClose={handleDialogClose}
            faqData={selectedFaq}
            onSave={handleFaqSave}
            isReadOnly={isActive}
            channel={selectedFaq}
          />
          <AlertTwc
            message='정말로 삭제하시겠습니까?'
            isOpen={deleteAlertOpen}
            useCancel={true}
            callbackAlertEvent={handleDeleteConfirm}
          />
          <AlertTwc
            message='FAQ가 삭제되었습니다.'
            isOpen={deleteSuccessAlertOpen}
            callbackAlertEvent={handleDeleteSuccessAlertClose}
          />
        </Grid>
      </BaseCard>
    </Grid>
  )
}

export default function AiServiceEditPage() {
  return (
    <Suspense fallback={<div>로딩 중...</div>}>
      <AiServiceEditPageContent />
    </Suspense>
  )
}
