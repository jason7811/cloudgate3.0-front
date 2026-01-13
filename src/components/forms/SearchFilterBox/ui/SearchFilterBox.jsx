'use client'

// ** MUI Imports
import Grid from '@mui/material/Grid2'
import Card from '@mui/material/Card'
import Button from '@mui/material/Button'

// ** Custom Component Imports
import CustomTextField from '@/@core/components/mui/TextField'

import { SelectTwc } from '@/components/forms/SelectTwc'
import { CheckboxTwc } from '@/components/forms/Checkbox'

// ** Hooks
import { useSearchFilterBox } from '../hooks/useSearchFilterBox'

/**
 * SearchFilterBox - 검색 필터 박스 UI 컴포넌트
 *
 * @param {Array} searchList - 검색 필터 데이터 배열
 * @param {function} onSearch - 검색 실행 시 호출되는 콜백 함수
 * @param {object} initialSearchData - 초기 검색 데이터
 * @param {function} callbackEvent - 필터 값 변경 시 호출되는 콜백 함수
 */
const SearchFilterBox = props => {
  const { searchList, onSearch, initialSearchData, callbackEvent } = props

  // ** Hooks
  const {
    searchData,
    isInit,
    expandStates,
    isSearchButtonDisabled,
    handleChangeText,
    callbackData,
    handleSearch,
    getGridProps
  } = useSearchFilterBox(searchList, onSearch, initialSearchData, callbackEvent)

  return (
    <Card sx={{ p: 6 }}>
      {/* 필터 전체 레이아웃 */}
      <Grid container rowSpacing={6} columnSpacing={12} justifyContent='space-between' alignItems='flex-end'>
        {searchList.map(item => {
          // 필수값 미입력 시 비활성화 여부
          const isThisDisabled = isSearchButtonDisabled() && !item.required
          const gridProps = getGridProps(item)

          return (
            <Grid key={item.id} {...gridProps}>
              {/* 텍스트 필드 렌더링 */}
              {item.type === 'textField' && (
                <CustomTextField
                  value={searchData[item.id] || ''}
                  name={item.id}
                  label={item.label}
                  placeholder={item.data}
                  fullWidth
                  onChange={handleChangeText}
                  onKeyDown={event => event.key === 'Enter' && handleSearch()}
                  disabled={item.disabled ? item.disabled : isThisDisabled}
                />
              )}

              {/* 셀렉트 박스 렌더링 */}
              {item.type === 'select' && (
                <SelectTwc
                  listData={item}
                  value={searchData[item.id] || ''}
                  useAll={item.useAll}
                  isDisabled={isThisDisabled}
                  callbackData={callbackData}
                  isInit={isInit}
                  required={item.required}
                />
              )}

              {/* 체크박스 그룹 렌더링 */}
              {item.type === 'checkbox' && (
                <CheckboxTwc
                  listData={item}
                  value={searchData[item.id] || ''}
                  isRow={true}
                  callbackData={callbackData}
                  disabledList={expandStates[item.id]?.disabled || []} // expandSetting에 따른 비활성화 id 배열
                  disabled={isThisDisabled}
                />
              )}
            </Grid>
          )
        })}

        {/* 검색 버튼 */}
        <Grid size='auto' sx={{ ml: 'auto' }}>
          <Button variant='contained' color='primary' disabled={isSearchButtonDisabled()} onClick={handleSearch}>
            검색
          </Button>
        </Grid>
      </Grid>
    </Card>
  )
}

export default SearchFilterBox
