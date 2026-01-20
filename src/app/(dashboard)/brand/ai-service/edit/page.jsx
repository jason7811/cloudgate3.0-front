'use client'

import { Suspense, useState, useEffect, useMemo, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import { Controller, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import Grid from '@mui/material/Grid2'
import { Button, Typography, Box } from '@mui/material'
import TitleHeader from '@components/navigation/TitleHeader/TitleHeader'
import { BaseCard, BaseCardContent } from '@brand/components'
import InfoBox from '@/@brand/components/InfoBox'
import CustomTable from '@/components/display/CustomTable/CustomTable'
import CustomTextField from '@core/components/mui/TextField'
import { getCategoryPath, getMakeCategoryPath } from '@/utils/formatters/categoryFormatters'
import FaqDialog from './_components/FaqDialog'
import { AI_FAQ_EDIT_LIST_INFO_BOX_CONTENT } from '../_components/lib/const'

import api from '@/api/brandApi'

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
  const assistantIdRaw = searchParams.get('assistantId')
  const assistantId = assistantIdRaw ? Number(assistantIdRaw) : null
  const useAssistanceId = searchParams.get('useAssistanceId')

  console.log('@@@@AiServiceEditPageContent  brandId : ', brandId)
  console.log('@@@@AiServiceEditPageContent  assistantId : ', assistantId)
  console.log('@@@@AiServiceEditPageContent  useAssistanceId : ', useAssistanceId)

  const [aiFaqAssistanceDetailData, setAiFaqAssistanceDetailData] = useState([])
  const [aiFaqDetailData, setAiFaqDetailData] = useState({})

  useEffect(() => {
    let mounted = true
    if (!assistantId) {
      setIsLoading(false)
      return
    }

    const Data = {
      assistantId: assistantId,
      sendData: {
        page: 1,
        size: 15
      }
    }

    api
      .faqAssistantApi()
      .getAIFaqDetails(Data)
      .then(res => {
        if (!mounted) return
        const maybeBody = res?.data ?? res
        console.log('!!getAIFaqDetails: getAIFaqDetails maybeBody ->', maybeBody)

        try {
          // `assistance`이 객체(single)로 올 수도 있고 배열로 올 수도 있으므로 항상 배열로 정규화
          const assistance = maybeBody?.assistance
          const assistanceList = Array.isArray(assistance) ? assistance : assistance ? [assistance] : []
          setAiFaqAssistanceDetailData(assistanceList)
          setAiFaqDetailData(maybeBody?.faqs || {})
        } catch (e) {
          console.error('getAIFaqDetails: getAIFaqDetails failed ->', e)
        } finally {
          if (mounted) setIsLoading(false)
        }
      })
      .catch(err => {
        console.error('getAIFaqDetails: getAIFaqDetails error ->', err)
        if (mounted) setIsLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [assistantId])
  // API로부터 받은 어시스턴트 상세 목록과 FAQ 상세 데이터
  console.log('AiServiceEditPageContent aiFaqAssistanceDetailData : ', aiFaqAssistanceDetailData)
  console.log('AiServiceEditPageContent aiFaqDetailData : ', aiFaqDetailData)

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

  // 이용중 상태 확인 (어시스턴트 상태에 따라 결정)
  // const isActive = assistant?.status === 'active'
  const isActive = true

  // 어시스턴트가 API로부터 로드되면 form에 값을 채움
  useEffect(() => {
    if (!assistantId) return
    const found = aiFaqAssistanceDetailData?.find(a => Number(a?.id) === Number(assistantId))
    if (found) {
      setAssistant(found)
      reset({ name: found.name || '', description: found.description || '' })
    }
  }, [assistantId, aiFaqAssistanceDetailData, reset])

  // 어시스턴트 데이터 로드
  // useEffect(() => {
  //   if (!assistantId) {
  //     setIsLoading(false)
  //     return
  //   }

  //   const foundAssistant = aiFaqAssistantData.find(a => a.id === assistantId)
  //   if (foundAssistant) {
  //     setAssistant(foundAssistant)
  //     reset({
  //       name: foundAssistant.name,
  //       description: foundAssistant.description || ''
  //     })
  //   }
  //   setIsLoading(false)
  // }, [assistantId, reset, aiFaqAssistantData])

  // 저장 핸들러
  const onSubmit = data => {
    console.log('저장', data)
    // TODO: API 호출로 저장
  }

  // * FAQ 테이블 로직 * //
  // const faqs = assistant?.faqs || []
  const faqs = aiFaqDetailData?.data || []
  const sortedFaqs = faqs // 이미정렬된 데이터
  console.log('!!!AiServiceEditPageContent sortedFaqs : ', sortedFaqs)

  // createdAt 기준 최신순 정렬
  // const sortedFaqs = useMemo(() => {
  //   return [...faqs].sort((a, b) => {
  //     const dateA = new Date(a.createDate || a.modifyDate || 0)
  //     const dateB = new Date(b.createDate || b.modifyDate || 0)
  //     return dateB - dateA // 최신순 (내림차순)
  //   })
  // }, [faqs])

  // FAQ 다이얼로그 상태 관리
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedFaq, setSelectedFaq] = useState(null)

  // isActive에 따라 핸들러를 활성화/비활성화하는 헬퍼 함수
  const createHandler = (isActive, handler) => (isActive ? undefined : handler)

  // 다이얼로그 열기 공통 핸들러
  const handleOpenDialog = useCallback(faq => {
    setSelectedFaq(faq)
    setIsDialogOpen(true)
  }, [])

  // FAQ 추가 핸들러 (isActive일 때는 비활성화)
  const handleAddClick = createHandler(isActive, () => handleOpenDialog(null))

  // FAQ 조회 핸들러 (isActive와 무관하게 항상 작동)
  const handleRowClick = handleOpenDialog

  // FAQ 삭제 핸들러
  const handleDeleteClick = createHandler(
    isActive,
    useCallback(() => {
      // TODO: FAQ 삭제 로직
      console.log('FAQ 삭제')
    }, [])
  )

  // 다이얼로그 닫기 핸들러
  const handleDialogClose = useCallback(() => {
    setIsDialogOpen(false)
    setSelectedFaq(null)
  }, [])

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
        console.log('12341234category row : ', row)
        console.log('12341234category value : ', value)
        const categories = row?.categories || []
        const categoryPath = getMakeCategoryPath(categories[0], categories[1], categories[2])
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
      render: value => (
        <Typography
          variant='body2'
          color='text.primary'
          sx={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            wordBreak: 'break-word'
          }}
        >
          {value}
        </Typography>
      )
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
      render: value => (
        <Typography variant='body2' color='text.primary'>
          {value}
        </Typography>
      )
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

  // 샘플 다운로드 핸들러
  const handleSampleDownloadClick = () => {
    console.log('샘플 다운로드')
  }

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
            emptyMessage='등록된 FAQ가 없습니다.'
            useSampleDownload={true}
            onSampleDownloadClick={handleSampleDownloadClick}
            onAddClick={handleAddClick}
            onDeleteClick={handleDeleteClick}
            onRowClick={handleRowClick}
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
