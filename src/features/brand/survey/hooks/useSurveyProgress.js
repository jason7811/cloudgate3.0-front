'use client'

import { useState, useMemo } from 'react'
import { useParams } from 'next/navigation'
import { filterSurveys, getSurveyMockData } from '../lib'

/**
 * 설문조사 진행 상태 비즈니스 로직 훅
 */
export const useSurveyProgress = () => {
  const params = useParams()
  const brandId = params?.brandId
  const SURVEY_MOCK_DATA = useMemo(() => getSurveyMockData(brandId), [brandId])

  const [tabBoxValue, setTabBoxValue] = useState('all')
  const [page, setPage] = useState(1)
  const itemsPerPage = 4

  // 탭 변경 핸들러
  const handleTabBoxCallback = event => {
    setTabBoxValue(event.data)
    setPage(1) // 탭 변경 시 첫 페이지로 리셋
  }

  // 각 탭별 설문조사 개수 계산
  const getSurveyCount = filterType => {
    return filterSurveys(SURVEY_MOCK_DATA, filterType).length
  }

  // TabBox 데이터 (각 탭별 개수 포함)
  const tabBoxData = [
    { value: 'all', label: `전체 (${getSurveyCount('all')})` },
    { value: 'in-progress', label: `진행 (${getSurveyCount('in-progress')})` },
    { value: 'waiting', label: `대기 (${getSurveyCount('waiting')})` },
    { value: 'scheduled', label: `예정 (${getSurveyCount('scheduled')})` },
    { value: 'completed', label: `완료 (${getSurveyCount('completed')})` }
  ]

  // 탭별 필터링된 설문조사 목록
  const filteredSurveys = filterSurveys(SURVEY_MOCK_DATA, tabBoxValue)

  // 페이지네이션 계산
  const totalPages = Math.ceil(filteredSurveys.length / itemsPerPage)
  const startIndex = (page - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedSurveys = filteredSurveys.slice(startIndex, endIndex)

  // 페이지 변경 핸들러
  const handlePageChange = (event, value) => {
    setPage(value)
  }

  return {
    // 상태
    tabBoxValue,
    page,
    tabBoxData,
    filteredSurveys,
    paginatedSurveys,
    totalPages,
    // 핸들러
    handleTabBoxCallback,
    handlePageChange
  }
}
