'use client'

import { useState, useCallback } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import TabBox from '@/components/navigation/TabBox/TabBox'
import { SelectTwc } from '@/components/forms/SelectTwc'
import Checkbox from '@mui/material/Checkbox'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Slider from '@mui/material/Slider'
import CustomTextField from '@/@core/components/mui/TextField'
import ListItemText from '@mui/material/ListItemText'

const TAB_LIST = [
  { value: 'item', label: '품목 검색' },
  { value: 'model', label: '모델 검색' }
]

const SORT_OPTIONS = [
  { id: 'popular', name: '인기순' },
  { id: 'new', name: '신상품순' },
  { id: 'priceAsc', name: '낮은 가격순' },
  { id: 'priceDesc', name: '높은 가격순' }
]

const FILTER_OPTIONS = [
  { id: 'onlineOnly', name: '온라인 전용' },
  { id: 'subscriptionOnly', name: '구독 전용' },
  { id: 'inStock', name: '재고 보유' },
  { id: 'highlight', name: '하이라이트' },
  { id: 'grade1', name: '1등급' }
]

const CATEGORY_LEVEL1 = [
  { id: 'large-appliance', name: '대형가전' },
  { id: 'small-appliance', name: '소형가전' },
  { id: 'tv', name: 'TV/영상' }
]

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

const PRODUCT_TYPE_LIST = [
  { id: 'product', name: '상품코드' },
  { id: 'model', name: '모델코드' }
]

/** 검색 결과 목데이터 */
const MOCK_PRODUCTS = [
  {
    id: 1,
    brand: '삼성전자',
    name: '양문형 냉장고 RS84DB502CW',
    price: 2800000,
    image: 'https://picsum.photos/80/80?random=p1'
  },
  {
    id: 2,
    brand: 'LG전자',
    name: '스탠드형 에어컨 FQ17VBWWK',
    price: 1890000,
    image: 'https://picsum.photos/80/80?random=p2'
  },
  {
    id: 3,
    brand: '삼성전자',
    name: '비스포크 4도어 냉장고 RF85C90F1AP',
    price: 3200000,
    image: 'https://picsum.photos/80/80?random=p3'
  },
  {
    id: 4,
    brand: 'LG전자',
    name: '트롬 드럼세탁기 F21WDWP',
    price: 1250000,
    image: 'https://picsum.photos/80/80?random=p4'
  },
  {
    id: 5,
    brand: '다이슨',
    name: 'V15 디텍트 무선청소기',
    price: 890000,
    image: 'https://picsum.photos/80/80?random=p5'
  }
]

/** 검색 결과 항목 컴포넌트 */
const ProductItem = ({ product, checked, onChange }) => {
  return (
    <Box
      onClick={onChange}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        py: 2,
        pr: 6,
        pl: '15px',
        borderBottom: '1px solid',
        borderColor: 'divider',
        cursor: 'pointer',
        '&:last-of-type': { borderBottom: 'none' },
        '&:hover': {
          backgroundColor: 'action.hover'
        }
      }}
    >
      <Checkbox
        checked={checked}
        onChange={e => {
          e.stopPropagation()
          onChange()
        }}
        color='primary'
      />
      <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 3, flex: 1 }}>
        <Box
          component='img'
          src={product.image}
          alt={product.name}
          sx={{
            width: 60,
            height: 60,
            objectFit: 'cover',
            border: '1px solid',
            borderColor: 'secondary.200',
            borderRadius: '7px',
            flexShrink: 0,
            position: 'relative',
            zIndex: 1
          }}
        />
        <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <Typography variant='body2Medium' color='text.primary'>
            {product.brand}
          </Typography>
          <Typography variant='body2' noWrap>
            {product.name}
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            행사가 <span style={{ color: 'var(--mui-palette-primary-main)' }}>{product.price.toLocaleString()}원</span>
          </Typography>
        </Box>
      </Box>
    </Box>
  )
}

{
  /* 필터링 메뉴 선택 컴포넌트 */
}
const FilterMenuCustom = ({ listData, value = [], isDisabled = false, callbackData, topText }) => {
  const [anchorEl, setAnchorEl] = useState(null)
  const selectedIds = Array.isArray(value) ? value : []

  // 옵션 토글 핸들러
  const handleToggle = optionId => {
    const newSelected = selectedIds.includes(optionId)
      ? selectedIds.filter(id => id !== optionId)
      : [...selectedIds, optionId]
    callbackData?.({ [listData.id]: newSelected })
  }
  return (
    <>
      <Button
        variant='text'
        color='inherit'
        size='small'
        endIcon={<i className='tabler-adjustments-horizontal' style={{ fontSize: 18 }} />}
        onClick={e => setAnchorEl(e.currentTarget)}
        disabled={isDisabled}
        sx={{ color: 'text.subtitle', textTransform: 'none' }}
      >
        필터링
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { minWidth: 220, borderRadius: 2 } } }}
      >
        <MenuItem
          disabled
          sx={{
            cursor: 'default',
            opacity: 1,
            '&.Mui-disabled': { opacity: 1 },
            pt: 1,
            pb: 0,
            px: 3
          }}
        >
          <ListItemText
            primary={
              <Typography variant='body2' color='text.secondary'>
                {topText}
              </Typography>
            }
          />
        </MenuItem>

        {/* 데이터 옵션 */}
        {Array.isArray(listData?.data) &&
          listData.data.map((item, index) => {
            const isSelected = selectedIds.includes(String(item.id))

            return (
              <MenuItem
                key={index}
                onClick={() => handleToggle(String(item.id))}
                sx={{
                  ...(isSelected && {
                    backgroundColor: 'primary.lightOpacity'
                  })
                }}
              >
                <Checkbox
                  checked={isSelected}
                  size='medium'
                  sx={{
                    padding: 0,
                    marginRight: 0,
                    marginLeft: -2,
                    width: '24px',
                    height: '24px'
                  }}
                />
                <ListItemText primary={item.name} />
              </MenuItem>
            )
          })}
        <Box sx={{ px: 4, gap: 8, py: 2, display: 'flex', flexDirection: 'column' }}>
          <Typography variant='body2' color='text.secondary'>
            가격 <span style={{ color: 'var(--mui-palette-text-disabled)' }}>(단위: 만원)</span>
          </Typography>
          <Slider defaultValue={[40, 250]} min={0} max={300} valueLabelDisplay='on' aria-labelledby='range-slider' />
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', px: 4 }}>
          <Typography variant='body2' color='text.secondary'>
            0
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            300
          </Typography>
        </Box>
      </Menu>
    </>
  )
}

const ProductSearchView = () => {
  const [activeTab, setActiveTab] = useState('item')
  const [sortBy, setSortBy] = useState('popular')
  const [sortAnchor, setSortAnchor] = useState(null)
  const [filterChecks, setFilterChecks] = useState([])
  const [category1, setCategory1] = useState()
  const [category2, setCategory2] = useState()
  const [category3, setCategory3] = useState()
  const [selectedIds, setSelectedIds] = useState(new Set([1]))
  const [productList] = useState(MOCK_PRODUCTS)
  const [modelKeyword, setModelKeyword] = useState('')
  const [productType, setProductType] = useState('product')

  // 통합 핸들러: SelectTwc용 (sortBy, productType)
  const handleSelectChange = useCallback((field, data) => {
    const value = data?.[field]
    if (value == null) return
    if (field === 'sortBy') setSortBy(value)
    else if (field === 'productType') setProductType(value)
  }, [])

  // 통합 핸들러: 카테고리 (level 1, 2, 3)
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

  // 탭 변경
  const handleTabChange = useCallback(event => {
    const value = event?.data
    if (value != null) setActiveTab(value)
  }, [])

  // 필터 변경 핸들러
  const handleFilterChange = useCallback(data => {
    const filterIds = data?.filter || []
    setFilterChecks(filterIds)
  }, [])

  // 상품 선택 토글
  const toggleProduct = useCallback(id => {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  // 반영
  const handleApply = useCallback(() => {
    const selected = productList.filter(p => selectedIds.has(p.id))
    console.log('반영:', selected)
  }, [productList, selectedIds])

  const level2Options = CATEGORY_LEVEL2_MAP[category1] ?? []
  const level3Options = CATEGORY_LEVEL3_MAP[category2] ?? []

  // 품목 검색 조회 핸들러
  const handleItemSearch = useCallback(() => {
    const searchConditions = {
      검색타입: '품목 검색',
      대분류: category1 ? CATEGORY_LEVEL1.find(cat => cat.id === category1)?.name || category1 : null,
      중분류: category2 ? level2Options.find(cat => cat.id === category2)?.name || category2 : null,
      소분류: category3 ? level3Options.find(cat => cat.id === category3)?.name || category3 : null
    }
    console.log('=== 품목 검색 조회 조건 ===', searchConditions)
  }, [category1, category2, category3, level2Options, level3Options])

  // 모델 검색 조회 핸들러
  const handleModelSearch = useCallback(() => {
    const searchConditions = {
      검색타입: '모델 검색',
      검색유형: PRODUCT_TYPE_LIST.find(opt => opt.id === productType)?.name || productType,
      검색어: modelKeyword
    }
    console.log('=== 모델 검색 조회 조건 ===', searchConditions)
  }, [productType, modelKeyword])

  const resultCount = productList.length

  // 조회 버튼 활성화 조건
  const isItemSearchDisabled = !category1 || !category2 || !category3
  const isModelSearchDisabled = !modelKeyword || modelKeyword.trim() === ''

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        minHeight: 0,
        height: '100%',
        overflow: 'hidden'
      }}
    >
      {/* 탭: 품목 검색 / 모델 검색 */}
      <Box sx={{ flexShrink: 0, px: 6, pb: 2 }}>
        <TabBox tabList={TAB_LIST} callbackEvent={handleTabChange} activeTab={activeTab} />
      </Box>

      <Box sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* 인기순/필터링 메뉴 */}

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            pb: 2,
            px: 6
          }}
        >
          <Button
            variant='text'
            color='inherit'
            size='small'
            endIcon={<i className='tabler-chevron-down' style={{ fontSize: 18 }} />}
            onClick={e => setSortAnchor(e.currentTarget)}
            sx={{ color: 'text.subtitle', textTransform: 'none', '&:hover': { color: 'primary.main' } }}
          >
            {SORT_OPTIONS.find(opt => opt.id === sortBy)?.name || '인기순'}
          </Button>
          <Menu
            anchorEl={sortAnchor}
            open={Boolean(sortAnchor)}
            onClose={() => setSortAnchor(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
            transformOrigin={{ vertical: 'top', horizontal: 'left' }}
            slotProps={{ paper: { sx: { minWidth: 140 } } }}
          >
            {SORT_OPTIONS.map(option => (
              <MenuItem
                key={option.id}
                onClick={() => {
                  setSortBy(option.id)
                  setSortAnchor(null)
                }}
                selected={sortBy === option.id}
              >
                {option.name}
              </MenuItem>
            ))}
          </Menu>
          <FilterMenuCustom
            listData={{ id: 'filter', data: FILTER_OPTIONS }}
            value={filterChecks}
            callbackData={data => handleFilterChange(data)}
            isDisabled={false}
            topText='필터'
          />
        </Box>

        {/* 품목 검색 탭: 대/중/소 분류 검색 UI */}
        {activeTab === 'item' && (
          <Box sx={{ px: 6, pb: 5, display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
              <SelectTwc
                value={category1}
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
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', justifyContent: 'flex-end' }}>
              <Button
                variant='contained'
                color='primary'
                disabled={isItemSearchDisabled}
                onClick={handleItemSearch}
                sx={{ textTransform: 'none', flexShrink: 0 }}
              >
                조회
              </Button>
            </Box>
          </Box>
        )}

        {/* 모델 검색 탭: 전용 UI (검색 영역 + 검색 결과 + 반영) */}
        {activeTab === 'model' && (
          <>
            <Box sx={{ px: 6, pb: 5, display: 'flex', flexDirection: 'row', gap: 2 }}>
              <Box sx={{ display: 'flex', gap: 1, width: '100%', flex: 1, minWidth: 0 }}>
                <Box sx={{ width: '106px', flexShrink: 0 }}>
                  <SelectTwc
                    value={productType}
                    listData={{ id: 'productType', data: PRODUCT_TYPE_LIST }}
                    callbackData={data => handleSelectChange('productType', data)}
                  />
                </Box>
                <CustomTextField
                  fullWidth
                  placeholder='상품코드 입력'
                  value={modelKeyword}
                  onChange={e => setModelKeyword(e.target.value)}
                  width='100%'
                />
              </Box>
              <Button
                variant='contained'
                color='primary'
                disabled={isModelSearchDisabled}
                onClick={handleModelSearch}
                sx={{ textTransform: 'none', flexShrink: 0 }}
              >
                조회
              </Button>
            </Box>
          </>
        )}

        <Box
          sx={{
            flexShrink: 0,
            height: 46,
            display: 'flex',
            alignItems: 'center',
            px: 6,
            borderTop: '1px solid',
            borderBottom: '1px solid',
            borderColor: 'divider'
          }}
        >
          <Typography variant='h6'>
            검색 결과 (<span style={{ color: 'var(--mui-palette-primary-main)' }}>{resultCount}</span>)
          </Typography>
        </Box>
        <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
          {productList.map(product => (
            <ProductItem
              key={product.id}
              product={product}
              checked={selectedIds.has(product.id)}
              onChange={() => toggleProduct(product.id)}
            />
          ))}
        </Box>
        <Box sx={{ flexShrink: 0, px: 6, py: 3, borderTop: '1px solid', borderColor: 'divider' }}>
          <Button
            variant='contained'
            color='primary'
            fullWidth
            onClick={handleApply}
            sx={{ textTransform: 'none', py: 1.5 }}
          >
            반영
          </Button>
        </Box>
      </Box>
    </Box>
  )
}

export default ProductSearchView
