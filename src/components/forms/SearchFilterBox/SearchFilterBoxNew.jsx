'use client'

/**
 * SearchFilterBoxNew - 공통 검색 필터 박스 모듈 (새 설계)
 *
 * [공통 모듈 설계]
 * - 여러 페이지(티켓, 상담, 주문 등)에서 공통으로 사용하는 검색/필터 UI
 * - searchList 설정만으로 필터 타입·레이아웃·초기값 제어 (설정 기반)
 * - Props 계약: 기존 SearchFilterBox와 동일한 인터페이스로 교체 가능
 *
 * [지원 필터 타입 예정]
 * textField | select | checkbox | radio | autocomplete | datePreset | date | multiSelect | autocompleteSwitch | custom
 *
 * [사용처]
 * - import { SearchFilterBoxNew } from '@/components/forms/SearchFilterBox'
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import { BaseCard, BaseCardContent } from '@/@brand/components'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid2'
import InputAdornment from '@mui/material/InputAdornment'
import CustomTextField from '@/@core/components/mui/TextField'
import { SelectTwc } from '@/components/forms/SelectTwc'
import { DatePresetSelector } from '@/components/forms/PresetSelector'

/**
 * SearchFilterBoxNew - 공통 검색 필터 박스 (새 설계용 뼈대)
 *
 * @param {Array} searchList - 검색 필터 정의 [{ id, type, label, ... }]
 *   - select 타입: data(배열) 또는 dataSource('brandInfos' 등) 로 옵션 지정. dataSource 시 Redux에서 옵션 조회
 * @param {function} onSearch - 검색 버튼 클릭 시에만 (searchData) => void
 * @param {object} [initialSearchData] - 초기값 { [id]: value }
 * @param {function} [onReset] - 초기화 클릭 시 (resetData) => void
 * @param {boolean} [fullWidth=false] - true: 가로 full
 */
const SearchFilterBoxNew = ({
  searchList = [],
  onSearch,
  initialSearchData,
  onReset,
  fullWidth = false
}) => {
  const [searchData, setSearchData] = useState({})

  // Redux 기반 셀렉트 옵션 (dataSource: 'brandInfos' 시 사용)
  const brandInfos = useSelector(state => state.workplaceSlice?.authority?.brandInfos)
  const brandOptions = useMemo(
    () => (brandInfos || []).map(b => ({ id: b.id, name: b.name })),
    [brandInfos]
  )

  // searchList / initialSearchData 기준 초기값 계산 (검색 버튼 후에는 호출하지 않음)
  const getInitData = useCallback(() => {
    const result = {}
    searchList.forEach(item => {
      if (!item?.id) return
      let v = item.defaultValue
      if (v === undefined) {
        switch (item.type) {
          case 'textField':
            v = ''
            break
          case 'select':
            v = ''
            break
          case 'datePreset':
            v = { startDate: null, endDate: null }
            break
          default:
            v = ''
        }
      }
      if (initialSearchData && Object.prototype.hasOwnProperty.call(initialSearchData, item.id)) {
        v = initialSearchData[item.id]
      }

      result[item.id] = v
    })
    return result
  }, [searchList, initialSearchData])

  // 마운트 시·searchList 변경 시에만 초기화 (검색 클릭 후 부모 리렌더 시에는 필드 유지)
  useEffect(() => {
    setSearchData(getInitData())
    // getInitData는 의존하지 않음 — initialSearchData 참조 변경 시 재실행 방지
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchList])

  const handleReset = () => {
    const resetData = getInitData()
    setSearchData(resetData)
    onReset?.(resetData)
  }

  const handleSearch = () => {
    onSearch?.(searchData)
  }

  // breakpoints: Grid2 size — 숫자 또는 { xs, sm, md, lg, xl } 객체
  const getGridProps = item => {
    const size = item?.breakpoints ?? 12
    return { size: typeof size === 'object' && size !== null ? size : { xs: size } }
  }

  const handleChangeText = event => {
    const { name, value } = event.target
    setSearchData(prev => ({ ...prev, [name]: value }))
  }

  const handleSelectChange = data => {
    setSearchData(prev => ({ ...prev, ...data }))
  }

  const handleDateRangeChange = (item, dates) => {
    const [start, end] = dates
    setSearchData(prev => ({
      ...prev,
      [item.id]: { ...prev[item.id], startDate: start, endDate: end }
    }))
  }

  const handlePresetChange = (_item, _preset) => {
    // 버튼 활성화는 DatePresetSelector에서 startDate/endDate로 도출. 날짜 변경은 handleDateRangeChange에서 처리됨
  }

  const renderTextField = item => {
    const isDisabled = typeof item.disabled === 'function' ? item.disabled(searchData) : item.disabled === true

    return (
      <Grid
        key={item.id}
        {...getGridProps(item)}
        sx={
          item.showSearchIcon
            ? {
                '& .MuiInputBase-inputAdornedStart': {
                  paddingInlineStart: '8px !important'
                }
              }
            : undefined
        }
      >
        <CustomTextField
          value={searchData[item.id] ?? ''}
          name={item.id}
          label={item.label}
          placeholder={item.placeholder}
          fullWidth
          onChange={handleChangeText}
          onKeyDown={event => event.key === 'Enter' && handleSearch()}
          disabled={isDisabled}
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
      </Grid>
    )
  }

  const renderSelect = item => {
    const isDisabled = typeof item.disabled === 'function' ? item.disabled(searchData) : item.disabled === true
    const options = item.dataSource === 'brandInfos' ? brandOptions : (item.data || [])
    const listData = {
      id: item.id,
      label: item.label,
      placeholder: item.placeholder,
      data: options
    }

    return (
      <Grid key={item.id} {...getGridProps(item)}>
        <SelectTwc
          listData={listData}
          value={searchData[item.id] ?? ''}
          useAll={item.useAll === true}
          isDisabled={isDisabled}
          callbackData={handleSelectChange}
        />
      </Grid>
    )
  }

  const renderDatePreset = item => (
    <Grid key={item.id} {...getGridProps(item)}>
      <DatePresetSelector
        startDate={searchData[item.id]?.startDate}
        endDate={searchData[item.id]?.endDate}
        onDateRangeChange={dates => handleDateRangeChange(item, dates)}
        onPresetChange={preset => handlePresetChange(item, preset)}
        label={item.label || '검색 기간'}
        presets={item.presets}
        useAll={item.useAll === true}
      />
    </Grid>
  )

  const renderFilter = item => {
    if (item.type === 'textField') return renderTextField(item)
    if (item.type === 'select') return renderSelect(item)
    if (item.type === 'datePreset') return renderDatePreset(item)
    return null
  }

  const visibleTypes = ['textField', 'select', 'datePreset']

  return (
    <BaseCard fullWidth={fullWidth}>
      <BaseCardContent>
        <Grid container spacing={4} sx={{ alignItems: 'flex-end' }}>
          {searchList.filter(item => visibleTypes.includes(item.type)).map(item => renderFilter(item))}
        </Grid>
      </BaseCardContent>

      <BaseCardContent>
        <Grid container>
          <Grid size={12}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
              {onReset && (
                <Button
                  variant='tonal'
                  color='secondary'
                  onClick={handleReset}
                  sx={{ textTransform: 'none' }}
                >
                  검색 초기화
                </Button>
              )}
              <Button
                variant='contained'
                color='primary'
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

export default SearchFilterBoxNew
