'use client'

import { useEffect, useRef } from 'react'

/**
 * SelectTwc 상태 관리 훅
 * 셀렉트 박스 상태와 이벤트 핸들링 로직
 * 
 * @param {object} listData - 셀렉트 박스 데이터 (id, label, data 배열 포함)
 * @param {string} value - 현재 선택된 값
 * @param {boolean} isInit - 초기화 여부
 * @param {boolean} required - 필수 여부
 * @param {function} callbackData - 선택된 값 변경 시 호출되는 콜백 함수
 * @returns {object} 셀렉트 박스 상태와 핸들러들
 */
export const useSelectTwc = (listData, value, isInit, required, callbackData) => {
  // ** Ref to track previous isInit value
  const prevIsInitRef = useRef(isInit)

  /**
   * isInit 변경 시 비필수 항목 초기화
   */
  useEffect(() => {
    if (prevIsInitRef.current !== isInit && !required) {
      callbackData?.({ [listData.id]: '' }) // 초기화 시 선택값을 빈 문자열로 설정
    }

    prevIsInitRef.current = isInit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInit])

  /**
   * setFirstValue 처리
   * value가 없고 setFirstValue가 true인 경우 첫 번째 값을 기본값으로 설정
   */
  useEffect(() => {
    if (!value && listData?.setFirstValue && Array.isArray(listData.data) && listData.data.length > 0) {
      callbackData?.({ [listData.id]: listData.data[0].id }) // 첫 번째 값을 기본값으로 설정
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listData])

  /**
   * 셀렉트 박스 값 변경 핸들러
   *
   * @param {object} event - 셀렉트 박스 이벤트 객체
   */
  const handleChange = (event) => {
    const selected = event.target.value
    callbackData?.({ [listData.id]: selected }) // 선택된 값을 콜백 함수로 전달
  }

  return {
    handleChange
  }
}