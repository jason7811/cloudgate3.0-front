'use client'

import { useState, useMemo, useEffect, useCallback, useRef } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CustomTextField from '@/@core/components/mui/TextField'
import CustomAutocomplete from '@/@core/components/mui/Autocomplete'
import FormLabel from '@mui/material/FormLabel'
import { useTheme } from '@mui/material/styles'
import workplaceApi from '@/api/workplaceApi'

const EMPTY_MESSAGE = '등록된 유형이 없습니다.'

/**
 * value 또는 기본값을 파싱해 캐스케이드 내부 상태 객체로 반환
 */
const parseCascadeValue = str => {
  if (str == null || String(str).trim() === '') {
    return { level1: '', level2: '', level3: '' }
  }
  const parts = String(str)
    .split('/')
    .map(s => s.trim())
    .filter(Boolean)
  return {
    level1: parts[0] ?? '',
    level2: parts[1] ?? '',
    level3: parts[2] ?? ''
  }
}

/**
 * 상담유형 - 캐스케이드 선택 또는 전체 검색 모드
 * 오른쪽 버튼 클릭 시 3단 선택 ↔ 전체 검색 UI 전환.
 *
 * @param {string} value - 선택 값 (검색형에서만 사용, 캐스케이드는 내부 관리)
 * @param {function} onChange - (value: string) => void. 캐스케이드: 마지막 선택 taskTypeId, 검색: 선택 taskTypeId
 * @param {string} [defaultValueCascade] - 캐스케이드 모드 초기값. 예: 'taskTypeId1/taskTypeId2/taskTypeId3' (내부적으로만 사용)
 * @param {string} [defaultValueSearch] - 검색 모드 기본값. 예: 'taskTypeId'
 * @param {string|string[]|number|number[]} [brandIds] - API 필수. 부모에서 전달. 없으면 API 미호출(옵션만 표시)
 * @param {string} [label='상담 유형']
 * @param {Array} [options] - (캐스케이드 fallback용) 검색형은 API 응답만 사용
 * @param {Array} [cascadeOptions] - 캐스케이드용 { level1: [{ id, name }], level2: [{ id, name, parentId }], level3: [...] }. 없으면 빈 배열
 *
 * [활성화] disabled false + brandIds 있을 때만 검색형/캐스케이드 활성화.
 * [캐스케이드] getTaskTypes API로 3단 선택(대/중/소). UI표시=displayName, onChange전달값=마지막 선택된 taskTypeId (level3 > level2 > level1 우선순위)
 * [검색형] searchTaskTypes 1회 호출 후 응답으로 UI. 검색은 클라이언트 필터. UI표시=counselTypeLine, onChange전달값=taskTypeId.
 * @param {'cascade'|'search'} [defaultMode='cascade'] - 초기 표시 모드. 'cascade': 3단 선택, 'search': 전체 검색
 * @param {boolean} [disabled=false]
 */

const ConsultationType = ({
  value = '',
  onChange,
  defaultValueCascade = '',
  defaultValueSearch = '',
  brandIds,
  label = '상담 유형',
  options: optionsProp = [],
  cascadeOptions,
  defaultMode = 'cascade',
  disabled = false
}) => {
  const theme = useTheme()
  const [mode, setMode] = useState(defaultMode) // 'cascade' | 'search'
  const [searchInputValue, setSearchInputValue] = useState('')

  // 검색 데이터 로드 추적 (brandId별로 캐싱)
  const searchDataBrandId = useRef(null)

  // 캐스케이드 데이터 로드 추적 (brandId별로 캐싱)
  const cascadeDataCache = useRef({
    level1Key: null,
    level2Key: null,
    level3Key: null
  })

  // API 호출 조건: disabled가 false이고 brandIds가 있을 때만
  const effectiveBrandId = useMemo(() => (Array.isArray(brandIds) ? brandIds[0] : brandIds), [brandIds])
  const shouldFetch = Boolean(!disabled && effectiveBrandId != null && effectiveBrandId !== '')

  // API 연동 캐스케이드 옵션 (shouldFetch일 때만 채워짐)
  const [apiCascadeLevel1, setApiCascadeLevel1] = useState([])
  const [apiCascadeLevel2, setApiCascadeLevel2] = useState([])
  const [apiCascadeLevel3, setApiCascadeLevel3] = useState([])
  const [cascadeLoading, setCascadeLoading] = useState(false)

  // 검색형: searchTaskTypes 1회 호출 후 응답 저장. 검색은 이 데이터를 클라이언트에서 필터.
  const [searchOptionsFromApi, setSearchOptionsFromApi] = useState([])
  const [searchLoading, setSearchLoading] = useState(false)

  // 표시용 값: value가 있으면 사용, 없으면 모드별 기본값
  const effectiveValue =
    value != null && String(value).trim() !== ''
      ? value
      : ((mode === 'cascade' ? defaultValueCascade : defaultValueSearch) ?? '')

  // 캐스케이드 3단 선택 상태 (내부에서만 관리, 초기값만 defaultValueCascade에서 가져옴)
  const [cascadeValue, setCascadeValue] = useState(() => parseCascadeValue(defaultValueCascade))

  // 캐스케이드 Level 1 API: brandId별로 캐싱
  useEffect(() => {
    if (!shouldFetch || mode !== 'cascade') {
      if (!shouldFetch) {
        setApiCascadeLevel1([])
        setApiCascadeLevel2([])
        setApiCascadeLevel3([])
        cascadeDataCache.current = { level1Key: null, level2Key: null, level3Key: null }
      }
      return
    }

    const cacheKey = `${effectiveBrandId}`
    // 같은 brandId로 이미 로드했으면 스킵 (캐싱)
    if (cascadeDataCache.current.level1Key === cacheKey) return

    setCascadeLoading(true)
    workplaceApi
      .ticketDashboard()
      .getTaskTypes({ brandId: effectiveBrandId })
      .then(res => {
        const list = Array.isArray(res?.data) ? res.data : []
        setApiCascadeLevel1(
          list.map(item => ({
            id: item.taskTypeId,
            name: item.displayName ?? String(item.taskTypeId)
          }))
        )
        cascadeDataCache.current.level1Key = cacheKey
      })
      .catch(() => setApiCascadeLevel1([]))
      .finally(() => setCascadeLoading(false))
  }, [shouldFetch, mode, effectiveBrandId])

  // 캐스케이드 Level 2 API: brandId + level1별로 캐싱
  useEffect(() => {
    if (!shouldFetch || mode !== 'cascade' || !cascadeValue.level1) {
      setApiCascadeLevel2([])
      if (!cascadeValue.level1) cascadeDataCache.current.level2Key = null
      return
    }

    const cacheKey = `${effectiveBrandId}-${cascadeValue.level1}`
    // 같은 조합으로 이미 로드했으면 스킵 (캐싱)
    if (cascadeDataCache.current.level2Key === cacheKey) return

    setCascadeLoading(true)
    workplaceApi
      .ticketDashboard()
      .getTaskTypes({
        brandId: effectiveBrandId,
        sendData: { parentTaskTypeId: cascadeValue.level1 }
      })
      .then(res => {
        const list = Array.isArray(res?.data) ? res.data : []
        setApiCascadeLevel2(
          list.map(item => ({
            id: item.taskTypeId,
            name: item.displayName ?? String(item.taskTypeId),
            parentId: cascadeValue.level1
          }))
        )
        cascadeDataCache.current.level2Key = cacheKey
      })
      .catch(() => setApiCascadeLevel2([]))
      .finally(() => setCascadeLoading(false))
  }, [shouldFetch, mode, effectiveBrandId, cascadeValue.level1])

  // 캐스케이드 Level 3 API: brandId + level2별로 캐싱
  useEffect(() => {
    if (!shouldFetch || mode !== 'cascade' || !cascadeValue.level2) {
      setApiCascadeLevel3([])
      if (!cascadeValue.level2) cascadeDataCache.current.level3Key = null
      return
    }

    const cacheKey = `${effectiveBrandId}-${cascadeValue.level2}`
    // 같은 조합으로 이미 로드했으면 스킵 (캐싱)
    if (cascadeDataCache.current.level3Key === cacheKey) return

    setCascadeLoading(true)
    workplaceApi
      .ticketDashboard()
      .getTaskTypes({
        brandId: effectiveBrandId,
        sendData: { parentTaskTypeId: cascadeValue.level2 }
      })
      .then(res => {
        const list = Array.isArray(res?.data) ? res.data : []
        setApiCascadeLevel3(
          list.map(item => ({
            id: item.taskTypeId,
            name: item.displayName ?? String(item.taskTypeId),
            parentId: cascadeValue.level2
          }))
        )
        cascadeDataCache.current.level3Key = cacheKey
      })
      .catch(() => setApiCascadeLevel3([]))
      .finally(() => setCascadeLoading(false))
  }, [shouldFetch, mode, effectiveBrandId, cascadeValue.level2])

  // 검색형: searchTaskTypes 1회만 호출, 응답을 taskTypeId + counselTypeLine으로 저장. 검색은 API 호출 없이 응답 데이터에서 필터.
  const fetchSearchTaskTypes = useCallback(async () => {
    if (!shouldFetch) return
    setSearchLoading(true)
    try {
      const res = await workplaceApi.ticketDashboard().searchTaskTypes({
        sendData: { talkBrandId: effectiveBrandId }
      })
      const list = Array.isArray(res?.data) ? res.data : []
      setSearchOptionsFromApi(
        list.map(item => ({
          id: item.taskTypeId,
          path: item.counselTypeLine ?? String(item.taskTypeId),
          label: item.counselTypeLine ?? String(item.taskTypeId)
        }))
      )
    } catch {
      setSearchOptionsFromApi([])
    } finally {
      setSearchLoading(false)
    }
  }, [shouldFetch, effectiveBrandId])

  // searchTaskTypes 호출: search 모드일 때 + brandIds별로 1회만 호출 (모드 전환 시 재호출 안 함)
  useEffect(() => {
    if (!shouldFetch) {
      setSearchOptionsFromApi([])
      searchDataBrandId.current = null
      return
    }

    // 검색 모드가 아니면 호출 안 함
    if (mode !== 'search') return

    // 같은 brandId로 이미 로드했으면 스킵 (캐싱)
    if (searchDataBrandId.current === effectiveBrandId) return

    fetchSearchTaskTypes()
    searchDataBrandId.current = effectiveBrandId
  }, [shouldFetch, mode, effectiveBrandId, fetchSearchTaskTypes])

  const cascade = shouldFetch
    ? { level1: apiCascadeLevel1, level2: apiCascadeLevel2, level3: apiCascadeLevel3 }
    : (cascadeOptions ?? { level1: [], level2: [], level3: [] })
  const level1Options = cascade.level1 || []
  const level2Options = useMemo(
    () => (cascade.level2 || []).filter(o => !cascadeValue.level1 || o.parentId === cascadeValue.level1),
    [cascade.level2, cascadeValue.level1]
  )
  const level3Options = useMemo(
    () => (cascade.level3 || []).filter(o => !cascadeValue.level2 || o.parentId === cascadeValue.level2),
    [cascade.level3, cascadeValue.level2]
  )

  // 검색형: API(searchTaskTypes) 호출 후 응답만 리스트로 표시. 표시 텍스트=counselTypeLine, 전달값=taskTypeId.
  // 검색 모드가 아니면 빈 배열(드롭다운 비움).
  const searchOptions = useMemo(() => {
    if (mode !== 'search') return []
    if (!shouldFetch) return []
    return searchOptionsFromApi
  }, [mode, shouldFetch, searchOptionsFromApi])

  const handleCascadeChange = (level, val) => {
    const next = {
      level1: cascadeValue.level1,
      level2: cascadeValue.level2,
      level3: cascadeValue.level3
    }
    if (level === 'level1') {
      next.level1 = val
      next.level2 = ''
      next.level3 = ''
    } else if (level === 'level2') {
      next.level2 = val
      next.level3 = ''
    } else {
      next.level3 = val
    }
    setCascadeValue(next)
    // 캐스케이드: 마지막 선택된 값만 전달 (level3 > level2 > level1 우선순위)
    const lastValue = next.level3 || next.level2 || next.level1 || ''
    onChange?.(lastValue)
  }

  const handleSearchChange = (_, opt) => {
    const v = opt ? (typeof opt === 'object' && opt.id != null ? opt.id : opt) : ''
    onChange?.(v)
  }

  const toggleMode = () => {
    setMode(prev => (prev === 'cascade' ? 'search' : 'cascade'))
    // 모드 전환 시 선택값 초기화
    onChange?.('')
    setSearchInputValue('')
    setCascadeValue({ level1: '', level2: '', level3: '' })
  }

  const getSearchOptionLabel = opt => {
    if (opt == null) return ''
    if (typeof opt === 'string') return opt
    return opt.path ?? opt.label ?? opt.name ?? ''
  }

  // 검색어 하이라이트 헬퍼: 검색어와 일치하는 부분을 프라이머리 컬러로 강조
  const highlightSearchText = (text, searchTerm) => {
    if (!searchTerm || !text) return text

    const parts = []
    let lastIndex = 0
    const lowerText = text.toLowerCase()
    const lowerSearch = searchTerm.toLowerCase()

    let index = lowerText.indexOf(lowerSearch)
    while (index !== -1) {
      // 매칭 이전 텍스트
      if (index > lastIndex) {
        parts.push(<span key={`text-${lastIndex}`}>{text.substring(lastIndex, index)}</span>)
      }
      // 매칭된 텍스트 (프라이머리 컬러)
      parts.push(
        <span key={`highlight-${index}`} style={{ color: theme.palette.primary.main, fontWeight: 600 }}>
          {text.substring(index, index + searchTerm.length)}
        </span>
      )
      lastIndex = index + searchTerm.length
      index = lowerText.indexOf(lowerSearch, lastIndex)
    }

    // 남은 텍스트
    if (lastIndex < text.length) {
      parts.push(<span key={`text-${lastIndex}`}>{text.substring(lastIndex)}</span>)
    }

    return <>{parts}</>
  }

  const searchValue = useMemo(() => {
    if (!effectiveValue) return null
    return searchOptions.find(o => String(o.id) === String(effectiveValue)) ?? effectiveValue
  }, [effectiveValue, searchOptions])

  // 캐스케이드 각 단계 선택 옵션 객체 (Autocomplete value용)
  const level1Value = useMemo(
    () => level1Options.find(o => String(o.id) === String(cascadeValue.level1)) ?? null,
    [level1Options, cascadeValue.level1]
  )
  const level2Value = useMemo(
    () => level2Options.find(o => String(o.id) === String(cascadeValue.level2)) ?? null,
    [level2Options, cascadeValue.level2]
  )
  const level3Value = useMemo(
    () => level3Options.find(o => String(o.id) === String(cascadeValue.level3)) ?? null,
    [level3Options, cascadeValue.level3]
  )

  const getCascadeOptionLabel = opt => opt?.name ?? opt?.label ?? ''

  const renderCascadeOption = (props, option) => {
    const { key, ...rest } = props
    return (
      <li
        key={key}
        {...rest}
        style={{
          ...(rest.style || {}),
          backgroundColor: rest['aria-selected'] ? 'rgba(234, 57, 67, 0.08)' : undefined
        }}
      >
        {getCascadeOptionLabel(option)}
      </li>
    )
  }

  const cascadeInputSx = {
    '& .MuiOutlinedInput-root': { '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: 1 } }
  }

  return (
    <Box>
      <FormLabel sx={{ display: 'block', mb: 1, fontSize: 'body2.fontSize', color: 'text.primary' }}>{label}</FormLabel>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
        {mode === 'cascade' ? (
          <>
            <CustomAutocomplete
              sx={{ flex: 1, minWidth: 100 }}
              size='small'
              options={level1Options}
              value={level1Value}
              onChange={(_, opt) => handleCascadeChange('level1', opt?.id ?? '')}
              getOptionLabel={getCascadeOptionLabel}
              isOptionEqualToValue={(opt, val) =>
                opt?.id != null && val?.id != null ? opt.id === val.id : opt === val
              }
              loading={shouldFetch && cascadeLoading}
              disabled={disabled || (shouldFetch && cascadeLoading)}
              noOptionsText={
                shouldFetch && !cascadeLoading && level1Options.length === 0 ? EMPTY_MESSAGE : '검색 결과가 없습니다.'
              }
              renderOption={renderCascadeOption}
              renderInput={params => (
                <CustomTextField {...params} placeholder='대분류' size='small' sx={cascadeInputSx} />
              )}
            />
            <CustomAutocomplete
              sx={{ flex: 1, minWidth: 100 }}
              size='small'
              options={level2Options}
              value={level2Value}
              onChange={(_, opt) => handleCascadeChange('level2', opt?.id ?? '')}
              getOptionLabel={getCascadeOptionLabel}
              isOptionEqualToValue={(opt, val) =>
                opt?.id != null && val?.id != null ? opt.id === val.id : opt === val
              }
              loading={shouldFetch && cascadeLoading}
              disabled={disabled || (shouldFetch && cascadeLoading) || !cascadeValue.level1}
              noOptionsText={
                shouldFetch && !cascadeLoading && cascadeValue.level1 && level2Options.length === 0
                  ? EMPTY_MESSAGE
                  : '검색 결과가 없습니다.'
              }
              renderOption={renderCascadeOption}
              renderInput={params => (
                <CustomTextField {...params} placeholder='중분류' size='small' sx={cascadeInputSx} />
              )}
            />
            <CustomAutocomplete
              sx={{ flex: 1, minWidth: 100 }}
              size='small'
              options={level3Options}
              value={level3Value}
              onChange={(_, opt) => handleCascadeChange('level3', opt?.id ?? '')}
              getOptionLabel={getCascadeOptionLabel}
              isOptionEqualToValue={(opt, val) =>
                opt?.id != null && val?.id != null ? opt.id === val.id : opt === val
              }
              loading={shouldFetch && cascadeLoading}
              disabled={disabled || (shouldFetch && cascadeLoading) || !cascadeValue.level2}
              noOptionsText={
                shouldFetch && !cascadeLoading && cascadeValue.level2 && level3Options.length === 0
                  ? EMPTY_MESSAGE
                  : '검색 결과가 없습니다.'
              }
              renderOption={renderCascadeOption}
              renderInput={params => (
                <CustomTextField {...params} placeholder='소분류' size='small' sx={cascadeInputSx} />
              )}
            />
          </>
        ) : (
          <Box sx={{ flex: 1, minWidth: 200 }}>
            <CustomAutocomplete
              sx={{ width: '100%' }}
              size='small'
              options={searchOptions}
              value={searchValue}
              onChange={handleSearchChange}
              inputValue={searchInputValue}
              onInputChange={(_, v) => setSearchInputValue(v)}
              getOptionLabel={getSearchOptionLabel}
              isOptionEqualToValue={(opt, val) =>
                opt?.id != null && val?.id != null ? opt.id === val.id : opt === val
              }
              loading={searchLoading}
              disabled={disabled}
              noOptionsText={
                shouldFetch && !searchLoading && searchOptions.length === 0 ? EMPTY_MESSAGE : '검색 결과가 없습니다.'
              }
              renderOption={(props, option) => {
                const { key, ...rest } = props
                const optionLabel = getSearchOptionLabel(option)
                return (
                  <li
                    key={key}
                    {...rest}
                    style={{
                      ...(rest.style || {}),
                      backgroundColor: rest['aria-selected'] ? 'rgba(234, 57, 67, 0.08)' : undefined
                    }}
                  >
                    {highlightSearchText(optionLabel, searchInputValue)}
                  </li>
                )
              }}
              renderInput={params => (
                <CustomTextField
                  {...params}
                  placeholder='상담유형 전체 검색하세요.'
                  size='small'
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: 1 }
                    }
                  }}
                />
              )}
            />
          </Box>
        )}
        <Button
          color='secondary'
          variant='outlined'
          size='small'
          onClick={toggleMode}
          sx={{ minWidth: '40px', width: '38px', height: '38px', p: 0, borderRadius: '6px' }}
          disabled={disabled}
        >
          <i
            className='tabler-arrows-left-right'
            style={{ fontSize: '16px', color: 'var(--mui-palette-secondary-main)' }}
          />
        </Button>
      </Box>
    </Box>
  )
}

export default ConsultationType
