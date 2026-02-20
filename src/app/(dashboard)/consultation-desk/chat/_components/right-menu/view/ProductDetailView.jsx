'use client'

import { useState } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
import { useRightMenuController, getOperationTicketUrl } from '../../shared'
import Checkbox from '@mui/material/Checkbox'
import Button from '@mui/material/Button'

const LABEL_WIDTH = '80px'

const BaseInfoItem = ({
  label,
  value,
  labelVariant = 'InputLabel',
  labelColor = 'text.subtitle',
  contentColor = 'text.secondary',
  contentVariant = 'body2',
  contentComponent,
  sx
}) => (
  <Box sx={{ display: 'flex', flexDirection: 'row', gap: 3, alignItems: 'center', ...sx }}>
    <Box sx={{ width: '80px', minWidth: '80px', flexShrink: 0 }}>
      <Typography variant={labelVariant} color={labelColor}>
        {label}
      </Typography>
    </Box>
    {contentComponent ? (
      contentComponent
    ) : (
      <Typography variant={contentVariant} color={contentColor}>
        {value}
      </Typography>
    )}
  </Box>
)

const BaseCheckbox = ({ checked, onChange, label, rightContent, sx, rightContentColor = 'text.secondary' }) => (
  <Box
    sx={{
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 1,
      pl: 0,
      py: 1,
      ...sx
    }}
  >
    <Checkbox
      size='small'
      checked={Boolean(checked)}
      onChange={onChange}
      sx={{
        color: 'text.secondary',
        '&.Mui-checked': { color: 'primary.main' },
        p: 0.5
      }}
    />
    <Typography variant='subtitle2' color='text.secondary' sx={{ flex: 1 }}>
      {label}
    </Typography>
    {rightContent != null && rightContent !== '' && (
      <Typography variant='subtitle2' color={rightContentColor}>
        {rightContent}
      </Typography>
    )}
  </Box>
)

const ProductDetailView = () => {
  const { payload } = useRightMenuController()
  const product = payload?.product ?? null
  const productId = payload?.productId ?? product?.id ?? product?.productId ?? null

  const handleSalesTalk = () => {
    const url = getOperationTicketUrl({ view: 'salesTalk', prdId: productId })
    if (url) window.open(url, '_blank', 'width=460,height=650')
  }

  const [selectedOnlineName, setSelectedOnlineName] = useState('')
  const [offlineChecked, setOfflineChecked] = useState({})
  const [insuranceChecked, setInsuranceChecked] = useState({})

  if (!product) {
    return (
      <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', p: 4 }}>
        <Typography variant='body2' color='text.secondary'>
          상품 정보가 없습니다.
        </Typography>
      </Box>
    )
  }

  const brandName = product.brandName ?? '-'
  const productName = product.productName ?? '-'
  const modelName = product.modelName ?? '-'
  const productDetail = product.productDetail ?? ''
  const productPrice = product.productPrice != null ? `${Number(product.productPrice).toLocaleString()}원` : '-'
  const productImage = product.productImage ?? product.imageUrl ?? ''
  const productSpec = product.productSpec ?? {}
  const specStr =
    productSpec.width != null || productSpec.height != null || productSpec.depth != null
      ? `가로 : ${Number(productSpec.width ?? 0).toLocaleString()} / 세로 : ${Number(productSpec.depth ?? 0).toLocaleString()} / 높이 : ${Number(productSpec.height ?? 0).toLocaleString()}`
      : '-'
  const installment = product.installment ?? {}
  const installmentMonthsLabel = installment.months != null ? `${installment.months}개월 구독 시` : ''
  const installmentMonthlyPrice =
    installment.monthlyPrice != null ? `월 ${Number(installment.monthlyPrice).toLocaleString()}원` : ''
  const onlineProductNames = product.onlineProductNames ?? []
  const currentOnlineName = selectedOnlineName || onlineProductNames[0] || '-'
  const online = product.online ?? {}
  const offline = product.offline ?? {}
  const insuranceList = product.insuranceList ?? []
  const instantDiscountStr =
    Array.isArray(online.instantDiscountRates) && online.instantDiscountRates.length > 0
      ? online.instantDiscountRates.map(r => `${r.cardCompany}${r.rate}%`).join(', ')
      : '-'

  return (
    <>
      <Box sx={{ flex: 1, minHeight: 0, overflow: 'auto', pb: 4 }}>
        {/* 상단: ticket 페이지와 동일 UI */}
        <Box
          sx={{
            px: 6,
            borderBottom: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            flexDirection: 'column',
            gap: '15px'
          }}
        >
          <div className='flex flex-row gap-3 items-center'>
            <Box
              component='img'
              src={productImage || 'https://picsum.photos/80/80?random=1'}
              alt={productName}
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
            <div className='flex flex-col'>
              <Typography variant='body2Medium' color='text.primary'>
                {brandName}
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                {productName}
              </Typography>
              <Typography variant='body2' color='text.disabled'>
                {(modelName || productId) ?? '-'}
              </Typography>
            </div>
          </div>
          <div className='flex flex-col gap-[5px]'>
            <BaseInfoItem label='모델명' value={modelName || '-'} />
            <BaseInfoItem label='상품 규격' value={specStr} />
            <BaseInfoItem
              label='가격'
              value={
                installmentMonthsLabel && installmentMonthlyPrice
                  ? `${productPrice} (${installmentMonthsLabel} / ${installmentMonthlyPrice})`
                  : productPrice
              }
              contentComponent={
                <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1, alignItems: 'center' }}>
                  <Typography variant='body2Medium' color='primary.main'>
                    {productPrice}
                  </Typography>
                  {(installmentMonthsLabel || installmentMonthlyPrice) && (
                    <Typography variant='caption' color='text.secondary'>
                      ({installmentMonthsLabel}{' '}
                      <span style={{ color: 'var(--mui-palette-primary-main)' }}>{installmentMonthlyPrice}</span>)
                    </Typography>
                  )}
                </Box>
              }
            />
          </div>
        </Box>

        {/* 온라인 상품명 (셀렉트) */}
        <Box
          sx={{
            py: '10px',
            px: 6,
            borderBottom: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            flexDirection: 'row',
            gap: 2,
            alignItems: 'center'
          }}
        >
          <Box sx={{ width: LABEL_WIDTH, minWidth: LABEL_WIDTH, flexShrink: 0 }}>
            <Typography variant='body2' color='text.secondary'>
              온라인 상품명
            </Typography>
          </Box>
          <Select
            value={currentOnlineName}
            onChange={e => setSelectedOnlineName(e.target.value)}
            displayEmpty
            sx={{
              flex: 1,
              minWidth: 0,
              '& .MuiSelect-select': { py: 1 },
              borderRadius: 1,
              border: '1px solid',
              borderColor: 'divider'
            }}
            renderValue={v => (
              <Typography variant='body2' color='text.primary' noWrap>
                {v || '선택'}
              </Typography>
            )}
          >
            {onlineProductNames.map((name, i) => (
              <MenuItem key={i} value={name}>
                {name}
              </MenuItem>
            ))}
            {(!onlineProductNames || onlineProductNames.length === 0) && (
              <MenuItem value='-' disabled>
                -
              </MenuItem>
            )}
          </Select>
        </Box>

        {/* 온라인 (최대 혜택가, 즉시 할인, 장기무이자) */}
        <Box
          sx={{
            py: 3,
            px: 6,
            borderBottom: '1px solid',
            borderColor: 'divider',
            gap: 2,
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <div>
            <Chip label='온라인' size='small' color='primary' />
          </div>

          <div className='flex flex-col gap-[2px]'>
            <BaseInfoItem
              label='최대 혜택가'
              value={online.maxBenefitPrice != null ? `${Number(online.maxBenefitPrice).toLocaleString()}원` : '-'}
              contentVariant='body2Medium'
              contentColor='primary.main'
            />
            <BaseInfoItem label='즉시 할인' value={instantDiscountStr} />
            <BaseInfoItem label='장기무이자' value={online.longTermNoInterest ?? '-'} />
          </div>
        </Box>

        {/* 오프라인 (최대 혜택가, 선택 혜택 체크박스) */}
        <Box
          sx={{
            py: 3,
            px: 6,
            borderBottom: '1px solid',
            borderColor: 'divider',
            gap: '10px',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <div>
            <Chip label='오프라인' size='small' color='secondary' />
          </div>
          <div>
            <BaseInfoItem
              sx={{ mb: 1 }}
              label='최대 혜택가'
              value={offline.maxBenefitPrice != null ? `${Number(offline.maxBenefitPrice).toLocaleString()}원` : '-'}
              contentVariant='body2Medium'
              contentColor='primary.main'
            />
            {Array.isArray(offline.benefits) &&
              offline.benefits.map((benefit, i) => (
                <BaseCheckbox
                  key={i}
                  checked={offlineChecked[i]}
                  onChange={() => setOfflineChecked(prev => ({ ...prev, [i]: !prev[i] }))}
                  label={benefit.name}
                  rightContent={
                    benefit.discountedAmount != null && benefit.discountedAmount > 0
                      ? `${Number(benefit.discountedAmount).toLocaleString()}원`
                      : '-'
                  }
                />
              ))}
          </div>
        </Box>

        {/* 안심케어 (보험 리스트 체크박스) */}
        <Box sx={{ pt: 3, px: 6, gap: '10px', display: 'flex', flexDirection: 'column' }}>
          <div>
            <Chip label='안심케어' size='small' color='info' />
          </div>
          <div>
            {insuranceList.map((item, i) => (
              <BaseCheckbox
                key={i}
                checked={insuranceChecked[i]}
                onChange={() => setInsuranceChecked(prev => ({ ...prev, [i]: !prev[i] }))}
                label={item.name}
                rightContent={`+${item.price != null ? Number(item.price).toLocaleString() : 0}원`}
                rightContentColor='info.main'
              />
            ))}
            {(!insuranceList || insuranceList.length === 0) && (
              <Typography variant='body2' color='text.disabled'>
                보험/케어 항목이 없습니다.
              </Typography>
            )}
          </div>
        </Box>
      </Box>
      <Box
        sx={{
          px: 6,
          py: 3,
          borderTop: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          flexDirection: 'column',
          gap: 3
        }}
      >
        <div className='flex flex-row gap-3'>
          <Button
            variant='outlined'
            color='success'
            size='small'
            startIcon={<i className='tabler-message text-[14px]' />}
            fullWidth
            onClick={handleSalesTalk}
            disabled={!productId}
          >
            Sales Talk
          </Button>
          <Button
            variant='outlined'
            color='info'
            size='small'
            startIcon={<i className='tabler-photo text-[14px]' />}
            fullWidth
          >
            이미지 상세
          </Button>
        </div>
        <Button variant='contained' color='primary' fullWidth>
          반영
        </Button>
      </Box>
    </>
  )
}

export default ProductDetailView
