import { useMemo } from 'react'

/**
 * 멀티 셀렉트 공통 로직 훅
 * @param {Array} data - 옵션 데이터 배열
 * @param {Array<string>} value - 선택된 값 배열
 * @param {boolean} useAll - "전체" 옵션 사용 여부
 * @returns {{selectedValues: Array<string>, isAllSelected: boolean, displayText: string}}
 */
export const useMultiSelect = (data = [], value = [], useAll = false) => {
  // 선택된 값들을 배열로 변환
  const selectedValues = useMemo(() => {
    return Array.isArray(value) ? value.map(String) : []
  }, [value])

  // 전체 선택 여부 확인
  const isAllSelected = useMemo(() => {
    if (!useAll || data.length === 0) return false
    return data.every(opt => selectedValues.includes(String(opt.id)))
  }, [data, useAll, selectedValues])

  // 선택된 값들을 텍스트로 표시하기 위한 displayText
  const displayText = useMemo(() => {
    const filtered = data.filter(opt => selectedValues.includes(String(opt.id)))

    // 전체 선택된 경우
    if (isAllSelected) {
      return '전체'
    }

    if (filtered.length >= 2) return `${filtered.length}개 지점`
    return filtered[0]?.name || '없음'
  }, [data, selectedValues, isAllSelected, useAll])

  return {
    selectedValues,
    isAllSelected,
    displayText
  }
}

/**
 * 멀티 셀렉트 값 변경 핸들러 생성
 * @param {Array} data - 옵션 데이터 배열
 * @param {Array<string>} selectedValues - 현재 선택된 값 배열
 * @param {boolean} useAll - "전체" 옵션 사용 여부
 * @param {boolean} isAllSelected - 전체 선택 여부
 * @param {string} listDataId - 리스트 데이터 ID
 * @param {Function} callbackData - 콜백 함수
 * @returns {Function} 핸들러 함수
 */
export const createMultiSelectHandler = (data, selectedValues, useAll, isAllSelected, listDataId, callbackData) => {
  return optionId => {
    // "전체" 토글 처리
    if (useAll && optionId === 'all') {
      const nextIds = isAllSelected ? [] : data.map(opt => String(opt.id))
      callbackData?.({ [listDataId]: nextIds })
      return
    }

    // 개별 옵션 토글
    let newSelectedValues = [...selectedValues]

    if (newSelectedValues.includes(String(optionId))) {
      // 선택 해제
      newSelectedValues = newSelectedValues.filter(id => id !== String(optionId))
    } else {
      // 선택 추가
      newSelectedValues.push(String(optionId))
    }

    // "전체" 옵션 제거 (개별 선택 시)
    const filteredIds = newSelectedValues.filter(id => id !== 'all')
    callbackData?.({ [listDataId]: filteredIds })
  }
}
