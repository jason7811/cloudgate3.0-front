'use client'

import { useSearchParams, useParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import Grid from '@mui/material/Grid2'
import TitleHeader from '@components/navigation/TitleHeader/TitleHeader'
import { AssistantFaqList } from './_components/AssistantFaqList'
import { getAiFaqAssistantData } from '@features/brand/ai-service/lib/mockData'
import { Button, Typography } from '@mui/material'
import CustomTextField from '@core/components/mui/TextField'
import { Controller, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { BrandCard, BrandCardContent } from '@brand/components'
import InfoBox from '@/@brand/components/InfoBox'
import { AI_FAQ_EDIT_LIST_INFO_BOX_CONTENT } from '@features/brand/ai-service/lib/constants'

// 어시스턴트명 검증 스키마
const assistantSchema = yup.object().shape({
  name: yup.string().required('어시스턴트명을 입력해주세요.').max(50, '어시스턴트명은 50자 이하여야 합니다.'),
  description: yup.string().max(200, '설명은 200자 이하여야 합니다.')
})

export default function EditAssistantPage() {
  const params = useParams()
  const brandId = params?.brandId
  const searchParams = useSearchParams()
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
  }, [assistantId, reset])

  // 저장 핸들러
  const onSubmit = data => {
    console.log('저장', data)
    // TODO: API 호출로 저장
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
        <BrandCard>
          <BrandCardContent>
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
          </BrandCardContent>
        </BrandCard>
      </Grid>

      {/* FAQ 리스트 */}
      <BrandCard>
        <Grid size={12}>
          <AssistantFaqList faqs={assistant.faqs || []} isActive={isActive} />
        </Grid>
      </BrandCard>
    </Grid>
  )
}
