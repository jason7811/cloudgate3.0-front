'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useDropzoneFile } from '@/utils/dropzone'
import { DROPZONE_CONFIG_IMAGE } from '@/utils/dropzone/dropzoneConfigs'
import { useAlert } from '@/components/dialog/AlertTwc'
import { SURVEY_TITLE_MAX_LENGTH } from '../lib/constants'

/**
 * 설문조사 등록 비즈니스 로직 훅
 */
export const useSurveyRegister = () => {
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

  // 오늘 날짜 (시간 제거)
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // 설문 항목 추가
  const handleAddSurveyItem = () => {
    setSurveyItems(prev => {
      const newId = Math.max(...prev.map(item => item.id), 0) + 1
      return [...prev, { id: newId }]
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
      setStartDate(date)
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
      setEndDate(date)
    }
  }

  return {
    // 상태
    surveyItems,
    setSurveyItems,
    startDate,
    endDate,
    surveyTitle,
    titleCount,
    files,
    dropzoneDisabled,
    control,
    // 핸들러
    handleAddSurveyItem,
    handleDeleteQuestion,
    handleDateChange,
    handleRemoveFile,
    getRootProps,
    getInputProps,
    // 상수
    today,
    SURVEY_TITLE_MAX_LENGTH
  }
}
