'use client'

import { useEffect, useState, useCallback, useRef } from 'react'

import { formatCheckedItems } from '@/utils/formatters'

/**
 * SearchFilterBox 상태 관리 훅
 * 검색 필터 상태와 이벤트 핸들링 로직
 *
 * @param {Array} searchList - 검색 필터 데이터 배열
 * @param {function} onSearch - 검색 실행 시 호출되는 콜백 함수
 * @param {object} initialSearchData - 초기 검색 데이터
 * @param {function} callbackEvent - 필터 값 변경 시 호출되는 콜백 함수
 * @returns {object} 검색 필터 상태와 핸들러들
 */
export const useSearchFilterBox = (searchList, onSearch, initialSearchData, callbackEvent) => {
  const [searchData, setSearchData] = useState({})
  const [isInit, setIsInit] = useState(false)
  const [expandStates, setExpandStates] = useState({})
  const prevWorkplacesId = useRef()

  /**
   * 초기화 처리 및 타입별 데이터 전처리
   */
  useEffect(() => {
    const defaultInit = searchInit(searchList) // 기본 초기화 데이터 생성
    const mergedInit = {}

    searchList.forEach(item => {
      const id = item.id
      let value = defaultInit[id]

      // 초기 검색 데이터 병합
      if (initialSearchData && initialSearchData.hasOwnProperty(id)) {
        value = initialSearchData[id]
      }

      // 체크박스 타입의 데이터는 콤마로 구분된 문자열로 변환
      if (item.type === 'checkbox' && Array.isArray(value)) {
        value = formatCheckedItems(value)
      }

      mergedInit[id] = value
    })

    setSearchData(mergedInit) // 초기화된 검색 데이터 설정
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /**
   * expandSetting 처리 (워크플레이스 변경 시 체크박스 상태 자동 조정)
   */
  useEffect(() => {
    const newExpandStates = {}

    searchList.forEach(item => {
      if (item.type === 'checkbox' && item.expandSetting) {
        const { targetId, rules } = item.expandSetting
        const targetValue = searchData[targetId]
        let matchedRule = rules.find(rule => rule.value === targetValue)

        if (!matchedRule) {
          matchedRule = rules.find(rule => rule.value === '*')
        }

        if (matchedRule) {
          newExpandStates[item.id] = {
            checked: matchedRule.checked,
            disabled: matchedRule.disabled
          }

          // 타겟 값이 변경된 경우에만 체크박스 값 자동 반영
          if (prevWorkplacesId.current !== targetValue) {
            setSearchData(prev => ({
              ...prev,
              [item.id]: formatCheckedItems(matchedRule.checked)
            }))
          }
        }
      }
    })

    setExpandStates(newExpandStates)
    prevWorkplacesId.current = searchData['workplaces_id']
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchData['workplaces_id']])

  /**
   * 기본 초기화 데이터 생성 함수
   */
  const searchInit = searchList => {
    const initData = {}

    searchList.forEach(item => {
      const { id, type, defaultValue } = item

      if (defaultValue !== undefined) {
        initData[id] = defaultValue

        return
      }

      // 타입별 기본값 설정
      switch (type) {
        case 'textField':
          initData[id] = ''
          break
        case 'select':
          initData[id] = ''
          break
        case 'checkbox':
          initData[id] = ''
          break
        default:
          initData[id] = ''
      }
    })

    return initData
  }

  /**
   * 검색 버튼 비활성화 여부 확인
   * 필수 필드 중 하나라도 값이 없으면 비활성화
   */
  const isSearchButtonDisabled = () => {
    return searchList.some(item => item.required && !searchData[item.id])
  }

  /**
   * 텍스트 필드 값 변경 핸들러
   *
   * @param {object} event - 텍스트 필드 이벤트 객체
   */
  const handleChangeText = event => {
    const { name, value } = event.target

    const updated = {
      ...searchData,
      [name]: value
    }

    setSearchData(updated)

    // 콜백 이벤트 호출
    if (callbackEvent) {
      callbackEvent({
        callbackType: 'searchValue',
        data: { id: name, type: 'textField', value }
      })
    }
  }

  /**
   * 셀렉트 및 체크박스 값 변경 핸들러
   *
   * @param {object} data - 변경된 데이터
   */
  const callbackData = useCallback(
    data => {
      setSearchData(prevState => {
        const updated = {
          ...prevState,
          ...data
        }

        const [key] = Object.keys(data)
        const matchedItem = searchList.find(item => item.id === key)

        // 필수 필드 값 변경 시 초기화 상태 업데이트
        if (matchedItem && matchedItem.required && data[key] && data[key] !== prevState[key]) {
          setIsInit(prev => !prev)
        }

        // 콜백 이벤트 호출
        if (callbackEvent && matchedItem) {
          callbackEvent({
            callbackType: 'searchValue',
            data: {
              id: key,
              type: matchedItem.type,
              value: data[key]
            }
          })
        }

        return updated
      })
    },
    [searchList, callbackEvent]
  )

  /**
   * 반응형 그리드 props 계산
   */
  const getGridProps = item => {
    if (item.flexGrow) {
      return {
        size: undefined,
        sx: { flexGrow: 1, minWidth: 300 }
      }
    }

    if (item.breakpoints) {
      // Grid2 형식으로 변환 (기존 breakpoints가 { xs: 12 } 형식이면 { size: { xs: 12 } }로 변환)
      if (
        item.breakpoints.xs !== undefined ||
        item.breakpoints.sm !== undefined ||
        item.breakpoints.md !== undefined ||
        item.breakpoints.lg !== undefined ||
        item.breakpoints.xl !== undefined
      ) {
        return { size: item.breakpoints }
      }
      return item.breakpoints
    }

    return { size: 'auto' }
  }

  /**
   * 검색 실행 핸들러
   */
  const handleSearch = useCallback(() => {
    onSearch(searchData) // 검색 데이터 전달
  }, [searchData, onSearch])

  return {
    searchData,
    isInit,
    expandStates,
    isSearchButtonDisabled,
    handleChangeText,
    callbackData,
    handleSearch,
    getGridProps
  }
}
