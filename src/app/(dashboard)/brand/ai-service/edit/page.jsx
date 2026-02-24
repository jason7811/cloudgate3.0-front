'use client'

import { Suspense, useState, useEffect, useMemo, useCallback } from 'react'

import { useSearchParams } from 'next/navigation'

import { Controller, useForm } from 'react-hook-form'
import { useSelector } from 'react-redux'

import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'

import Grid from '@mui/material/Grid2'
import { Button, Typography, Box } from '@mui/material'

import TitleHeader from '@components/navigation/TitleHeader/TitleHeader'
import { BaseCard, BaseCardContent } from '@brand/components'
import InfoBox from '@/@brand/components/InfoBox'
import CustomTable from '@/components/display/CustomTable/CustomTable'
import CustomTextField from '@core/components/mui/TextField'
import FaqDialog from './_components/FaqDialog'
import { AI_FAQ_EDIT_LIST_INFO_BOX_CONTENT } from '../_components/lib/const'
import AlertTwc from '@/components/dialog/AlertTwc/AlertTwc'

import { getCategoryPath, getMakeCategoryPath } from '@/utils/formatters/categoryFormatters'

/* brand API Imports */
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
  // const useAssistanceId = searchParams.get('useAssistanceId')

  // console.log('@@@@AiServiceEditPageContent  brandId : ', brandId)
  // console.log('@@@@AiServiceEditPageContent  assistantId : ', assistantId)
  // console.log('@@@@AiServiceEditPageContent  useAssistanceId : ', useAssistanceId)

  const [aiFaqAssistanceDetailData, setAiFaqAssistanceDetailData] = useState([])
  const [aiFaqDetailData, setAiFaqDetailData] = useState({})
  const [brandInfo, setBrandInfo] = useState(null)
  const [page, setPage] = useState(1)

  const [reloadKey, setReloadKey] = useState(0)

  const brandInfos = useSelector(state => state.workplaceSlice?.authority?.brandInfos ?? [])

  useEffect(() => {
    try {
      const found = brandInfos.find(b => b.id === Number(brandId))
      if (found) setBrandInfo(found)
      else setBrandInfo(null)
    } catch (err) {
      console.log('Error finding brand by id:', err)
      setBrandInfo(null)
    }
  }, [brandId, brandInfos])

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
        // console.log('!!getAIFaqDetails: getAIFaqDetails maybeBody ->', maybeBody)

        try {
          // `assistance`이 객체(single)로 올 수도 있고 배열로 올 수도 있으므로 항상 배열로 정규화
          const assistance = maybeBody?.assistance
          const assistanceList = Array.isArray(assistance) ? assistance : assistance ? [assistance] : []
          setAiFaqAssistanceDetailData(assistanceList)
          setAiFaqDetailData(maybeBody?.faqs || {})
        } catch (e) {
          console.log('getAIFaqDetails: getAIFaqDetails failed ->', e)
        } finally {
          if (mounted) setIsLoading(false)
        }
      })
      .catch(err => {
        console.log('getAIFaqDetails: getAIFaqDetails error ->', err)
        if (mounted) setIsLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [assistantId, reloadKey])

  // API로부터 받은 어시스턴트 상세 목록과 FAQ 상세 데이터
  // console.log('AiServiceEditPageContent aiFaqAssistanceDetailData : ', aiFaqAssistanceDetailData)
  // console.log('AiServiceEditPageContent aiFaqDetailData : ', aiFaqDetailData)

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

  const isActive =
    brandInfo?.customOptions?.find(b => b.definitionName === 'ASSISTANCE')?.customOptionJson.useAssistanceId ===
    assistantId
  // console.log('isActive : ', isActive)

  // 어시스턴트가 API로부터 로드되면 form에 값을 채움
  useEffect(() => {
    if (!assistantId) return
    const found = aiFaqAssistanceDetailData?.find(a => Number(a?.id) === Number(assistantId))
    console.log('id 와 assistantId 가 같은항목 found : ', found)
    if (found) {
      setAssistant(found)
      reset({ name: found.name || '', description: found.description || '' })
    }
  }, [assistantId, aiFaqAssistanceDetailData, reset])

  // 저장 핸들러
  const onSubmit = data => {
    try {
      const Data = {
        assistantId: assistantId,
        sendData: {
          assistanceName: data.name
        }
      }

      api
        .faqAssistantApi()
        .saveAIAssistantName(Data)
        .then(res => {
          // setSuccessDialogOpen(true)
        })
        .catch(err => console.log('어시스턴트명 수정 실패:', err))
    } catch (error) {
      console.log('어시스턴트명 수정 실패:', error)
      // TODO: 실패 안내 UI (toast, alert 등)
    } finally {
      // setSelectedAssistantId(null)
    }
  }

  // * FAQ 테이블 로직 * //
  // API가 faqs를 { data: [...] } 또는 { data: [[...]] } 또는 [...] 로 줄 수 있음 → 항상 행 배열로 정규화
  const rawFaqs = aiFaqDetailData?.data ?? (Array.isArray(aiFaqDetailData) ? aiFaqDetailData : [])
  const sortedFaqs = Array.isArray(rawFaqs[0]) ? rawFaqs[0] : rawFaqs

  // FAQ 다이얼로그 상태 관리
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedFaq, setSelectedFaq] = useState(null)
  const [selectedIds, setSelectedIds] = useState([])
  const [regSuccessDialogOpen, setRegSuccessDialogOpen] = useState(false)
  const [deleteAlertOpen, setDeleteAlertOpen] = useState(false)
  const [deleteSuccessAlertOpen, setDeleteSuccessAlertOpen] = useState(false)
  const [editSuccessAlertOpen, setEditSuccessAlertOpen] = useState(false)

  // 다이얼로그 열기 공통 핸들러
  const handleOpenDialog = useCallback(faq => {
    console.log('!!! 다이얼로그 열기 공통 핸들러. faq ->', faq)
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
        try {
          const Data = {
            sendData: {
              assistanceFaqIds: selectedIds.join(',')
            }
          }

          api
            .faqAssistantApi()
            .deleteAIFaq(Data)
            .then(res => {
              setSelectedIds([])
              setDeleteSuccessAlertOpen(true)
              setReloadKey(prev => prev + 1)
            })
            .catch(err => console.log('FAQ 삭제 실패:', err))
        } catch (error) {
          console.log('FAQ 삭제 실패:', error)
          // TODO: 실패 안내 UI (toast, alert 등)
        }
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
          setSelectedIds(data.selected)
          setDeleteAlertOpen(true)
        }
      } else if (data.id === 'addRow') {
        handleAddClick()
      } else if (data.id === 'sampleDownload') {
        console.log('내보내기 엑셀 다운로드', data.selected)
        try {
          api
            .faqAssistantApi()
            .sampleFaqCategoryDownload(assistantId)
            .then(res => {
              console.log('내보내기 엑셀 다운로드 성공  res ->', res)
              // setDeleteSuccessAlertOpen(true)
              // setReloadKey(prev => prev + 1)
              let link = document.createElement('a')
              if (res.data.url) {
                link.href = res.data.url
                link.target = '_self'
                link.click()
              }
            })
            .catch(err => console.log('내보내기 엑셀 다운로드 실패:', err))
        } catch (error) {
          console.log('내보내기 엑셀 다운로드 실패:', error)
        }
      }
    },
    [isActive, handleAddClick]
  )

  const resolveCategoryId = data => {
    if (data.minorCategory) return Number(data.minorCategory)
    if (data.subCategory) return Number(data.subCategory)
    if (data.category) return Number(data.category)
    return null
  }

  // FAQ 저장 핸들러
  const handleFaqSave = useCallback(
    data => {
      console.log('자식 컴포넌트에서 넘어온 데이터 data : ', data)
      // console.log('자식 컴포넌트에 전달한 선택 FAQ selectedFaq : ', selectedFaq)

      // return
      if (selectedFaq) {
        // FAQ 수정
        console.log('FAQ 수정', data)

        try {
          // 가장 하위 depth의 선택된 카테고리 ID
          const categoryId = resolveCategoryId(data)

          const param = {
            faqRequest: {
              question: data.question,
              answer: data.answer,
              categoryId
            },

            categoryRequest: {
              majorId: data.category ? Number(data.category) : null,
              majorName: data.categoryName || null,
              middleId: data.subCategory ? Number(data.subCategory) : null,
              middleName: data.subCategoryName || null,
              minorId: data.minorCategory ? Number(data.minorCategory) : null,
              minorName: data.minorCategoryName || null
            }
          }

          const Data = {
            categoryId: selectedFaq.id, // FAQ ID
            sendData: param
          }

          console.log('FAQ 수정 Data ->', Data)

          api
            .faqAssistantApi()
            .editAIFaq(Data)
            .then(() => {
              setSelectedFaq(null)
              setEditSuccessAlertOpen(true)
              setReloadKey(prev => prev + 1)
            })
            .catch(err => {
              console.error('FAQ 수정 실패:', err)
            })
        } catch (error) {
          console.error('FAQ 수정 실패:', error)
        }
      } else {
        // 등록
        // console.log('FAQ 등록', data)

        try {
          const categoryId = resolveCategoryId(data)

          const Data = {
            faqRequest: {
              question: data.question,
              answer: data.answer,
              categoryId
            },

            categoryRequest: {
              majorId: data.category ? Number(data.category) : null,
              majorName: data.categoryName || null,
              middleId: data.subCategory ? Number(data.subCategory) : null,
              middleName: data.subCategoryName || null,
              minorId: data.minorCategory ? Number(data.minorCategory) : null,
              minorName: data.minorCategoryName || null
            }
          }

          api
            .faqAssistantApi()
            .createAIFaq(assistantId, Data)
            .then(res => {
              setSelectedIds([])
              setRegSuccessDialogOpen(true)
              setReloadKey(prev => prev + 1)
            })
            .catch(err => console.log('FAQ 등록 실패:', err))
        } catch (error) {
          console.log('FAQ 등록 실패:', error)
          // TODO: 실패 안내 UI (toast, alert 등)
        }
      }

      handleDialogClose()
    },
    [selectedFaq, handleDialogClose]
  )

  // 등록 성공 알림 닫기 핸들러
  const handleRegSuccessDialogClose = useCallback(() => {
    setRegSuccessDialogOpen(false)
  }, [])

  // 삭제 성공 알림 닫기 핸들러
  const handleEditSuccessAlertClose = useCallback(() => {
    setEditSuccessAlertOpen(false)
  }, [])

  // 테이블 헤더 정의
  const headCells = [
    {
      id: 'categories',
      label: '카테고리',
      align: 'center',
      cellAlign: 'center',
      width: '230px',
      render: (value, row) => {
        const categories = row?.categories || []
        const categoryPath = getMakeCategoryPath(categories)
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
      cellAlign: 'left'
    },
    {
      id: 'chatSelectCount',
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
      id: 'createDate',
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
          useBackButton={true}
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
                      action={
                        <Button
                          variant='contained'
                          color='primary'
                          onClick={handleSubmit(onSubmit)}
                          disabled={!isDirty || !name || isActive}
                        >
                          수정
                        </Button>
                      }
                    />
                  )}
                />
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
            brandId={brandId}
          />
          <AlertTwc
            message='등록되었습니다.'
            isOpen={regSuccessDialogOpen}
            callbackAlertEvent={handleRegSuccessDialogClose}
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
          <AlertTwc
            message='수정되었습니다.'
            isOpen={editSuccessAlertOpen}
            useCancel={false}
            callbackAlertEvent={handleEditSuccessAlertClose}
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
