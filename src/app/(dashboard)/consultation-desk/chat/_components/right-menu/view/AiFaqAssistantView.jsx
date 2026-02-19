'use client'
import { useState, useCallback, useMemo, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { Box, Typography, Chip } from '@mui/material'
import { TabBox } from '@/components/navigation/TabBox'
import CustomTextField from '@/@core/components/mui/TextField'
import Button from '@mui/material/Button'
import InputAdornment from '@mui/material/InputAdornment'
import BaseInfoItem from '../ui/BaseInfoItem'
import TextCountLabel from '@/components/display/TextCountLabel/TextCountLabel'
import { SelectTwc } from '@/components/forms/SelectTwc'
import AlertTwc from '@/components/dialog/AlertTwc/AlertTwc'
import { useRightMenuController } from '../../shared'
import { parseMessageContent } from '../../shared'

const TAB_LIST = [
  { value: 'agent', label: '지식 에이전트' },
  { value: 'category', label: '분류별 검색' },
  { value: 'favorite', label: '즐겨찾기' }
]

/** 대중소 분류 - 대분류 */
const CATEGORY_LEVEL1 = [
  { id: 'large-appliance', name: '대형가전' },
  { id: 'small-appliance', name: '소형가전' },
  { id: 'tv', name: 'TV/영상' }
]

/** 대중소 분류 - 중분류 (대분류별) */
const CATEGORY_LEVEL2_MAP = {
  'large-appliance': [
    { id: 'fridge', name: '냉장고' },
    { id: 'washer', name: '세탁기' },
    { id: 'ac', name: '에어컨' }
  ],
  'small-appliance': [
    { id: 'vacuum', name: '청소기' },
    { id: 'air-purifier', name: '공기청정기' }
  ],
  tv: [
    { id: 'tv', name: 'TV' },
    { id: 'monitor', name: '모니터' }
  ]
}

/** 대중소 분류 - 소분류 (중분류별) */
const CATEGORY_LEVEL3_MAP = {
  fridge: [
    { id: '4door', name: '4도어 냉장고 (모듈/정수기)' },
    { id: '2door', name: '2도어 냉장고' },
    { id: 'sidebyside', name: '양문형 냉장고' }
  ],
  washer: [
    { id: 'drum', name: '드럼세탁기' },
    { id: 'front', name: '앞세탁기' }
  ],
  ac: [],
  vacuum: [],
  'air-purifier': [],
  tv: [],
  monitor: [],
  '4door': [],
  '2door': [],
  sidebyside: [],
  drum: [],
  front: []
}

const SEARCH_RESULT_LIST = [
  {
    id: 1,
    question: '냉장고 배송은 얼마나 걸리나요?',
    answer:
      '결제 방법에 따라 아래와 같이 증빙 확인이 가능합니다 1) 신용카드/체크카드 (거래명세서)- 쇼핑몰 메뉴 나의 상회>내 쇼핑정보>주문내역·배송조회>주문번호 선택 후 페이지 하단에서 조회 가능(결제 이메일 또는 카드번호 입력 필요, PC에서만 가능) '
  },
  {
    id: 2,
    question: '세탁기 용량은 어떻게 선택하나요?',
    answer: '1-2인 가구는 8-10kg, 3-4인 가구는 12-14kg, 5인 이상 가구는 16kg 이상을 권장합니다.'
  },
  {
    id: 3,
    question: '냉장고 배송은 얼마나 걸리나요?',
    answer:
      '주문하신 냉장고는 평일 기준 3-5일 내 배송됩니다. 설치가 필요한 제품의 경우 별도로 설치 일정을 조율해드립니다.'
  }
]

/** 분류별 검색 조회 결과 (동일 데이터를 즐겨찾기 탭에서는 isFavorite === true 인 항목만 표시) */
const INITIAL_CATEGORY_SEARCH_RESULTS = [
  {
    id: 1,
    category: '대형가전 > 냉장고',
    question: '냉장고 배송은 얼마나 걸리나요?',
    answer: '주문하신 냉장고는 평일 기준 3-5일 내 배송됩니다.',
    adoptionCount: 12,
    isFavorite: true
  },
  {
    id: 2,
    category: '대형가전 > 세탁기',
    question: '세탁기 용량은 어떻게 선택하나요?',
    answer: '1-2인 가구는 8-10kg, 3-4인 가구는 12-14kg을 권장합니다.',
    adoptionCount: 8,
    isFavorite: true
  },
  {
    id: 3,
    category: '대형가전 > 냉장고',
    question: '냉장고 배송은 얼마나 걸리나요?',
    answer: '주문하신 냉장고는 평일 기준 3-5일 내 배송됩니다.',
    adoptionCount: 12,
    isFavorite: false
  },
  {
    id: 4,
    category: '대형가전 > 냉장고',
    question: '냉장고 배송은 얼마나 걸리나요?',
    answer: '주문하신 냉장고는 평일 기준 3-5일 내 배송됩니다.',
    adoptionCount: 12,
    isFavorite: false
  },
  {
    id: 5,
    category: '대형가전 > 냉장고',
    question: '냉장고 배송은 얼마나 걸리나요?',
    answer: '주문하신 냉장고는 평일 기준 3-5일 내 배송됩니다.',
    adoptionCount: 12,
    isFavorite: true
  }
]

/** 행 정의: label(왼쪽), key(item에서 값 참조), renderValue 있으면 오른쪽에 해당 노드(예: 버튼) 렌더 */
const AGENT_FIELDS = [
  { label: '제목', key: 'question' },
  { label: '답변', key: 'answer' }
]

const FAVORITE_FIELD_LABELS = [
  { label: '즐겨찾기', key: 'id' },
  { label: '카테고리', key: 'category' },
  { label: '질문', key: 'question' },
  { label: '답변', key: 'answer' },
  { label: '답변 채택 수', key: 'adoptionCount', valueSx: { color: 'primary.main' } }
]

const SearchResultItem = ({ item, isLast, fields, onSelect }) => {
  return (
    <Box key={item.id} className={`flex flex-col gap-2 py-4 ${!isLast ? 'border-b border-divider' : ''}`}>
      {fields.map(({ label, key, renderValue, valueSx }) => (
        <div key={key} className='flex flex-row gap-2 items-center'>
          <Typography variant='body2Medium' color='text.primary' minWidth='70px' flexShrink={0}>
            {label}
          </Typography>
          {renderValue ? (
            renderValue(item, item[key])
          ) : (
            <Typography variant='body2' sx={{ wordBreak: 'break-word', ...valueSx }}>
              {item[key] ?? '-'}
            </Typography>
          )}
        </div>
      ))}
      <Button variant='outlined' color='primary' size='small' fullWidth onClick={() => onSelect?.(item)}>
        선택
      </Button>
    </Box>
  )
}

const AiFaqAssistantView = () => {
  const [activeTab, setActiveTab] = useState('agent')
  const [searchDisabled, setSearchDisabled] = useState(true)
  const [searchValue, setSearchValue] = useState('')
  const [category1, setCategory1] = useState('')
  const [category2, setCategory2] = useState('')
  const [category3, setCategory3] = useState('')
  const [categorySearchResults, setCategorySearchResults] = useState(INITIAL_CATEGORY_SEARCH_RESULTS)
  const [questionChips, setQuestionChips] = useState([]) // 분류별 검색 - 돋보기로 추가된 질문 텍스트 (최대 10개)
  const [chipLimitAlertOpen, setChipLimitAlertOpen] = useState(false)
  const { payload, actionSeq, chatRoomId, roomDetail, selectedFromTabValue, setTemplateMessage } =
    useRightMenuController()
  const currentAgentId = useSelector(state => state.userInfo?.info?.agentId)

  // 채팅 메시지 돋보기로 열었을 때 해당 메시지 텍스트를 분류별 검색 칩 리스트에 추가 (최대 10개) + 분류별 검색 탭으로 전환
  // actionSeq 의존: 같은 메시지를 다시 눌렀을 때(칩 지운 뒤 재시도)에도 effect가 다시 실행되도록 함
  useEffect(() => {
    if (!payload?.message) return
    const content = parseMessageContent(payload.message.content)
    const text = (content?.text ?? '').trim()
    if (!text || typeof text !== 'string') return
    setActiveTab('category')
    setQuestionChips(prev => {
      const withoutDup = prev.filter(t => t !== text)
      if (withoutDup.length >= 10) {
        setChipLimitAlertOpen(true)
        return prev
      }
      return [...withoutDup, text]
    })
  }, [payload?.message, actionSeq])

  const handleDeleteQuestionChip = useCallback(indexToRemove => {
    setQuestionChips(prev => prev.filter((_, i) => i !== indexToRemove))
  }, [])

  const handleToggleFavorite = useCallback(id => {
    setCategorySearchResults(prev =>
      prev.map(item => (item.id === id ? { ...item, isFavorite: !item.isFavorite } : item))
    )
  }, [])

  const favoriteFields = useMemo(
    () =>
      FAVORITE_FIELD_LABELS.map((col, index) =>
        index === 0
          ? {
              ...col,
              renderValue: (item, value) => {
                const selected = item.isFavorite
                return (
                  <Button
                    variant={selected ? 'contained' : 'outlined'}
                    color={selected ? 'primary' : 'secondary'}
                    size='small'
                    onClick={() => handleToggleFavorite(item.id)}
                    aria-label={selected ? '즐겨찾기 해제' : '즐겨찾기 선택'}
                    sx={{ minWidth: '24px', padding: '0px', minHeight: '24px' }}
                  >
                    <i className='tabler-star text-[16px]' />
                  </Button>
                )
              }
            }
          : col
      ),
    [handleToggleFavorite]
  )

  const favoriteList = useMemo(() => categorySearchResults.filter(item => item.isFavorite), [categorySearchResults])

  const handleTabChange = payload => {
    if (payload?.callbackType === 'tab') {
      setActiveTab(payload.data)
    }
  }

  const handleCategoryChange = useCallback((level, data) => {
    const field = `category${level}`
    const value = data?.[field]
    if (value == null) return
    if (level === 1) {
      setCategory1(value)
      setCategory2('')
      setCategory3('')
    } else if (level === 2) {
      setCategory2(value)
      setCategory3('')
    } else {
      setCategory3(value)
    }
  }, [])

  const level2Options = CATEGORY_LEVEL2_MAP[category1] ?? []
  const level3Options = CATEGORY_LEVEL3_MAP[category2] ?? []

  const handleItemSearch = useCallback(() => {
    const searchConditions = {
      대분류: category1 ? CATEGORY_LEVEL1.find(cat => cat.id === category1)?.name || category1 : null,
      중분류: category2 ? level2Options.find(cat => cat.id === category2)?.name || category2 : null,
      소분류: category3 ? level3Options.find(cat => cat.id === category3)?.name || category3 : null
    }
    console.log('=== 분류별 검색 조회 조건 ===', searchConditions)
  }, [category1, category2, category3, level2Options, level3Options])

  const isItemSearchDisabled = !category1 || !category2 || !category3

  // FAQ 답변 선택 시 ChatInputField에 텍스트 설정 (수정 후 전송 가능)
  const handleFaqAnswerSelect = useCallback(
    item => {
      setTemplateMessage?.(item?.answer ?? '', 'set')
    },
    [setTemplateMessage]
  )

  return (
    <Box sx={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      {/* 탭 & 검색 영역 */}
      <Box borderBottom='1px solid var(--mui-palette-divider)'>
        <div className='px-6 py-[10px]'>
          <TabBox tabList={TAB_LIST} callbackEvent={handleTabChange} activeTab={activeTab} />
        </div>
        {/* 지식 에이전트 탭 - 검색 영역 */}
        {activeTab === 'agent' && (
          <div className='flex flex-row px-6 pt-2 pb-4'>
            <CustomTextField
              fullWidth
              placeholder='질문을 입력하세요.'
              value={searchValue}
              onChange={e => setSearchValue(e.target.value ?? '')}
              action={
                <Button variant='contained' color='primary' disabled={searchDisabled}>
                  검색
                </Button>
              }
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <i className='tabler-search' style={{ color: 'var(--mui-palette-text-secondary)' }} />
                  </InputAdornment>
                )
              }}
            />
          </div>
        )}
        {/* 분류별 검색 탭 - 검색 영역 */}
        {activeTab === 'category' && (
          <div className='py-2 gap-1 flex flex-col'>
            <BaseInfoItem
              label='질문 유형'
              alignItems='start'
              content={
                <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                  <SelectTwc
                    value={category1}
                    fullWidth
                    listData={{ id: 'category1', data: CATEGORY_LEVEL1, placeholder: '대분류' }}
                    callbackData={data => handleCategoryChange(1, data)}
                  />
                  <SelectTwc
                    value={category2}
                    listData={{ id: 'category2', data: level2Options, placeholder: '중분류' }}
                    callbackData={data => handleCategoryChange(2, data)}
                    isDisabled={!category1}
                  />
                  <SelectTwc
                    value={category3}
                    listData={{ id: 'category3', data: level3Options, placeholder: '소분류' }}
                    callbackData={data => handleCategoryChange(3, data)}
                    isDisabled={!category2}
                  />
                </Box>
              }
            />
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'row',
                flexWrap: 'nowrap',
                alignItems: 'start',
                gap: 3,
                py: '2px',
                px: 6,
                width: '100%'
              }}
            >
              <div className='flex flex-col min-w-[80px] justify-start items-start'>
                <Typography variant='InputLabel' color='text.subtitle' sx={{ whiteSpace: 'nowrap' }}>
                  질문 검색
                </Typography>
                <TextCountLabel value={questionChips.length} limit={10} />
              </div>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0, flex: 1 }}>
                <CustomTextField
                  fullWidth
                  placeholder='메시지 검색 혹은 검색어 입력'
                  value={searchValue}
                  onChange={e => setSearchValue(e.target.value ?? '')}
                />
                {questionChips.length > 0 && (
                  <Box
                    sx={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '5px',
                      minWidth: 0,
                      overflow: 'hidden'
                    }}
                  >
                    {questionChips.map((label, index) => (
                      <Chip
                        key={`${index}-${label}`}
                        label={label.length > 30 ? `${label.slice(0, 30)}…` : label}
                        size='small'
                        variant='tonal'
                        color='secondary'
                        onDelete={() => handleDeleteQuestionChip(index)}
                        sx={{ maxWidth: '100%' }}
                      />
                    ))}
                  </Box>
                )}
              </Box>
            </Box>
            <div className='flex flex-row justify-end px-6 pb-2 pt-1 gap-2'>
              <Button variant='tonal' color='secondary'>
                초기화
              </Button>
              <Button variant='contained' color='primary'>
                조회
              </Button>
            </div>
          </div>
        )}
      </Box>

      {/* 지식 에이전트 탭 - 검색 결과 영역 */}
      {activeTab === 'agent' && (
        <>
          <Box sx={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
            <div className='py-1 px-6 flex flex-col'>
              {SEARCH_RESULT_LIST.map((item, index) => (
                <SearchResultItem
                  key={item.id}
                  item={item}
                  isLast={index === SEARCH_RESULT_LIST.length - 1}
                  fields={AGENT_FIELDS}
                  onSelect={handleFaqAnswerSelect}
                />
              ))}
            </div>
          </Box>
        </>
      )}
      {/* 분류별 검색 탭 - 검색 결과 영역 (즐겨찾기와 동일 UI) */}
      {activeTab === 'category' && (
        <>
          <Box sx={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
            <div className='px-6 py-3 border-b border-divider'>
              <Typography variant='h6'>
                추천 답변 (
                <span style={{ color: 'var(--mui-palette-primary-main)' }}>{categorySearchResults.length}</span>)
              </Typography>
            </div>
            {categorySearchResults.length === 0 && (
              <div className='flex flex-col items-center justify-center h-full gap-[10px]'>
                <i className='tabler-list-search text-[24px]' />
                <Typography variant='body2' sx={{ textAlign: 'center' }}>
                  메시지를 선택하거나 질문을 입력해 주세요.
                  <br />
                  문의 사항에 대한 추천 답변을 조회할 수 있습니다.
                </Typography>
              </div>
            )}
            <div className='py-1 px-6 flex flex-col'>
              {categorySearchResults.map((item, index) => (
                <SearchResultItem
                  key={item.id}
                  item={item}
                  isLast={index === categorySearchResults.length - 1}
                  fields={favoriteFields}
                  onSelect={handleFaqAnswerSelect}
                />
              ))}
            </div>
          </Box>
        </>
      )}
      {/* 즐겨찾기 탭 - 분류별 검색 결과 중 isFavorite === true 만 표시 (동일 UI) */}
      {activeTab === 'favorite' && (
        <>
          <Box sx={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
            <div className='px-6 py-3 border-b border-divider'>
              <Typography variant='h6'>
                즐겨찾기 (<span style={{ color: 'var(--mui-palette-primary-main)' }}>{favoriteList.length}</span>)
              </Typography>
            </div>
            {favoriteList.length === 0 && (
              <div className='flex flex-col items-center justify-center h-full gap-[10px]'>
                <i className='tabler-list-search text-[24px]' />
                <Typography variant='body2' sx={{ textAlign: 'center' }}>
                  메시지를 선택하거나 질문을 입력해 주세요.
                  <br />
                  문의 사항에 대한 추천 답변을 조회할 수 있습니다.
                </Typography>
              </div>
            )}
            <div className='py-1 px-6 flex flex-col'>
              {favoriteList.map((item, index) => (
                <SearchResultItem
                  key={item.id}
                  item={item}
                  isLast={index === favoriteList.length - 1}
                  fields={favoriteFields}
                  onSelect={handleFaqAnswerSelect}
                />
              ))}
            </div>
          </Box>
        </>
      )}

      <AlertTwc
        message='추천 답변을 위한 메시지는 최대 10개까지만 검색 가능합니다..'
        isOpen={chipLimitAlertOpen}
        callbackAlertEvent={() => setChipLimitAlertOpen(false)}
      />
    </Box>
  )
}

export default AiFaqAssistantView
