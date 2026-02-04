import { useMemo } from 'react'

/**
 * 멀티 셀렉트 공통 로직 훅
 * @param {Array} data - 옵션 데이터 배열
 * @param {Array<string>} value - 선택된 값 배열
 * @param {boolean} useAll - "전체" 옵션 사용 여부
 * @returns {{selectedValues: Array<string>, isAllSelected: boolean, displayText: string}}
 */
export const useMultiSelect = (data = [], value = [], useAll = false) => {
  const selectedValues = useMemo(() => {
    return Array.isArray(value) ? value.map(String) : []
  }, [value])

  const isAllSelected = useMemo(() => {
    if (!useAll || data.length === 0) return false
    return data.every(opt => selectedValues.includes(String(opt.id)))
  }, [data, useAll, selectedValues])

  const displayText = useMemo(() => {
    const filtered = data.filter(opt => selectedValues.includes(String(opt.id)))
    if (isAllSelected) return '전체'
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
 */
export const createMultiSelectHandler = (data, selectedValues, useAll, isAllSelected, listDataId, callbackData) => {
  return optionId => {
    if (useAll && optionId === 'all') {
      const nextIds = isAllSelected ? [] : data.map(opt => String(opt.id))
      callbackData?.({ [listDataId]: nextIds })
      return
    }
    let newSelectedValues = [...selectedValues]
    if (newSelectedValues.includes(String(optionId))) {
      newSelectedValues = newSelectedValues.filter(id => id !== String(optionId))
    } else {
      newSelectedValues.push(String(optionId))
    }
    const filteredIds = newSelectedValues.filter(id => id !== 'all')
    callbackData?.({ [listDataId]: filteredIds })
  }
}
