'use client'

import { useState, useEffect, useRef } from 'react'

import { useSearchParams, useRouter } from 'next/navigation'

import { Controller, useForm } from 'react-hook-form'

/* MUI Components */
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid2'
import Button from '@mui/material/Button'

/* Custom Components */
import { format } from 'date-fns'

import { BaseCard, BaseCardContent } from '@brand/components'
import AddBoxButton from '@brand/components/AddBoxButton'
import SurveyQuestionItem from './SurveyQuestionItem'
import CustomTextField from '@core/components/mui/TextField'
import FileUploaderSingle from '@/components/inputs/FileUploader/FileUploaderSingle'
import TextCountLabel from '@/components/display/TextCountLabel/TextCountLabel'
import AppReactDatepicker from '@/components/inputs/DatePicker/AppReactDatepicker'

/* Constants */
import { CONTENT_WIDTH } from '@brand/config/sizeConfig'
import { DROPZONE_CONFIG_IMAGE } from '@utils/dropzone/dropzoneConfigs'
import { SURVEY_TITLE_MAX_LENGTH } from '@/app/(dashboard)/brand/survey/_components/shared/const'

/* Utils */
import { AlertTwc, useAlert } from '@/components/dialog/AlertTwc'
import { useDropzoneFile } from '@/utils/dropzone'

/* API */
import api from '@/api/brandApi'

const SurveyRegister = () => {
  const [surveyItems, setSurveyItems] = useState([
    { id: 1, templateType: 'RADIO', mandatory: false, title: '', buttons: [] }
  ])

  const { showAlert } = useAlert()
  const [startDate, setStartDate] = useState(null)
  const [endDate, setEndDate] = useState(null)
  const [surveyContent, setSurveyContent] = useState('')
  const [surveyImage, setSurveyImage] = useState(null)

  const [alertOpen, setAlertOpen] = useState(false)
  const [alertMessage, setAlertMessage] = useState({ title: '', message: '' })

  const [saveFieldError, setSaveFieldError] = useState(false)

  const router = useRouter()
  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')
  const surveyId = searchParams.get('surveyId')

  const { control, watch, setValue } = useForm({
    defaultValues: {
      surveyTitle: ''
    }
  })

  useEffect(() => {
    if (surveyId) {
      api
        .surveyManageApi()
        .getFetchSurvey({
          sendData: {
            surveyId: surveyId
          }
        })
        .then(res => {
          const result = res.data

          if (result.code !== 0) throw result.message
          setStartDate(format(result.data.startDate, 'yyyy-MM-dd'))
          setEndDate(format(result.data.endDate, 'yyyy-MM-dd'))
          setValue('surveyTitle', result.data.surveyName)
          setSurveyContent(result.data.surveyContent)
          const imgURL = result.data.surveyImage

          setSurveyImage(imgURL)
          setSurveyItems(
            result.data.surveyTemplates.map(v => {
              return {
                ...v,
                id: v.templateId
              }
            })
          )

          if (imgURL && imgURL.length) {
            fetch(result.data.surveyImage).then(res => {
              res.blob().then(blob => {
                const newFile = new File([blob], '', {
                  type: blob.type
                })

                setFiles([newFile])
              })
            })
          }
        })
    }
  }, [surveyId])

  const surveyTitle = watch('surveyTitle')
  const titleCount = (surveyTitle || '').length

  const { files, dropzoneDisabled, getRootProps, getInputProps, handleRemoveFile, setFiles } = useDropzoneFile({
    config: DROPZONE_CONFIG_IMAGE,
    showAlert
  })

  useEffect(() => {
    if (files && files.length === 1) {
      const formData = new FormData()

      formData.append('file', files[0])
      formData.append('loginId', 'login_id')
      api
        .surveyManageApi()
        .fileUpload({
          brandId: brandId,
          sendData: formData
        })
        .then(res => {
          const result = res.data

          if (result.code !== 0) throw result.message
          setSurveyImage(result.data.imageUrl)
        })
        .catch(error => {
          setAlertMessage({ title: '', message: error })
          setAlertOpen(true)
        })
    }
  }, [files])

  // 오늘 날짜 (시간 제거)
  const today = new Date()

  today.setHours(0, 0, 0, 0)

  // 설문 항목 추가
  const handleAddSurveyItem = () => {
    setSurveyItems(prev => {
      const newId = Math.max(...prev.map(item => item.id), 0) + 1

      return [...prev, { id: newId, templateType: 'RADIO', mandatory: false, title: '', buttons: [] }]
    })
  }

  // 질문 삭제
  const handleDeleteQuestion = surveyItemId => {
    setSurveyItems(prev => {
      // 최소 1개 이상의 질문은 유지
      if (prev.length > 1) {
        return prev.filter(item => item.id !== surveyItemId)
      } else {
        showAlert('최소 1개 이상의 질문이 필요합니다.', 'warning')

        return prev
      }
    })
  }

  // 날짜 변경 핸들러 (시작일/종료일 통합)
  const handleDateChange = (type, date) => {
    if (!date) {
      if (type === 'start') {
        setStartDate(null)
      } else {
        setEndDate(null)
      }

      return
    }

    // 오늘 이전 날짜 선택 시
    const selectedDate = new Date(date)

    selectedDate.setHours(0, 0, 0, 0)

    if (selectedDate < today) {
      showAlert('설문조사 기간은 오늘 이후의 날짜로만 설정할 수 있습니다.', 'warning')

      return
    }

    if (type === 'start') {
      // 종료일이 설정되어 있고, 시작일이 종료일보다 큰 경우
      if (endDate) {
        const endDateObj = new Date(endDate)

        endDateObj.setHours(0, 0, 0, 0)

        if (selectedDate > endDateObj) {
          showAlert('시작일은 종료일보다 클 수 없습니다.', 'warning')

          return
        }
      }

      setStartDate(format(date, 'yyyy-MM-dd'))
    } else {
      // 시작일이 설정되어 있고, 종료일이 시작일보다 작은 경우
      if (startDate) {
        const startDateObj = new Date(startDate)

        startDateObj.setHours(0, 0, 0, 0)

        if (selectedDate < startDateObj) {
          showAlert('종료일은 시작일보다 작을 수 없습니다.', 'warning')

          return
        }
      }

      setEndDate(format(date, 'yyyy-MM-dd'))
    }
  }

  const changeSurveyContent = (event, value) => {
    setSurveyContent(event.target.value)
  }

  const updateSurveyItemById = (id, data) => {
    setSurveyItems(prev => {
      const findIndex = prev.findIndex(v => v.id === id)

      prev[findIndex] = { ...prev[findIndex], ...data }

      return [...prev]
    })
  }

  const clickCopyButton = () => {
    setAlertMessage({
      title: '',
      message:
        '작성 중인 설문조사가 저장되지 않았습니다.\n저장하지 않으시면 작성 중인 내용이 사라집니다.\n이 설문조사의 사본을 만드시겠습니까?',
      callback: () => {
        setValue('surveyTitle', `[복사본] ${surveyTitle ? surveyTitle : '제목 없는 설문조사'}`.slice(0, 50))
        setAlertOpen(false)
      }
    })
    setAlertOpen(true)
  }

  const clickCancelButton = () => {
    setAlertMessage({
      title: '',
      message: '설문조사 등록에서 나가시겠습니까?\n마지막 저장 후 수정된 내용은 저장되지 않습니다.',
      callback: () => {
        router.back()
      }
    })
    setAlertOpen(true)
  }

  const clickSaveButton = () => {
    if (
      !startDate ||
      !endDate ||
      !surveyTitle ||
      surveyItems.filter(v => !v.title || v.buttons.filter(v => !v.value).length).length
    ) {
      setSaveFieldError(true)

      return
    }

    setAlertMessage({
      title: '',
      message: '저장하시겠습니까?\n저장 후 설문진행 버튼을 클릭해야만 응답 수집이 가능합니다.',
      callback: () => {
        setAlertOpen(false)
        api
          .surveyManageApi()
          .postCreateSurvey({
            brandId: brandId,
            sendData: {
              endDate: endDate,
              startDate: startDate,
              surveyContent: surveyContent,
              surveyId: null, // 생성 시 고정
              surveyImage: surveyImage ? surveyImage : '', // null 보내면 서버에러 발생
              surveyName: surveyTitle,
              surveyStatus: 'WAITING', // 생성 시 고정
              surveyTemplates: surveyItems.map(({ id, ...rest }) => {
                return {
                  ...rest,
                  templateId: null
                }
              }),
              type: 'CREATE'
            }
          })
          .then(res => {
            const result = res.data

            if (result.code !== 0) throw result.message
          })
          .catch(error => {
            setAlertMessage({ title: '', message: error })
            setAlertOpen(true)
          })
      }
    })
    setAlertOpen(true)
  }

  return (
    <Grid container direction='column' sx={{ gap: '16px' }}>
      <AlertTwc
        title={alertMessage.title}
        message={alertMessage.message}
        isOpen={alertOpen}
        useCancel={true}
        setButton={{ name: '확인', color: 'primary' }}
        callbackAlertEvent={event => {
          if (event !== 'cancel' && alertMessage.callback) {
            alertMessage.callback()
          } else {
            setAlertOpen(false)
          }
        }}
      />
      <BaseCard>
        <BaseCardContent>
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
                onChange={date => handleDateChange('start', date)}
                placeholderText='시작일을 선택해주세요.'
                dateFormat='yyyy-MM-dd'
                minDate={today}
                customInput={
                  <CustomTextField
                    label='시작일'
                    fullWidth
                    helperText={saveFieldError && !startDate ? '시작일을 선택해주세요.' : ''}
                    error={saveFieldError && !startDate}
                  />
                }
              />
            </Box>
            <Typography sx={{ marginTop: '28px', flexShrink: 0 }}>~</Typography>
            <Box sx={{ flex: 1 }}>
              <AppReactDatepicker
                selected={endDate}
                onChange={date => handleDateChange('end', date)}
                placeholderText='종료일을 선택해주세요.'
                dateFormat='yyyy-MM-dd'
                minDate={startDate || today}
                customInput={
                  <CustomTextField
                    label='종료일'
                    fullWidth
                    helperText={saveFieldError && !endDate ? '종료일을 선택해주세요.' : ''}
                    error={saveFieldError && !endDate}
                  />
                }
              />
            </Box>
          </Box>
        </BaseCardContent>
      </BaseCard>
      <BaseCard sx={{ height: '245px' }}>
        <BaseCardContent sx={{ p: 0, height: '100%' }}>
          <FileUploaderSingle
            files={files}
            onRemoveFile={handleRemoveFile}
            dropzoneDisabled={dropzoneDisabled}
            dropzoneConfig={DROPZONE_CONFIG_IMAGE}
            getRootProps={getRootProps}
            getInputProps={getInputProps}
          />
        </BaseCardContent>
      </BaseCard>
      <BaseCard>
        <BaseCardContent>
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
                  helperText={saveFieldError && !surveyTitle.trim() ? '설문조사 제목을 입력해주세요.' : ''}
                  error={saveFieldError && !surveyTitle.trim()}
                />
              )
            }}
          />
        </BaseCardContent>
      </BaseCard>
      <BaseCard>
        <BaseCardContent>
          <Typography variant='h6'>설문조사 설명</Typography>
          <CustomTextField
            fullWidth
            multiline
            minRows={4}
            placeholder='설문조사 안내 메시지를 입력하세요.'
            sx={{
              mt: '16px'
            }}
            value={surveyContent}
            onChange={changeSurveyContent}
          />
        </BaseCardContent>
      </BaseCard>

      {/* 설문조사 질문 생성 영역 */}
      {surveyItems.map(item => (
        <SurveyQuestionItem
          key={item.id}
          surveyItemId={item.id}
          surveyItems={surveyItems}
          onSurveyItemsChange={setSurveyItems}
          onDeleteQuestion={handleDeleteQuestion}
          updateSurveyItemById={updateSurveyItemById}
          saveFieldError={saveFieldError}
          surveyItem={item}
        />
      ))}

      {/* 설문 항목 추가 버튼 */}
      <AddBoxButton onClick={handleAddSurveyItem} children='설문 항목 추가' />

      {/* 저장 버튼 */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: CONTENT_WIDTH }}>
        <Button variant='outlined' color='primary' onClick={clickCopyButton}>
          <i className='tabler-files text-[20px]' style={{ marginRight: '8px' }} />
          사본 만들기
        </Button>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant='tonal' color='secondary' onClick={clickCancelButton}>
            취소
          </Button>
          <Button variant='contained' color='primary' onClick={clickSaveButton}>
            저장
          </Button>
          {/* <Button variant='tonal'>미리보기</Button> */}
        </Box>
      </Box>
    </Grid>
  )
}

export default SurveyRegister
