'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'

import Grid from '@mui/material/Grid2'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import Collapse from '@mui/material/Collapse'
import InputAdornment from '@mui/material/InputAdornment'

import RadioGroup from '@mui/material/RadioGroup'

import Radio from '@mui/material/Radio'

import Typography from '@mui/material/Typography'

import FormControlLabel from '@mui/material/FormControlLabel'

import Card from '@mui/material/Card'
import { BaseCard, BaseCardContent } from '@/@brand/components'
import CustomTextField from '@/@core/components/mui/TextField'
import CustomAutocomplete from '@/@core/components/mui/Autocomplete'
import { SelectTwc } from '@/components/forms/SelectTwc'
import { DatePresetSelector } from '@/components/forms/PresetSelector'
import { CheckboxTwc } from '@/components/forms/Checkbox'
import { MultiSelectTwc } from '@/components/forms/MultiSelectTwc'
import AutoCompleteSwitch from '@/components/forms/AutoCompleteSwitch/AutoCompleteSwitch'

import { CONTENT_WIDTH } from '@/@brand/config/sizeConfig'

/**
 * TicketSearchForm - 티켓 검색 필터 박스 컴포넌트
 *
 * @param {Array} searchList - 검색 필터 데이터 배열
 * @param {function} onSearch - 검색 실행 시 호출되는 콜백 함수
 * @param {object} initialSearchData - 초기 검색 데이터
 * @param {function} callbackEvent - 필터 값 변경 시 호출되는 콜백 함수
 * @param {function} onReset - 검색 초기화 시 호출되는 콜백 함수
 * @param {boolean} fullWidth - true(기본): 가로 full, false: BaseCard 기본 max/min(960px 등) 적용
 */
const SearchFilterBox = ({
  searchList,
  onSearch,
  initialSearchData,
  callbackEvent,
  onReset,
  width = CONTENT_WIDTH,
  fullWidth = false // true: 가로 full, false: BaseCard 기본 max/min(960px 등) 적용
}) => {
  const [searchData, setSearchData] = useState({})
  const [isExpanded, setIsExpanded] = useState(false)
  const [contentOpacity, setContentOpacity] = useState(isExpanded ? 1 : 0)
  const [isInit, setIsInit] = useState(false)

  // 확장 가능한 필터가 있는지 확인
  const hasAdvancedFilters = useMemo(() => {
    return searchList.some(item => item.expandable === true)
  }, [searchList])

  // 초기화 처리 및 타입별 데이터 전처리
  useEffect(() => {
    const defaultInit = searchInit(searchList)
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
        value = value.join(',')
      }

      mergedInit[id] = value
    })

    setSearchData(mergedInit)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /**
   * 검색 데이터 초기화 함수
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
        case 'autocomplete':
          initData[id] = ''
          break
        case 'datePreset':
          // useAll이 true인 경우 전체를 기본값으로 설정
          initData[id] = {
            startDate: null,
            endDate: null,
            selectedPreset: item.useAll === true ? 'all' : null
          }
          break
        case 'date':
          // useAll이 true인 경우 전체를 기본값으로 설정
          initData[id] = {
            startDate: null,
            endDate: null,
            selectedPreset: item.useAll === true ? 'all' : null
          }
          break
        case 'multiSelect':
          initData[id] = []
          break
        case 'autocompleteSwitch':
          initData[id] = ''
          break
        case 'radio':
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
   */
  const isSearchButtonDisabled = () => {
    return searchList.some(item => {
      if (!item.required) return false
      const v = searchData[item.id]

      if (Array.isArray(v)) return v.length === 0

      return !v
    })
  }

  /**
   * 텍스트 필드 값 변경 핸들러
   */
  const handleChangeText = event => {
    const { name, value } = event.target

    const updated = {
      ...searchData,
      [name]: value
    }

    setSearchData(updated)

    if (callbackEvent) {
      callbackEvent({
        callbackType: 'searchValue',
        data: { id: name, type: 'textField', value }
      })
    }
  }

  /**
   * 라디오 버튼 값 변경 핸들러
   */
  const handleRadioChange = (itemId, value) => {
    const updated = {
      ...searchData,
      [itemId]: value
    }

    setSearchData(updated)

    if (callbackEvent) {
      callbackEvent({
        callbackType: 'searchValue',
        data: { id: itemId, type: 'radio', value }
      })
    }
  }

  /**
   * 셀렉트 및 체크박스 값 변경 핸들러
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
   * Autocomplete 값 변경 핸들러
   */
  const handleAutocompleteChange = (item, newValue) => {
    const value = newValue ? newValue.id : ''

    const updated = {
      ...searchData,
      [item.id]: value
    }

    setSearchData(updated)

    if (callbackEvent) {
      callbackEvent({
        callbackType: 'searchValue',
        data: { id: item.id, type: 'autocomplete', value }
      })
    }
  }

  /**
   * 날짜 범위 변경 핸들러
   */
  const handleDateRangeChange = (item, dates) => {
    const [start, end] = dates

    // 함수형 업데이트로 최신 상태 참조하여 selectedPreset 유지
    setSearchData(prev => ({
      ...prev,
      [item.id]: {
        ...prev[item.id],
        startDate: start,
        endDate: end
      }
    }))

    if (callbackEvent) {
      callbackEvent({
        callbackType: 'searchValue',
        data: { id: item.id, type: 'datePreset', value: { startDate: start, endDate: end } }
      })
    }
  }

  /**
   * 프리셋 변경 핸들러
   */
  const handlePresetChange = (item, preset) => {
    // 함수형 업데이트로 최신 상태 참조
    setSearchData(prev => ({
      ...prev,
      [item.id]: {
        ...prev[item.id],
        selectedPreset: preset
      }
    }))

    if (callbackEvent) {
      callbackEvent({
        callbackType: 'searchValue',
        data: { id: item.id, type: 'datePreset', value: preset }
      })
    }
  }

  /**
   * 검색 실행 핸들러
   */
  const handleSearch = useCallback(() => {
    onSearch(searchData)
  }, [searchData, onSearch])

  /**
   * 검색 초기화 핸들러
   */
  const handleReset = useCallback(() => {
    const resetData = searchInit(searchList)

    setSearchData(resetData)

    if (onReset) {
      onReset(resetData)
    }
  }, [searchList, onReset])

  /**
   * Autocomplete 필터 옵션
   */
  const filterOptions = (options, { inputValue }) => {
    if (!inputValue) return options
    const searchLower = inputValue.toLowerCase()

    return options.filter(option => option.name?.toLowerCase().includes(searchLower))
  }

  /**
   * Autocomplete "전체" 옵션 생성
   */
  const getAllAutocompleteOption = useCallback(item => {
    const name = item.allLabel || item.placeholder || '전체'

    return { id: 'all', name }
  }, [])

  /**
   * Autocomplete 값 가져오기
   */
  const getAutocompleteValue = item => {
    const value = searchData[item.id]

    if (!value) return null

    // all 옵션 처리
    if (item.useAll === true && value === 'all') {
      return getAllAutocompleteOption(item)
    }

    return item.data?.find(option => option.id === value) || null
  }

  /**
   * 반응형 그리드 props 계산
   * breakpoints가 있으면 우선 적용(full width 등), 없을 때만 flexGrow / auto
   */
  const getGridProps = item => {
    if (item.breakpoints) {
      return item.breakpoints
    }
    if (item.flexGrow) {
      return {
        size: undefined,
        sx: { flexGrow: 1, minWidth: 300 }
      }
    }
    return { size: 'auto' }
  }

  /**
   * 필터 렌더링
   */
  const renderFilter = item => {
    const isThisDisabled = isSearchButtonDisabled() && !item.required
    const gridProps = getGridProps(item)
    const isExpandable = item.expandable === true

    // 확장 가능한 필터이고 확장되지 않은 경우 숨김
    if (isExpandable && !isExpanded) {
      return null
    }

    return (
      <Grid
        key={item.id}
        {...gridProps}
        sx={
          item.type === 'textField' && item.showSearchIcon
            ? {
                '& .MuiInputBase-inputAdornedStart': {
                  paddingInlineStart: '8px !important'
                }
              }
            : undefined
        }
      >
        {/* 텍스트 필드 */}
        {item.type === 'textField' && (
          <CustomTextField
            value={searchData[item.id] || ''}
            name={item.id}
            label={item.label}
            placeholder={item.placeholder || item.data}
            fullWidth
            onChange={handleChangeText}
            onKeyDown={event => event.key === 'Enter' && handleSearch()}
            disabled={item.disabled ? item.disabled : isThisDisabled}
            InputProps={
              item.showSearchIcon
                ? {
                    startAdornment: (
                      <InputAdornment position='start'>
                        <i className='tabler-search' style={{ color: 'var(--mui-palette-text-secondary)' }} />
                      </InputAdornment>
                    )
                  }
                : undefined
            }
          />
        )}

        {/* 셀렉트 박스 */}
        {item.type === 'select' && (
          <SelectTwc
            listData={item}
            value={searchData[item.id] || ''}
            useAll={item.useAll === true}
            isDisabled={isThisDisabled}
            callbackData={callbackData}
            isInit={isInit}
            required={item.required}
          />
        )}

        {/* 체크박스 그룹 */}
        {item.type === 'checkbox' && (
          <CheckboxTwc
            listData={item}
            value={searchData[item.id] || ''}
            isRow={item.isRow !== false}
            useAll={item.useAll === true}
            callbackData={callbackData}
            disabled={isThisDisabled}
          />
        )}

        {/* 라디오 버튼 그룹 */}
        {item.type === 'radio' && (
          <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
            {item.label && (
              <Typography color='text.primary' variant='InputLabel' sx={{ mb: 1 }}>
                {item.label}
              </Typography>
            )}
            <RadioGroup
              row={item.isRow === true}
              aria-label={item.id}
              name={item.id}
              value={searchData[item.id] || ''}
              onChange={event => handleRadioChange(item.id, event.target.value)}
              sx={{
                display: 'flex',
                flexDirection: item.isRow === true ? 'row' : 'column',
                flexWrap: 'nowrap',
                gap: 1
              }}
            >
              {item.data &&
                item.data.map((option, index) => (
                  <FormControlLabel
                    key={option.id || option.value || index}
                    value={option.id || option.value}
                    control={<Radio />}
                    label={option.name || option.label}
                    sx={{
                      margin: 0,
                      whiteSpace: 'nowrap',
                      '& .MuiFormControlLabel-label': {
                        whiteSpace: 'nowrap'
                      }
                    }}
                  />
                ))}
            </RadioGroup>
          </Box>
        )}

        {/* Autocomplete */}
        {item.type === 'autocomplete' && (
          <CustomAutocomplete
            options={item.useAll === true ? [getAllAutocompleteOption(item), ...(item.data || [])] : item.data || []}
            getOptionLabel={option => option.name || ''}
            value={getAutocompleteValue(item)}
            onChange={(event, newValue) => handleAutocompleteChange(item, newValue)}
            renderInput={params => <CustomTextField {...params} label={item.label} placeholder={item.placeholder} />}
            filterOptions={filterOptions}
            disableClearable={item.disableClearable !== false}
            isOptionEqualToValue={(option, value) => option.id === value?.id}
            clearOnBlur={item.clearOnBlur !== false}
          />
        )}

        {/* 날짜 프리셋 선택기 */}
        {(item.type === 'datePreset' || item.type === 'date') && (
          <DatePresetSelector
            startDate={searchData[item.id]?.startDate}
            endDate={searchData[item.id]?.endDate}
            selectedPreset={searchData[item.id]?.selectedPreset}
            onDateRangeChange={dates => handleDateRangeChange(item, dates)}
            onPresetChange={preset => handlePresetChange(item, preset)}
            label={item.label || '검색 기간'}
            defaultPreset={item.defaultPreset !== false}
            useAll={item.useAll === true}
            dateLayout={item.dateLayout}
            timeFormat={item.timeFormat}
          />
        )}

        {/* 커스텀 렌더링 */}
        {item.type === 'custom' &&
          item.render &&
          item.render(searchData[item.id], searchData, updatedData => {
            setSearchData(prev => ({ ...prev, ...updatedData }))

            if (callbackEvent) {
              Object.keys(updatedData).forEach(key => {
                const matchedItem = searchList.find(i => i.id === key)

                if (matchedItem) {
                  callbackEvent({
                    callbackType: 'searchValue',
                    data: { id: key, type: matchedItem.type, value: updatedData[key] }
                  })
                }
              })
            }
          })}

        {/* MultiSelect */}
        {item.type === 'multiSelect' && (
          <MultiSelectTwc
            listData={item}
            value={searchData[item.id] || []}
            useAll={item.useAll === true}
            isDisabled={isThisDisabled}
            callbackData={callbackData}
          />
        )}

        {/* AutocompleteSwitch */}
        {item.type === 'autocompleteSwitch' && (
          <AutoCompleteSwitch
            listData={item}
            value={searchData[item.id] || ''}
            searchData={searchData}
            useAll={item.useAll === true}
            isDisabled={isThisDisabled}
            callbackData={callbackData}
          />
        )}
      </Grid>
    )
  }

  return (
    <BaseCard fullWidth={fullWidth}>
      {/* 상단: 기본 필터 영역 + 더보기 버튼 */}
      <BaseCardContent sx={{ pb: 2 }}>
        <Grid container spacing={4} sx={{ alignItems: 'flex-end' }}>
          {searchList.filter(item => !item.expandable).map(item => renderFilter(item))}

          {hasAdvancedFilters && (
            <Grid size={12}>
              <Button
                variant='text'
                onClick={() => setIsExpanded(prev => !prev)}
                startIcon={
                  <i
                    className={isExpanded ? 'tabler-circle-minus' : 'tabler-circle-plus'}
                    style={{ fontSize: '16px', color: 'var(--mui-palette-primary-main)' }}
                  />
                }
                sx={{ color: 'var(--mui-palette-text-primary)', textTransform: 'none' }}
              >
                {isExpanded ? '닫기' : '더보기'}
              </Button>
            </Grid>
          )}
        </Grid>
      </BaseCardContent>

      {/* 중간: 확장 필터 영역 (노란 배경) */}
      <BaseCardContent sx={{ px: 0, py: 0, marginBottom: isExpanded ? 2 : 0 }}>
        <Box
          sx={{
            backgroundColor: isExpanded ? '#F7F7F7' : 'transparent',
            pt: isExpanded ? 5 : 0,
            pb: isExpanded ? 5 : 0,
            px: 6,
            transition: 'background-color 200ms ease, padding-bottom 200ms ease'
          }}
        >
          <Collapse
            in={isExpanded}
            timeout={200}
            unmountOnExit={false}
            onEntering={() => setContentOpacity(1)}
            onExiting={() => setContentOpacity(0)}
          >
            <Grid
              container
              spacing={4}
              sx={{ alignItems: 'flex-end', opacity: contentOpacity, transition: 'opacity 200ms ease' }}
            >
              {searchList.filter(item => item.expandable).map(item => renderFilter(item))}
            </Grid>
          </Collapse>
        </Box>
      </BaseCardContent>

      {/* 하단: 검색 버튼들 */}
      <BaseCardContent>
        <Grid container>
          <Grid size={12}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
              {onReset && (
                <Button variant='tonal' color='secondary' onClick={handleReset} sx={{ textTransform: 'none' }}>
                  검색 초기화
                </Button>
              )}
              <Button
                variant='contained'
                color='primary'
                disabled={isSearchButtonDisabled()}
                onClick={handleSearch}
                sx={{ textTransform: 'none', ml: onReset ? 'auto' : 0 }}
              >
                검색
              </Button>
            </Box>
          </Grid>
        </Grid>
      </BaseCardContent>
    </BaseCard>
  )
}

export default SearchFilterBox
