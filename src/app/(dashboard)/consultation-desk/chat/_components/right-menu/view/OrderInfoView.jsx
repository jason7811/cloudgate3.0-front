'use client'

import { useState, useCallback } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonGroup from '@mui/material/ButtonGroup'
import Typography from '@mui/material/Typography'
import BaseInfoItem from '../ui/BaseInfoItem'
import { SelectTwc } from '@/components/forms/SelectTwc'
import AppReactDatepicker from '@/components/inputs/DatePicker/AppReactDatepicker'
import CustomTextField from '@/@core/components/mui/TextField'
import { useRightMenuController } from '../../shared'
import { getOperationTicketUrl } from '../../shared/utils'
import Chip from '@mui/material/Chip'
import { IconButton } from '@mui/material'

const PERIOD_PRESETS = [
  { label: '7일', days: 7 },
  { label: '1개월', days: 30 },
  { label: '3개월', days: 90 }
]

const PURCHASE_METHOD_OPTIONS = [
  { id: 'online', name: '온라인' },
  { id: 'offline', name: '오프라인' },
  { id: 'app', name: '앱' }
]

/** 주문 목록 목데이터 */
const MOCK_ORDER_LIST = [
  {
    id: 1,
    purchaseDate: '2025-02-05',
    productImage: 'https://picsum.photos/80/80?random=1',
    channel: 'online',
    storeName: null,
    productName: '무선 이어폰 Pro',
    productCode: 'PRD-001-A',
    quantity: 2,
    price: 89000,
    status: '구매완료'
  },
  {
    id: 2,
    purchaseDate: '2025-02-03',
    productImage: 'https://picsum.photos/80/80?random=2',
    channel: 'offline',
    storeName: '강남점',
    productName: '스마트워치 클래식',
    productCode: 'PRD-002-B',
    quantity: 1,
    price: 249000,
    status: '구매완료'
  },
  {
    id: 3,
    purchaseDate: '2025-01-28',
    productImage: 'https://picsum.photos/80/80?random=3',
    channel: 'online',
    storeName: null,
    productName: '휴대용 충전기 10000mAh',
    productCode: 'PRD-003-C',
    quantity: 3,
    price: 35000,
    status: '주문취소'
  },
  {
    id: 4,
    purchaseDate: '2025-01-20',
    productImage: 'https://picsum.photos/80/80?random=4',
    channel: 'offline',
    storeName: '판교점',
    productName: '블루투스 스피커 미니',
    productCode: 'PRD-004-D',
    quantity: 1,
    price: 59000,
    status: '반품완료'
  },
  {
    id: 5,
    purchaseDate: '2025-01-15',
    productImage: 'https://picsum.photos/80/80?random=5',
    channel: 'online',
    storeName: null,
    productName: 'USB-C 멀티 허브',
    productCode: 'PRD-005-E',
    quantity: 1,
    price: 45000,
    status: '구매완료'
  }
]

const ORDER_STATUS_LABEL = {
  구매완료: '구매 완료',
  주문취소: '주문 취소',
  반품완료: '반품 완료'
}

const getDateRangeByDays = days => {
  const end = new Date()
  end.setHours(23, 59, 59, 999)
  const start = new Date()
  start.setDate(start.getDate() - days)
  start.setHours(0, 0, 0, 0)
  return { startDate: start, endDate: end }
}

const OrderItem = ({ order, roomDetail, chatRoomId, showBorderBottom = true }) => {
  const handleOpenPurchaseDetail = useCallback(() => {
    const brandId = roomDetail?.brand?.id
    const callId = roomDetail?.displayId ?? roomDetail?.chatRoomId ?? chatRoomId
    const url = getOperationTicketUrl({
      brandId,
      callId,
      hideCancel: true,
      view: 'purchase'
    })
    if (url) window.open(url, '_blank', 'width=460,height=650')
  }, [roomDetail, chatRoomId])
  return (
    <Box
      key={order.id}
      sx={{
        py: 2,
        px: 6,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        ...(showBorderBottom && {
          borderBottom: '1px solid',
          borderColor: 'divider'
        })
      }}
    >
      <Typography variant='subtitle2' color='text.subtitle'>
        {order.purchaseDate}
      </Typography>
      <div className='flex flex-row gap-3 items-center py-[10px]'>
        <div className='flex flex-col gap-3 items-center'>
          <Box
            component='img'
            src={order.productImage}
            alt={order.productName}
            sx={{
              width: 80,
              height: 80,
              objectFit: 'cover',
              border: '1px solid',
              borderColor: 'secondary.200',
              borderRadius: 1,
              flexShrink: 0
            }}
          />
          <Chip
            label='상세보기'
            variant='outlined'
            color='secondary'
            size='small'
            clickable
            onClick={handleOpenPurchaseDetail}
            sx={{ cursor: 'pointer', width: '80px' }}
          />
        </div>
        <div className='flex flex-1 min-w-0 gap-[6px] flex-col'>
          <div className='flex flex-row items-center gap-2'>
            <Chip
              label={order.channel === 'offline' ? `오프라인` : '온라인'}
              color={order.channel === 'offline' ? 'secondary' : 'primary'}
              size='small'
            />
            <Typography variant='body2' color='text.disabled'>
              {order.storeName}
            </Typography>
          </div>
          <div className='flex flex-col'>
            <Typography variant='body2Medium' color='text.primary'>
              {order.productName}
            </Typography>
            <Typography variant='body2' color='text.disabled'>
              {order.productCode}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {order.quantity}개{' '}
              <span style={{ color: 'var(--mui-palette-primary-main)' }}>{order.price.toLocaleString()}원</span>
            </Typography>
          </div>
          <Typography
            variant='body2Medium'
            sx={{
              display: 'block',
              mt: 0.5,
              color: order.status === '구매완료' ? 'success.main' : 'text.primary'
            }}
          >
            {ORDER_STATUS_LABEL[order.status]}
          </Typography>
        </div>
      </div>
    </Box>
  )
}

const OrderInfoView = () => {
  const { chatRoomId, roomDetail } = useRightMenuController()
  const [startDate, setStartDate] = useState(null)
  const [endDate, setEndDate] = useState(null)
  const [selectedPresetDays, setSelectedPresetDays] = useState()
  const [purchaseMethod, setPurchaseMethod] = useState('all')

  const handleDateRangeChange = useCallback(dates => {
    const [start, end] = dates
    setStartDate(start)
    setEndDate(end)
    setSelectedPresetDays(null)
  }, [])

  const handlePresetClick = useCallback(days => {
    const { startDate: s, endDate: e } = getDateRangeByDays(days)
    setStartDate(s)
    setEndDate(e)
    setSelectedPresetDays(days)
  }, [])

  const [orderList] = useState(MOCK_ORDER_LIST)

  const handleSearch = () => {
    const searchFilters = {
      period: {
        startDate: startDate ? startDate.toISOString().split('T')[0] : null,
        endDate: endDate ? endDate.toISOString().split('T')[0] : null,
        selectedPresetDays: selectedPresetDays ? `${selectedPresetDays}일` : null
      },
      purchaseMethod:
        purchaseMethod === 'all'
          ? 'all'
          : PURCHASE_METHOD_OPTIONS.find(opt => opt.id === purchaseMethod)?.id || purchaseMethod
    }
    console.log('=== 주문 내역 검색 필터 ===', searchFilters)
  }

  const handleReset = () => {
    setStartDate(null)
    setEndDate(null)
    setSelectedPresetDays(null)
    setPurchaseMethod('all')
  }

  // 조회 버튼 활성화 조건: chatRoomId가 있고 기간이 선택되어야 함
  const isSearchDisabled = !chatRoomId || !startDate || !endDate

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        minHeight: 0,
        height: '100%',
        overflowY: 'auto',
        overflowX: 'hidden'
      }}
    >
      <Box sx={{ pt: '10px', pb: '20px', px: 2, gap: 2, display: 'flex', flexDirection: 'column' }}>
        {/* 기간 선택 */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: 3,
            py: '2px',
            px: 6
          }}
        >
          <Box sx={{ width: '80px', minWidth: '80px', flexShrink: 0, pt: 1.5 }}>
            <Typography variant='InputLabel' color='text.subtitle' sx={{ whiteSpace: 'nowrap' }}>
              기간
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, flex: 1, minWidth: 0 }}>
            <AppReactDatepicker
              selectsRange
              monthsShown={2}
              endDate={endDate}
              startDate={startDate}
              selected={startDate}
              onChange={handleDateRangeChange}
              dateFormat='yyyy-MM-dd'
              placeholderText='날짜를 선택해 주세요.'
              customInput={<CustomTextField fullWidth />}
            />
            <ButtonGroup variant='outlined' color='primary' size='small' sx={{ width: '100%', display: 'flex' }}>
              {PERIOD_PRESETS.map(preset => (
                <Button
                  key={preset.label}
                  onClick={() => handlePresetClick(preset.days)}
                  sx={{
                    flex: 1,
                    backgroundColor:
                      selectedPresetDays === preset.days
                        ? 'var(--mui-palette-primary-lightOpacity) !important'
                        : 'transparent'
                  }}
                >
                  {preset.label}
                </Button>
              ))}
            </ButtonGroup>
          </Box>
        </Box>

        {/* 구매 방식 선택 */}
        <BaseInfoItem
          label='구매 방식'
          content={
            <Box sx={{ width: '100%' }}>
              <SelectTwc
                useAll
                value={purchaseMethod}
                listData={{
                  id: 'purchaseMethod',
                  data: PURCHASE_METHOD_OPTIONS
                }}
                callbackData={data => setPurchaseMethod(data.purchaseMethod || 'all')}
              />
            </Box>
          }
        />

        {/* 조회 버튼 */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', px: 6 }}>
          <Button
            variant='contained'
            color='primary'
            onClick={handleSearch}
            disabled={isSearchDisabled}
            sx={{ textTransform: 'none' }}
          >
            조회
          </Button>
        </Box>
      </Box>
      <Box
        sx={{
          height: '46px',
          display: 'flex',
          alignItems: 'center',
          px: 6,
          borderTop: '1px solid',
          borderBottom: '1px solid',
          borderColor: 'divider',
          justifyContent: 'space-between'
        }}
      >
        <Typography variant='h6'>
          검색 결과 (<span style={{ color: 'var(--mui-palette-primary-main)' }}>{orderList.length}</span>)
        </Typography>
        <IconButton size='small' onClick={handleReset}>
          <i className='tabler-refresh' style={{ fontSize: '20px' }} />
        </IconButton>
      </Box>
      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
        {orderList.length === 0 ? (
          <Box
            sx={{
              width: '100%',
              height: '100%',
              minHeight: 200,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 1
            }}
          >
            <i className='tabler-mood-empty text-[24px]' style={{ color: 'var(--mui-palette-text-disabled)' }} />
            <Typography variant='body2' color='text.secondary'>
              주문 내역이 없습니다.
            </Typography>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            {orderList.map((order, index) => (
              <OrderItem
                key={order.id}
                order={order}
                roomDetail={roomDetail}
                chatRoomId={chatRoomId}
                showBorderBottom={index < orderList.length - 1}
              />
            ))}
          </Box>
        )}
      </Box>
    </Box>
  )
}

export default OrderInfoView
