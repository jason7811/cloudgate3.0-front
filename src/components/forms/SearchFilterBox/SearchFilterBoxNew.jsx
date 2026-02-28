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
import Collapse from '@mui/material/Collapse'
import Grid from '@mui/material/Grid2'
import InputAdornment from '@mui/material/InputAdornment'
import Typography from '@mui/material/Typography'
import CustomTextField from '@/@core/components/mui/TextField'
import { SelectTwc } from '@/components/forms/SelectTwc'
import { CheckboxTwc } from '@/components/forms/Checkbox'
import { TagSearch } from '@/components/forms/TagSearch'
import { ConsultationType } from '@/components/forms/ConsultationType'
import { DatePresetSelector } from '@/components/forms/PresetSelector'
import { AgentSearch } from '@/components/forms/AgentSearch'

/**
 * SearchFilterBoxNew - 공통 검색 필터 박스 (새 설계용 뼈대)
 *
 * @param {Array} searchList - 검색 필터 정의 [{ id, type, label, ... }]
 *   - select 타입 사용법:
 *     { id: '필드키', type: 'select', label: '라벨', data: [{ id, name }, ...] }  // 옵션 직접 지정
 *     또는 dataSource: 'brandInfos' 로 Redux(workplaceSlice.authority.brandInfos) 옵션 사용
 *     useAll: true 시 "전체" 옵션 추가, placeholder·disabled·breakpoints 지원
 *   - expandable: true 인 항목은 "더보기" 클릭 시 펼쳐지는 영역에 표시
 *   - checkbox 타입: data: [{ id, name }, ...], useAll: true 시 "전체선택" 옵션 추가 (셀렉트 useAll과 동일)
 *     defaultValue: 콤마 구분 문자열 (data 항목의 id). 미지정 시 ''. 예: 'TALK,MEMO' 또는 전체 기본 선택 시 'TALK,CHAT_BOT,MEMO,MESSAGE'
 *   - tagSearch 타입: 실시간 태그 검색. label, placeholder, debounceMs. API 호출 시 brandIds는 searchData에서 자동 전달(페이지 searchList에 지점명 등 id: 'brandIds' 항목 필요). TagSearch 단독 사용 시 해당 props 직접 전달
 *   - consultationType 타입: 상담유형(캐스케이드/전체검색 토글). label, options, cascadeOptions, defaultMode('cascade'|'search'). ConsultationType 단독 사용 시 해당 props 직접 전달
 * @param {function} onSearch - 검색 버튼 클릭 시에만 (searchData) => void
 * @param {object} [initialSearchData] - 초기값 { [id]: value }
 * @param {function} [onReset] - 초기화 클릭 시 (resetData) => void
 * @param {function} [onRealtimeChange] - 실시간 필터 변경 시 (id, value) => void. tagSearch 등에서 사용
 * @param {boolean} [fullWidth=false] - true: 가로 full
 * @param {React.ReactNode|'brandSelect'} [leftContent] - 카드 왼쪽에 표시할 컨텐츠. 'brandSelect'면 지점(브랜드) 셀렉트 표시
 */
const SearchFilterBoxNew = ({
  searchList = [],
  onSearch,
  initialSearchData,
  onReset,
  onRealtimeChange,
  fullWidth = false,
  leftContent,
  tabContent
}) => {
  const [searchData, setSearchData] = useState({})
  const [isExpanded, setIsExpanded] = useState(false)
  const [contentOpacity, setContentOpacity] = useState(0)

  // expandable 항목이 하나라도 있으면 더보기 버튼 표시
  const hasAdvancedFilters = useMemo(() => searchList.some(item => item.expandable === true), [searchList])

  // Redux 기반 셀렉트 옵션 (dataSource: 'brandInfos' 시 사용)
  const brandInfos = useSelector(state => state.workplaceSlice?.authority?.brandInfos)
  const brandOptions = useMemo(() => (brandInfos || []).map(b => ({ id: b.id, name: b.name })), [brandInfos])

  // searchList / initialSearchData 기준 초기값 계산 (검색 버튼 후에는 호출하지 않음)
  const getInitData = useCallback(() => {
    const result = {}
    searchList.forEach(item => {
      if (!item?.id) return
      let v = item.defaultValue
      if (v === undefined) {
        v = item.type === 'datePreset' ? { startDate: null, endDate: null } : ''
      }
      if (initialSearchData && Object.prototype.hasOwnProperty.call(initialSearchData, item.id)) {
        v = initialSearchData[item.id]
      }

      result[item.id] = v

      // agentSearch: statusId 초기값 (useStatusSelect일 때만)
      if (item.type === 'agentSearch' && item.statusId && item.useStatusSelect !== false) {
        result[item.statusId] = initialSearchData?.[item.statusId] ?? item.statusDefaultValue ?? ''
      }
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

  // Date → YYYY-MM-DD 문자열 (검색 전송용)
  const formatDateToYYYYMMDD = useCallback(value => {
    if (value == null) return null
    const d = value instanceof Date ? value : new Date(value)
    if (Number.isNaN(d.getTime())) return null
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }, [])

  const handleSearch = () => {
    const payload = { ...searchData }
    searchList.forEach(item => {
      if (item.type === 'datePreset' && payload[item.id] && typeof payload[item.id] === 'object') {
        const range = payload[item.id]
        payload.startDate = formatDateToYYYYMMDD(range.startDate) ?? range.startDate
        payload.endDate = formatDateToYYYYMMDD(range.endDate) ?? range.endDate
        delete payload[item.id]
      }
    })
    onSearch?.(payload)
  }

  // breakpoints: Grid2 size — 숫자 또는 { xs, sm, md, lg, xl } 객체
  const getGridProps = item => {
    const size = item?.breakpoints ?? 12
    return { size: typeof size === 'object' && size !== null ? size : { xs: size } }
  }

  // searchData.brandIds → API에 넘길 유효한 brandIds (tagSearch, consultationType, agentSearch 공통)
  const effectiveBrandIds = useMemo(() => {
    const v = searchData.brandIds
    return v != null && v !== '' && v !== 'all' ? v : undefined
  }, [searchData.brandIds])

  // 상담사 검색용 단일 brandId (첫 번째 브랜드)
  const agentSearchBrandId = useMemo(() => {
    if (!effectiveBrandIds) return undefined
    return Array.isArray(effectiveBrandIds) ? effectiveBrandIds[0] : effectiveBrandIds
  }, [effectiveBrandIds])

  // item.disabled: boolean | (searchData) => boolean
  const getItemDisabled = useCallback(
    item => (typeof item?.disabled === 'function' ? item.disabled(searchData) : item?.disabled === true),
    [searchData]
  )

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
    const isDisabled = getItemDisabled(item)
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

  // 셀렉트박스: searchList 항목에 type: 'select', id, label, data(또는 dataSource: 'brandInfos'), useAll 등 지정
  const renderSelect = item => {
    const isDisabled = getItemDisabled(item)
    const options = item.dataSource === 'brandInfos' ? brandOptions : item.data || []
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

  // consultationType: 상담유형(캐스케이드 + 전체검색 모드 토글)
  const renderConsultationType = item => (
    <Grid key={item.id} {...getGridProps(item)}>
      <ConsultationType
        value={searchData[item.id] ?? ''}
        onChange={v => handleSelectChange({ [item.id]: v })}
        brandIds={effectiveBrandIds}
        label={item.label ?? '상담 유형'}
        options={item.options}
        cascadeOptions={item.cascadeOptions}
        defaultMode={item.defaultMode ?? 'cascade'}
        disabled={getItemDisabled(item) || !effectiveBrandIds}
      />
    </Grid>
  )

  // tagSearch: API 필수 brandIds는 searchData에서 참조 (페이지 searchList에 지점명 id: 'brandIds' 필요)
  const renderTagSearch = item => (
    <Grid key={item.id} {...getGridProps(item)}>
      <TagSearch
        value={searchData[item.id] ?? ''}
        onChange={idsString => handleSelectChange({ [item.id]: idsString })}
        brandIds={effectiveBrandIds}
        label={item.label ?? '태그 검색'}
        placeholder={item.placeholder ?? '태그를 입력하세요'}
        debounceMs={item.debounceMs ?? 500}
        disabled={getItemDisabled(item) || !effectiveBrandIds}
      />
    </Grid>
  )

  // agentSearch: useStatusSelect로 셀렉트(전체/활성/비활성) 표시 여부 결정. statusId로 구분 값, id로 선택 상담사 id 저장
  const renderAgentSearch = item => {
    const statusId = item.statusId ?? `${item.id}Status`
    const useStatusSelect = item.useStatusSelect !== false
    return (
      <Grid key={item.id} {...getGridProps(item)}>
        <AgentSearch
          brandId={agentSearchBrandId}
          statusValue={searchData[statusId] ?? ''}
          agentIdValue={searchData[item.id] ?? ''}
          statusId={statusId}
          id={item.id}
          onChange={handleSelectChange}
          label={item.label ?? '상담사'}
          placeholder={item.placeholder ?? '상담사를 검색하세요'}
          disabled={getItemDisabled(item)}
          useStatusSelect={useStatusSelect}
        />
      </Grid>
    )
  }

  // 체크박스: type: 'checkbox', id, label, data: [{ id, name }, ...], useAll(전체선택). defaultValue: 콤마 구분 id 문자열(예: 'TALK,MEMO')
  const renderCheckbox = item => {
    const isDisabled = getItemDisabled(item)
    return (
      <Grid key={item.id} {...getGridProps(item)}>
        <CheckboxTwc
          listData={item}
          value={searchData[item.id] ?? ''}
          isRow={item.isRow !== false}
          useAll={item.useAll === true}
          callbackData={handleSelectChange}
          disabled={isDisabled}
        />
      </Grid>
    )
  }

  const renderFilter = item => {
    if (item.type === 'textField') return renderTextField(item)
    if (item.type === 'select') return renderSelect(item)
    if (item.type === 'datePreset') return renderDatePreset(item)
    if (item.type === 'checkbox') return renderCheckbox(item)
    if (item.type === 'tagSearch') return renderTagSearch(item)
    if (item.type === 'consultationType') return renderConsultationType(item)
    if (item.type === 'agentSearch') return renderAgentSearch(item)
    return null
  }

  const visibleTypes = ['textField', 'select', 'datePreset', 'checkbox', 'tagSearch', 'consultationType', 'agentSearch']
  const isVisible = item => visibleTypes.includes(item.type)

  return (
    <BaseCard fullWidth={fullWidth}>
      {tabContent}
      <Grid
        container
        sx={{
          flexDirection: { xs: 'column', lg: 'row' },
          alignItems: { lg: 'stretch' }
        }}
      >
        {leftContent && (
          <>
            {/* 1번 그리드: 로고 & 지점선택 (lg 이상 시 300px 고정) */}
            <Grid
              size={{ xs: 12, lg: 'auto' }}
              sx={theme => ({
                minWidth: 0,
                [theme.breakpoints.up('lg')]: {
                  width: 300,
                  minWidth: 300,
                  maxWidth: 300,
                  flexShrink: 0
                }
              })}
            >
              <BaseCardContent>
                {leftContent === 'brandSelect' ? (
                  <Box sx={{ display: 'flex', alignItems: 'stretch' }}>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                        <Box
                          component='img'
                          src='/images/symbol/himart_symbol.svg'
                          alt=''
                          sx={{ width: 36, height: 36, flexShrink: 0 }}
                        />
                        <Box>
                          <Typography variant='subtitle1' fontWeight={600}>
                            지점 선택
                          </Typography>
                          <Typography variant='body2' color='text.secondary'>
                            지점 선택 후 조회 가능합니다.
                          </Typography>
                        </Box>
                      </Box>
                      <SelectTwc
                        listData={{
                          id: 'brandIds',
                          label: '지점명',
                          placeholder: '지점 선택',
                          data: brandOptions
                        }}
                        value={searchData.brandIds ?? ''}
                        useAll={true}
                        isDisabled={false}
                        callbackData={handleSelectChange}
                      />
                    </Box>
                  </Box>
                ) : (
                  leftContent
                )}
              </BaseCardContent>
            </Grid>
            {/* 2번 그리드: 구분선 (xs=가로선, lg=세로선) */}
            <Grid size={{ xs: 12, lg: 'auto' }} sx={{ display: { xs: 'block', lg: 'flex' }, alignItems: 'stretch' }}>
              <Box
                sx={theme => ({
                  height: 0,
                  borderTop: '1px solid',
                  borderColor: 'divider',
                  mx: 6,
                  // lg: 세로 구분선
                  [theme.breakpoints.up('lg')]: {
                    height: 'auto',
                    alignSelf: 'stretch',
                    width: 0,
                    minWidth: 0,
                    borderTop: 'none',
                    borderLeft: '1px solid',
                    borderColor: 'divider',
                    mx: 0,
                    my: 3
                  }
                })}
              />
            </Grid>
          </>
        )}
        {/* 3번 그리드: 메인 검색필터 (lg 이상 시 1·2번 제외 나머지 공간 전체 사용) */}
        <Grid
          size={{ xs: 12, lg: 'auto' }}
          sx={theme => ({
            minWidth: 0,
            [theme.breakpoints.up('lg')]: {
              flex: 1,
              minWidth: 0
            }
          })}
        >
          <BaseCardContent sx={{ pb: 2 }}>
            <Grid container spacing={4} sx={{ alignItems: 'flex-end' }}>
              {searchList.filter(item => isVisible(item) && !item.expandable).map(item => renderFilter(item))}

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

          {/* 확장 영역: expandable 필터 (더보기 클릭 시 표시) */}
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
                  {searchList.filter(item => isVisible(item) && item.expandable).map(item => renderFilter(item))}
                </Grid>
              </Collapse>
            </Box>
          </BaseCardContent>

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
                    onClick={handleSearch}
                    sx={{ textTransform: 'none', ml: onReset ? 'auto' : 0 }}
                  >
                    검색
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </BaseCardContent>
        </Grid>
      </Grid>
    </BaseCard>
  )
}

export default SearchFilterBoxNew
