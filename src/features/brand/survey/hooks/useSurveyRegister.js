'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useDropzoneFile } from '@/utils/dropzone'
import { DROPZONE_CONFIG_IMAGE } from '@/utils/dropzone/dropzoneConfigs'
import { useAlert } from '@components/AlertTwc'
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
    const newId = Math.max(...surveyItems.map(item => item.id), 0) + 1
    setSurveyItems([...surveyItems, { id: newId }])
  }

  // 질문 삭제
  const handleDeleteQuestion = surveyItemId => {
    // 최소 1개 이상의 질문은 유지
    if (surveyItems.length > 1) {
      setSurveyItems(surveyItems.filter(item => item.id !== surveyItemId))
    } else {
      showAlert('최소 1개 이상의 질문이 필요합니다.', 'warning')
    }
  }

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
    handleStartDateChange,
    handleEndDateChange,
    handleRemoveFile,
    getRootProps,
    getInputProps,
    // 상수
    today,
    SURVEY_TITLE_MAX_LENGTH
  }
}
