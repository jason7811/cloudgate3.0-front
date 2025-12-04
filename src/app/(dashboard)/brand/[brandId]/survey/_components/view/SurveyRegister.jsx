'use client'
import { useState } from 'react'

import Typography from '@mui/material/Typography'
import { BrandCard, BrandCardContent } from '@/@brand/components'
import CustomTextField from '@/@core/components/mui/TextField'
import Box from '@mui/material/Box'
import FileUploaderSingle from '@/components/FileUploader/FileUploaderSingle'
import { useDropzoneFile } from '@/utils/dropzone'
import { DROPZONE_CONFIG_IMAGE } from '@/utils/dropzone/dropzoneConfigs'
import { useAlert } from '@components/AlertTwc'
import Grid from '@mui/material/Grid2'
import SurveyItems from './register/SurveyItems'
import Button from '@mui/material/Button'
import { Controller, useForm } from 'react-hook-form'
import { SURVEY_TITLE_MAX_LENGTH } from './register/constants'
import TextCountLabel from '@/components/TextCountLabel/TextCountLabel'
import AppReactDatepicker from '@/components/DatePicker/AppReactDatepicker'
import { CONTENT_WIDTH } from '@/@brand/config/sizeConfig'

const SurveyRegister = () => {
  const [surveyItems, setSurveyItems] = useState([{ id: 1 }])
  const { showAlert } = useAlert()
  const [startDate, setStartDate] = useState(null)
  const [endDate, setEndDate] = useState(null)

  const { control, watch } = useForm({
    defaultValues: {
      surveyTitle: ''
    }
  })

  const surveyTitle = watch('surveyTitle')
  const titleCount = (surveyTitle || '').length

  const { files, dropzoneDisabled, getRootProps, getInputProps, handleRemoveFile } = useDropzoneFile({
    config: DROPZONE_CONFIG_IMAGE,
    showAlert
  })

  const handleAddSurveyItem = () => {
    const newId = Math.max(...surveyItems.map(item => item.id), 0) + 1
    setSurveyItems([...surveyItems, { id: newId }])
  }

  const handleDeleteQuestion = surveyItemId => {
    // 최소 1개 이상의 질문은 유지
    if (surveyItems.length > 1) {
      setSurveyItems(surveyItems.filter(item => item.id !== surveyItemId))
    } else {
      showAlert('최소 1개 이상의 질문이 필요합니다.', 'warning')
    }
  }

  // 오늘 날짜 (시간 제거)
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // 시작일 변경 핸들러
  const handleStartDateChange = date => {
    if (!date) {
      setStartDate(null)
      return
    }

    // 오늘 이전 날짜 선택 시
    const selectedDate = new Date(date)
    selectedDate.setHours(0, 0, 0, 0)

    if (selectedDate < today) {
      showAlert('설문조사 기간은 오늘 이후의 날짜로만 설정할 수 있습니다.', 'warning')
      return
    }

    // 종료일이 설정되어 있고, 시작일이 종료일보다 큰 경우
    if (endDate) {
      const endDateObj = new Date(endDate)
      endDateObj.setHours(0, 0, 0, 0)

      if (selectedDate > endDateObj) {
        showAlert('시작일은 종료일보다 클 수 없습니다.', 'warning')
        return
      }
    }

    setStartDate(date)
  }

  // 종료일 변경 핸들러
  const handleEndDateChange = date => {
    if (!date) {
      setEndDate(null)
      return
    }

    // 오늘 이전 날짜 선택 시
    const selectedDate = new Date(date)
    selectedDate.setHours(0, 0, 0, 0)

    if (selectedDate < today) {
      showAlert('설문조사 기간은 오늘 이후의 날짜로만 설정할 수 있습니다.', 'warning')
      return
    }

    // 시작일이 설정되어 있고, 종료일이 시작일보다 작은 경우
    if (startDate) {
      const startDateObj = new Date(startDate)
      startDateObj.setHours(0, 0, 0, 0)

      if (selectedDate < startDateObj) {
        showAlert('종료일은 시작일보다 작을 수 없습니다.', 'warning')
        return
      }
    }

    setEndDate(date)
  }

  return (
    <Grid container direction='column' sx={{ gap: '16px' }}>
      <BrandCard>
        <BrandCardContent>
          <Typography variant='h6'>
            설문조사 기간{' '}
            <Typography component='span' color='error.main'>
              *
            </Typography>
          </Typography>
          <Box pt={'16px'} sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, width: '100%' }}>
            <Box sx={{ flex: 1 }}>
              <AppReactDatepicker
                selected={startDate}
                onChange={handleStartDateChange}
                placeholderText='시작일을 선택해주세요.'
                dateFormat='yyyy-MM-dd'
                minDate={today}
                customInput={<CustomTextField label='시작일' fullWidth />}
              />
            </Box>
            <Typography sx={{ marginTop: '28px', flexShrink: 0 }}>~</Typography>
            <Box sx={{ flex: 1 }}>
              <AppReactDatepicker
                selected={endDate}
                onChange={handleEndDateChange}
                placeholderText='종료일을 선택해주세요.'
                dateFormat='yyyy-MM-dd'
                minDate={startDate || today}
                customInput={<CustomTextField label='종료일' fullWidth />}
              />
            </Box>
          </Box>
        </BrandCardContent>
      </BrandCard>
      <BrandCard sx={{ height: '245px' }}>
        <BrandCardContent sx={{ p: 0, height: '100%' }}>
          <FileUploaderSingle
            files={files}
            onRemoveFile={handleRemoveFile}
            dropzoneDisabled={dropzoneDisabled}
            dropzoneConfig={DROPZONE_CONFIG_IMAGE}
            getRootProps={getRootProps}
            getInputProps={getInputProps}
          />
        </BrandCardContent>
      </BrandCard>
      <BrandCard>
        <BrandCardContent>
          <Typography variant='h6' sx={{ display: 'flex', alignItems: 'center' }}>
            설문조사 제목{' '}
            <Typography component='span' color='error.main' sx={{ ml: 0.5 }}>
              *
            </Typography>
            <TextCountLabel value={titleCount} limit={SURVEY_TITLE_MAX_LENGTH} typoType='h6' sx={{ ml: 1, mb: 1 }} />
          </Typography>

          <Controller
            name='surveyTitle'
            control={control}
            render={({ field }) => {
              const handleChange = e => {
                const newValue = e.target.value
                // 최대 길이 제한
                if (newValue.length <= SURVEY_TITLE_MAX_LENGTH) {
                  field.onChange(e)
                }
              }

              return (
                <CustomTextField
                  {...field}
                  onChange={handleChange}
                  fullWidth
                  sx={{
                    mt: '16px',
                    '& .MuiInputBase-root': {
                      height: '56px'
                    }
                  }}
                  placeholder='진행할 설문조사 제목을 입력하세요.'
                />
              )
            }}
          />
        </BrandCardContent>
      </BrandCard>
      <BrandCard>
        <BrandCardContent>
          <Typography variant='h6'>설문조사 설명</Typography>
          <CustomTextField
            fullWidth
            multiline
            minRows={4}
            placeholder='설문조사 안내 메시지를 입력하세요.'
            sx={{
              mt: '16px'
            }}
          />
        </BrandCardContent>
      </BrandCard>

      {/* 설문조사 질문 생성 영역 */}
      {surveyItems.map(item => (
        <SurveyItems
          key={item.id}
          surveyItemId={item.id}
          surveyItems={surveyItems}
          onSurveyItemsChange={setSurveyItems}
          onDeleteQuestion={handleDeleteQuestion}
        />
      ))}

      {/* 설문 항목 추가 버튼 */}
      <Box
        width={CONTENT_WIDTH}
        height='63px'
        border={1}
        borderColor='customColors.inputBorder'
        borderRadius='6px'
        px='11px'
        backgroundColor='secondary.lighterOpacity'
        display='flex'
        alignItems='center'
        justifyContent='center'
        sx={{ gap: '10px', cursor: 'pointer', '&:hover': { backgroundColor: 'secondary.lightOpacity' } }}
        onClick={handleAddSurveyItem}
      >
        <i className='tabler-square-plus text-[20px]' style={{ color: 'var(--mui-palette-primary-main)' }} />
        <Typography variant='h6' color='primary.main'>
          설문 항목 추가
        </Typography>
      </Box>

      {/* 저장 버튼 */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: CONTENT_WIDTH }}>
        <Button variant='outlined' color='primary'>
          <i className='tabler-files text-[20px]' style={{ marginRight: '8px' }} />
          사본 만들기
        </Button>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant='tonal'>미리보기</Button>
          <Button variant='contained' color='primary'>
            저장
          </Button>
          <Button variant='tonal' color='secondary'>
            취소
          </Button>
        </Box>
      </Box>
    </Grid>
  )
}

export default SurveyRegister
