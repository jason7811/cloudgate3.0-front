'use client'

import { useMemo } from 'react'

import { formatCheckedItems } from '@/utils/formatters'

/**
 * CheckboxTwc 상태 관리 훅
 * 체크박스 선택 상태와 이벤트 핸들링 로직
 *
 * @param {string} value - 현재 선택된 값 (콤마로 구분된 문자열)
 * @param {object} listData - 체크박스 리스트 데이터
 * @param {string} setKey - 데이터에서 키로 사용할 필드명
 * @param {function} callbackData - 선택된 값 변경 시 호출되는 콜백 함수
 * @returns {object} 체크박스 상태와 핸들러들
 */
export const useCheckboxTwc = (value, listData, setKey, callbackData) => {
  /**
   * 현재 선택된 값을 배열로 변환 (콤마 구분 문자열 → 배열)
   */
  const valueArray = useMemo(() => {
    return (value || '').split(',').filter(v => v)
  }, [value])

  /**
   * 체크박스 변경 핸들러
   * @param {object} event - 체크박스 이벤트 객체
   */
  const handleChange = event => {
    const { name, checked } = event.target
    let newValue = [...valueArray]

    if (checked) {
      // 체크된 경우 값을 추가
      newValue.push(name)
    } else {
      // 체크 해제된 경우 값을 제거
      newValue = newValue.filter(val => val !== name)
    }

    // 변경된 값을 콜백 함수로 전달 (부모 컴포넌트로 값 전달)
    callbackData({ [listData.id]: formatCheckedItems(newValue) })
  }

  /**
   * 체크박스 데이터 처리 함수
   * @param {object} data - 체크박스 데이터
   * @param {boolean} disabled - 전체 비활성화 여부
   * @param {array} disabledList - 개별 비활성화 id 배열
   * @returns {object} 처리된 체크박스 데이터
   */
  const processCheckboxData = (data, disabled, disabledList) => {
    // 데이터에서 키로 사용할 필드 설정 (setKey가 있으면 해당 필드, 없으면 id)
    const key = setKey ? data[setKey] : data.id

    // 전체 disabled 또는 disabledList에 포함된 경우 비활성화
    const isDisabled = disabled || disabledList.includes(key)

    return {
      key,
      name: data.name,
      checked: valueArray.includes(key),
      disabled: isDisabled
    }
  }

  return {
    valueArray,
    handleChange,
    processCheckboxData
  }
}
