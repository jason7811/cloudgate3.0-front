'use client'

import { useState, useMemo, useEffect, useCallback, useRef } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CustomTextField from '@/@core/components/mui/TextField'
import CustomAutocomplete from '@/@core/components/mui/Autocomplete'
import FormLabel from '@mui/material/FormLabel'
import { useTheme } from '@mui/material/styles'
import searchFilterApi from '@/api/searchFilterApi'

// 상수
const EMPTY_MESSAGE = '등록된 유형이 없습니다.'
const NO_RESULT_MESSAGE = '검색 결과가 없습니다.'
const SELECTED_BG_COLOR = 'rgba(234, 57, 67, 0.08)'
const EMPTY_CASCADE_VALUE = { level1: '', level2: '', level3: '' }

// 유틸리티 함수
const parseCascadeValue = str => {
  if (str == null || String(str).trim() === '') return EMPTY_CASCADE_VALUE
  const parts = String(str).split('/').map(s => s.trim()).filter(Boolean)
  return {
    level1: parts[0] ?? '',
    level2: parts[1] ?? '',
    level3: parts[2] ?? ''
  }
}

const mapTaskTypeData = (item, parentId) => ({
  id: item.taskTypeId,
  name: item.displayName ?? String(item.taskTypeId),
  ...(parentId && { parentId })
})

/**
 * 상담유형 - 캐스케이드/검색 모드 전환
 *
 * @param {string} [value] - 선택 값 (검색형에서만 사용)
 * @param {function} onChange - 선택값 변경 콜백 (마지막 선택 id 또는 검색 선택 id)
 * @param {function} [onCascadeChange] - 캐스케이드 선택 시 대/중/소 id 전달. { taskMajorId, taskMiddleId, taskMinorId } (없는 단계는 null)
 * @param {string} [defaultValueCascade] - 캐스케이드 초기값 (예: 'id1/id2/id3')
 * @param {string} [defaultValueSearch] - 검색 초기값
 * @param {string|string[]|number|number[]} brandIds - API 필수 파라미터
 * @param {string} [label] - 라벨 텍스트
 * @param {object} [cascadeOptions] - 캐스케이드 fallback 옵션
 * @param {'cascade'|'search'} [defaultMode] - 초기 모드
 * @param {boolean} [showModeToggle=true] - 캐스케이드/검색 전환 토글 버튼 표시 여부. false면 캐스케이드만 사용
 * @param {boolean} [disabled] - 비활성화 여부
 *
 * [캐스케이드] getTaskTypes API로 3단 선택. onChange(leafId), onCascadeChange({ taskMajorId, taskMiddleId, taskMinorId })
 * [검색형] searchTaskTypes API로 전체 검색. onChange(선택 id), onCascadeChange({ taskMajorId: null, taskMiddleId: null, taskMinorId })
 */
const ConsultationType = ({
  value = '',
  onChange,
  onCascadeChange,
  defaultValueCascade = '',
  defaultValueSearch = '',
  brandIds,
  label = '상담 유형',
  cascadeOptions,
  defaultMode = 'cascade',
  showModeToggle = true,
  disabled = false
}) => {
  const theme = useTheme()
  const [mode, setMode] = useState(showModeToggle ? defaultMode : 'cascade')
  const [searchInputValue, setSearchInputValue] = useState('')
  const [cascadeValue, setCascadeValue] = useState(() => parseCascadeValue(defaultValueCascade))

  // 외부에서 대·중·소 초기값이 바뀌면 캐스케이드 표시 동기화 (상세 조회 등). 형식: 'taskMajorId/taskMiddleId/taskMinorId'
  useEffect(() => {
    const next = parseCascadeValue(defaultValueCascade)
    setCascadeValue(prev => {
      const nextStr = [next.level1, next.level2, next.level3].filter(Boolean).join('/')
      const prevStr = [prev.level1, prev.level2, prev.level3].filter(Boolean).join('/')
      if (nextStr === prevStr) return prev
      return next
    })
  }, [defaultValueCascade])

  // 캐시 ref
  const searchDataBrandId = useRef(null)
  const cascadeDataCache = useRef({ level1Key: null, level2Key: null, level3Key: null })

  // API 상태
  const [apiCascadeLevel1, setApiCascadeLevel1] = useState([])
  const [apiCascadeLevel2, setApiCascadeLevel2] = useState([])
  const [apiCascadeLevel3, setApiCascadeLevel3] = useState([])
  const [cascadeLoading, setCascadeLoading] = useState(false)
  const [searchOptionsFromApi, setSearchOptionsFromApi] = useState([])
  const [searchLoading, setSearchLoading] = useState(false)

  // API 호출 조건
  const effectiveBrandId = useMemo(() => (Array.isArray(brandIds) ? brandIds[0] : brandIds), [brandIds])
  const shouldFetch = Boolean(!disabled && effectiveBrandId != null && effectiveBrandId !== '')

  // 표시값
  const effectiveValue = value != null && String(value).trim() !== '' ? value : ((mode === 'cascade' ? defaultValueCascade : defaultValueSearch) ?? '')

  // 캐스케이드 Level 1 API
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
    if (cascadeDataCache.current.level1Key === cacheKey) return

    setCascadeLoading(true)
    searchFilterApi
      .search()
      .getTaskTypes({ brandId: effectiveBrandId })
      .then(res => {
        const list = Array.isArray(res?.data) ? res.data : []
        setApiCascadeLevel1(list.map(item => mapTaskTypeData(item)))
        cascadeDataCache.current.level1Key = cacheKey
      })
      .catch(() => setApiCascadeLevel1([]))
      .finally(() => setCascadeLoading(false))
  }, [shouldFetch, mode, effectiveBrandId])

  // 캐스케이드 Level 2 API
  useEffect(() => {
    if (!shouldFetch || mode !== 'cascade' || !cascadeValue.level1) {
      setApiCascadeLevel2([])
      if (!cascadeValue.level1) cascadeDataCache.current.level2Key = null
      return
    }

    const cacheKey = `${effectiveBrandId}-${cascadeValue.level1}`
    if (cascadeDataCache.current.level2Key === cacheKey) return

    setCascadeLoading(true)
    searchFilterApi
      .search()
      .getTaskTypes({ brandId: effectiveBrandId, sendData: { parentTaskTypeId: cascadeValue.level1 } })
      .then(res => {
        const list = Array.isArray(res?.data) ? res.data : []
        setApiCascadeLevel2(list.map(item => mapTaskTypeData(item, cascadeValue.level1)))
        cascadeDataCache.current.level2Key = cacheKey
      })
      .catch(() => setApiCascadeLevel2([]))
      .finally(() => setCascadeLoading(false))
  }, [shouldFetch, mode, effectiveBrandId, cascadeValue.level1])

  // 캐스케이드 Level 3 API
  useEffect(() => {
    if (!shouldFetch || mode !== 'cascade' || !cascadeValue.level2) {
      setApiCascadeLevel3([])
      if (!cascadeValue.level2) cascadeDataCache.current.level3Key = null
      return
    }

    const cacheKey = `${effectiveBrandId}-${cascadeValue.level2}`
    if (cascadeDataCache.current.level3Key === cacheKey) return

    setCascadeLoading(true)
    searchFilterApi
      .search()
      .getTaskTypes({ brandId: effectiveBrandId, sendData: { parentTaskTypeId: cascadeValue.level2 } })
      .then(res => {
        const list = Array.isArray(res?.data) ? res.data : []
        setApiCascadeLevel3(list.map(item => mapTaskTypeData(item, cascadeValue.level2)))
        cascadeDataCache.current.level3Key = cacheKey
      })
      .catch(() => setApiCascadeLevel3([]))
      .finally(() => setCascadeLoading(false))
  }, [shouldFetch, mode, effectiveBrandId, cascadeValue.level2])

  // 검색형 API
  const fetchSearchTaskTypes = useCallback(async () => {
    if (!shouldFetch) return
    setSearchLoading(true)
    try {
      const res = await searchFilterApi.search().searchTaskTypes({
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

  useEffect(() => {
    if (!shouldFetch) {
      setSearchOptionsFromApi([])
      searchDataBrandId.current = null
      return
    }
    if (mode !== 'search') return
    if (searchDataBrandId.current === effectiveBrandId) return

    fetchSearchTaskTypes()
    searchDataBrandId.current = effectiveBrandId
  }, [shouldFetch, mode, effectiveBrandId, fetchSearchTaskTypes])

  // 옵션 목록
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
  const searchOptions = useMemo(
    () => (mode === 'search' && shouldFetch ? searchOptionsFromApi : []),
    [mode, shouldFetch, searchOptionsFromApi]
  )

  // 이벤트 핸들러
  const handleCascadeChange = (level, val) => {
    const next = { ...cascadeValue }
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
    const leaf = next.level3 || next.level2 || next.level1 || ''
    onChange?.(leaf)
    onCascadeChange?.({
      taskMajorId: next.level1 || null,
      taskMiddleId: next.level2 || null,
      taskMinorId: next.level3 || null
    })
  }

  const handleSearchChange = (_, opt) => {
    const v = opt ? (typeof opt === 'object' && opt.id != null ? opt.id : opt) : ''
    onChange?.(v)
    onCascadeChange?.({
      taskMajorId: null,
      taskMiddleId: null,
      taskMinorId: v || null
    })
  }

  const toggleMode = () => {
    setMode(prev => (prev === 'cascade' ? 'search' : 'cascade'))
    onChange?.('')
    setSearchInputValue('')
    setCascadeValue(EMPTY_CASCADE_VALUE)
    onCascadeChange?.({ taskMajorId: null, taskMiddleId: null, taskMinorId: null })
  }

  // 렌더링 헬퍼
  const getOptionLabel = opt => {
    if (opt == null) return ''
    if (typeof opt === 'string') return opt
    return opt.path ?? opt.label ?? opt.name ?? ''
  }

  const highlightSearchText = (text, searchTerm) => {
    if (!searchTerm || !text) return text

    const parts = []
    let lastIndex = 0
    const lowerText = text.toLowerCase()
    const lowerSearch = searchTerm.toLowerCase()

    let index = lowerText.indexOf(lowerSearch)
    while (index !== -1) {
      if (index > lastIndex) {
        parts.push(<span key={`text-${lastIndex}`}>{text.substring(lastIndex, index)}</span>)
      }
      parts.push(
        <span key={`highlight-${index}`} style={{ color: theme.palette.primary.main, fontWeight: 600 }}>
          {text.substring(index, index + searchTerm.length)}
        </span>
      )
      lastIndex = index + searchTerm.length
      index = lowerText.indexOf(lowerSearch, lastIndex)
    }
    if (lastIndex < text.length) {
      parts.push(<span key={`text-${lastIndex}`}>{text.substring(lastIndex)}</span>)
    }
    return <>{parts}</>
  }

  const renderOption = (props, option, isSearch = false) => {
    const { key, ...rest } = props
    const label = isSearch ? getOptionLabel(option) : getOptionLabel(option)
    return (
      <li key={key} {...rest} style={{ ...(rest.style || {}), backgroundColor: rest['aria-selected'] ? SELECTED_BG_COLOR : undefined }}>
        {isSearch ? highlightSearchText(label, searchInputValue) : label}
      </li>
    )
  }

  // Value 계산
  const searchValue = useMemo(
    () => (!effectiveValue ? null : searchOptions.find(o => String(o.id) === String(effectiveValue)) ?? effectiveValue),
    [effectiveValue, searchOptions]
  )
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

  // 스타일
  const inputSx = {
    '& .MuiOutlinedInput-root': { '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: 1 } }
  }

  // 공통 Autocomplete props
  const commonAutocompleteProps = {
    size: 'small',
    getOptionLabel,
    isOptionEqualToValue: (opt, val) => (opt?.id != null && val?.id != null ? opt.id === val.id : opt === val)
  }

  const cascadeLevels = [
    { options: level1Options, value: level1Value, level: 'level1', placeholder: '대분류', disabled: false, showEmpty: true },
    { options: level2Options, value: level2Value, level: 'level2', placeholder: '중분류', disabled: !cascadeValue.level1, showEmpty: cascadeValue.level1 },
    { options: level3Options, value: level3Value, level: 'level3', placeholder: '소분류', disabled: !cascadeValue.level2, showEmpty: cascadeValue.level2 }
  ]

  return (
    <Box>
      <FormLabel
        sx={{
          display: 'block',
          mb: 1,
          fontSize: 'body2.fontSize',
          color: disabled ? 'action.disabled' : 'text.primary'
        }}
      >
        {label}
      </FormLabel>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'nowrap' }}>
        {mode === 'cascade' ? (
          <>
            {cascadeLevels.map(({ options, value, level, placeholder, disabled: levelDisabled, showEmpty }) => (
              <CustomAutocomplete
                key={level}
                sx={{ flex: 1, minWidth: 0 }}
                {...commonAutocompleteProps}
                options={options}
                value={value}
                onChange={(_, opt) => handleCascadeChange(level, opt?.id ?? '')}
                loading={shouldFetch && cascadeLoading}
                disabled={disabled || (shouldFetch && cascadeLoading) || levelDisabled}
                noOptionsText={shouldFetch && !cascadeLoading && showEmpty && options.length === 0 ? EMPTY_MESSAGE : NO_RESULT_MESSAGE}
                renderOption={(props, option) => renderOption(props, option, false)}
                renderInput={params => <CustomTextField {...params} placeholder={placeholder} size='small' sx={inputSx} />}
              />
            ))}
          </>
        ) : (
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <CustomAutocomplete
              sx={{ width: '100%' }}
              {...commonAutocompleteProps}
              options={searchOptions}
              value={searchValue}
              onChange={handleSearchChange}
              inputValue={searchInputValue}
              onInputChange={(_, v) => setSearchInputValue(v)}
              loading={searchLoading}
              disabled={disabled}
              noOptionsText={shouldFetch && !searchLoading && searchOptions.length === 0 ? EMPTY_MESSAGE : NO_RESULT_MESSAGE}
              renderOption={(props, option) => renderOption(props, option, true)}
              renderInput={params => (
                <CustomTextField {...params} placeholder='상담유형 전체 검색하세요.' size='small' sx={inputSx} />
              )}
            />
          </Box>
        )}
        {showModeToggle && (
          <Button
            color='secondary'
            variant='outlined'
            size='small'
            onClick={toggleMode}
            sx={{ minWidth: '40px', width: '38px', height: '38px', p: 0, borderRadius: '6px', flexShrink: 0 }}
            disabled={disabled}
          >
            <i className='tabler-arrows-left-right' style={{ fontSize: '16px', color: 'var(--mui-palette-secondary-main)' }} />
          </Button>
        )}
      </Box>
    </Box>
  )
}

export default ConsultationType
