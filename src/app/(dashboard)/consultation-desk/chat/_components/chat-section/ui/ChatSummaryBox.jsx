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

const ProductInfoCard = ({ productList }) => {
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
          <Button variant='tonal' color='secondary' size='small' sx={{ flexShrink: 0, ml: 2 }}>
            상세 정보
          </Button>
        </Box>
      ))}
    </Box>
  )
}

const ChatSummaryBox = () => {
  const productList = [
    {
      brandName: '삼성전자',
      productName: '800리터 냉장고',
      productImage: 'https://i.ibb.co/pvvz9F8w/3.jpg',
      productPrice: 2000000
    },
    {
      brandName: 'LG전자',
      productName: '800리터 냉장고',
      productImage: 'https://i.ibb.co/pvvz9F8w/3.jpg',
      productPrice: 20000
    },
    {
      brandName: '삼성전자',
      productName: '800리터 냉장고',
      productImage: 'https://i.ibb.co/pvvz9F8w/3.jpg',
      productPrice: 2000000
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
            <ProductInfoCard productList={productList} />
          </TimelineContent>
        </TimelineItem>
      </Timeline>
    </Card>
  )
}

export default ChatSummaryBox
