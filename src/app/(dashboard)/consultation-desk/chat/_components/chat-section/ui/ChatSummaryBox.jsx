import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import Button from '@mui/material/Button'
import Image from 'next/image'
import { styled } from '@mui/material/styles'
import TimelineDot from '@mui/lab/TimelineDot'
import TimelineItem from '@mui/lab/TimelineItem'
import TimelineContent from '@mui/lab/TimelineContent'
import TimelineSeparator from '@mui/lab/TimelineSeparator'
import TimelineConnector from '@mui/lab/TimelineConnector'
import MuiTimeline from '@mui/lab/Timeline'
import { useRightMenuController, RIGHT_MENU_VIEW } from '../../shared'

const Timeline = styled(MuiTimeline)({
  paddingLeft: 0,
  paddingRight: 0,
  '& .MuiTimelineItem-root': {
    width: '100%',
    '&:before': {
      display: 'none'
    }
  }
})

const ProductInfoCard = ({ productList, onDetailClick }) => {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
      {productList.map((item, index) => (
        <Box
          key={index}
          sx={{
            display: 'flex',
            flexDirection: 'row',
            py: '10px',
            alignItems: 'center',
            width: '100%',
            boxSizing: 'border-box'
          }}
        >
          <Box sx={{ display: 'flex', gap: 3, flex: 1, minWidth: 0 }}>
            <Box
              sx={{
                borderRadius: '6px',
                overflow: 'hidden',
                flexShrink: 0,
                border: '1px solid',
                borderColor: 'secondary.200',
                width: 60,
                height: 60
              }}
            >
              <Image
                src={item.productImage}
                alt={item.productName}
                width={60}
                height={60}
                style={{ display: 'block' }}
              />
            </Box>
            <Box>
              <Typography variant='ButtonSmall' color='text.primary'>
                {item.brandName}
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                {item.productName}
              </Typography>
              <Typography variant='body2Medium' color='primary.main'>
                {item.productPrice.toLocaleString()}원
              </Typography>
            </Box>
          </Box>
          <Button
            variant='tonal'
            color='secondary'
            size='small'
            sx={{ flexShrink: 0, ml: 2 }}
            onClick={() => onDetailClick?.(item)}
          >
            상세 정보
          </Button>
        </Box>
      ))}
    </Box>
  )
}

const ChatSummaryBox = () => {
  const { openView } = useRightMenuController()

  const handleProductDetailClick = product => {
    openView?.(RIGHT_MENU_VIEW.PRODUCT_DETAIL, {
      product,
      productId: product?.id ?? product?.productId ?? null
    })
  }

  const productList = [
    {
      id: 1,
      brandName: '삼성전자',
      productName: '800리터 냉장고',
      productImage: 'https://i.ibb.co/pvvz9F8w/3.jpg',
      productPrice: 2000000,
      modelName: 'BESPOKE 냉장고 4도어 875L',
      productDetail: 'AI 에어컨트롤, 메타블루 광촉매, 다이너스티 실버',
      productSpec: { width: 91.2, height: 185.5, depth: 72.8 },
      installment: { monthlyPrice: 166667, months: 12 },
      onlineProductNames: ['삼성 BESPOKE 냉장고 4도어', 'BESPOKE 875L 메타블루'],
      online: {
        maxBenefitPrice: 1890000,
        instantDiscountRates: [
          { cardCompany: '신한', rate: 5 },
          { cardCompany: 'KB', rate: 3 },
          { cardCompany: '현대', rate: 7 }
        ],
        longTermNoInterest: '12개월'
      },
      offline: {
        maxBenefitPrice: 1850000,
        benefits: [
          { name: '설치비 무료', discountedAmount: 50000 },
          { name: '구형 제품 반값 회수', discountedAmount: 100000 }
        ]
      },
      insuranceList: [
        { name: '풀케어 플러스 5년', price: 198000 },
        { name: '풀케어 3년', price: 99000 }
      ]
    },
    {
      id: 2,
      brandName: 'LG전자',
      productName: '800리터 냉장고',
      productImage: 'https://i.ibb.co/pvvz9F8w/3.jpg',
      productPrice: 20000,
      modelName: '스탠드형 에어컨 22평형',
      productDetail: 'AI 쾌적청정, 스마트씬, 24시간 자가진단',
      productSpec: { width: 42, height: 68, depth: 32.5 },
      installment: { monthlyPrice: 1667, months: 12 },
      onlineProductNames: ['LG 스탠드 에어컨 22평', '휘센 스탠드 22평형'],
      online: {
        maxBenefitPrice: 18900,
        instantDiscountRates: [
          { cardCompany: '신한', rate: 3 },
          { cardCompany: '삼성', rate: 5 }
        ],
        longTermNoInterest: '6개월'
      },
      offline: {
        maxBenefitPrice: 18500,
        benefits: [{ name: '기본 설치 무료', discountedAmount: 30000 }]
      },
      insuranceList: [{ name: '에어컨 케어 2년', price: 49000 }]
    },
    {
      id: 3,
      brandName: '삼성전자',
      productName: '800리터 냉장고',
      productImage: 'https://i.ibb.co/pvvz9F8w/3.jpg',
      productPrice: 2000000,
      modelName: '비스포크 냉장고 2도어 635L',
      productDetail: '글래스 쿨링, 다이렉트 쿨링, 디지털 인버터',
      productSpec: { width: 91.2, height: 178.8, depth: 70.2 },
      installment: { monthlyPrice: 83333, months: 24 },
      onlineProductNames: ['삼성 비스포크 2도어 635L', '비스포크 냉장고 635리터'],
      online: {
        maxBenefitPrice: 1790000,
        instantDiscountRates: [{ cardCompany: '신한', rate: 10 }],
        longTermNoInterest: '24개월'
      },
      offline: {
        maxBenefitPrice: 1750000,
        benefits: [
          { name: '설치비 50% 할인', discountedAmount: 25000 },
          { name: '사은품 증정', discountedAmount: 0 }
        ]
      },
      insuranceList: [
        { name: '풀케어 5년', price: 149000 },
        { name: '기본 보험 2년', price: 59000 }
      ]
    }
  ]

  return (
    <Card sx={{ width: '100%', height: 'fit-content', backgroundColor: 'paper', py: 5, px: 6 }}>
      <Timeline>
        <TimelineItem>
          <TimelineSeparator>
            <TimelineDot color='primary' />
            <TimelineConnector />
          </TimelineSeparator>
          <TimelineContent>
            <Typography className='font-medium' color='text.primary' sx={{ mb: 1 }}>
              챗봇 대화 요약
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              200만원 이하의 800리터 냉장고 추천 요청
            </Typography>
          </TimelineContent>
        </TimelineItem>

        <TimelineItem>
          <TimelineSeparator>
            <TimelineDot color='success' />
            <TimelineConnector />
          </TimelineSeparator>
          <TimelineContent>
            <Typography className='font-medium' color='text.primary' sx={{ mb: 1 }}>
              상담 신청 내용
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              상품 상담 / 상품 정보, 스펙
            </Typography>
          </TimelineContent>
        </TimelineItem>

        <TimelineItem>
          <TimelineSeparator>
            <TimelineDot color='info' />
            <TimelineConnector />
          </TimelineSeparator>
          <TimelineContent>
            <Typography className='font-medium' color='text.primary' sx={{ mb: 1 }}>
              상담 신청 품목
            </Typography>
            <ProductInfoCard productList={productList} onDetailClick={handleProductDetailClick} />
          </TimelineContent>
        </TimelineItem>
      </Timeline>
    </Card>
  )
}

export default ChatSummaryBox
