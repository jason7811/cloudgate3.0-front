import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import Divider from '@mui/material/Divider'
import Button from '@mui/material/Button'
import Image from 'next/image'

const CustomTitle = ({ title, mainColor = 'primary.main', bgColor = 'primary.lightOpacity' }) => {
  return (
    <Box sx={{ gap: 4, display: 'flex', alignItems: 'center', ml: '-3px', py: '7px' }}>
      <Box
        sx={{
          position: 'relative',
          width: 18,
          height: 18,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            width: 18,
            height: 18,
            borderRadius: '50%',
            backgroundColor: bgColor,
            '@keyframes summaryPulse': {
              '0%': { opacity: 1, transform: 'scale(0.7)' },
              '100%': { opacity: 0.3, transform: 'scale(1.1)' }
            },
            animation: 'summaryPulse 1.4s ease-out infinite'
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            width: 18,
            height: 18,
            borderRadius: '50%',
            backgroundColor: bgColor,
            animation: 'summaryPulse 1.4s ease-out 0.4s infinite'
          }}
        />
        <Box
          sx={{
            width: 12,
            height: 12,
            borderRadius: '50%',
            backgroundColor: mainColor
          }}
        />
      </Box>
      <Typography variant='body1Medium'>{title}</Typography>
    </Box>
  )
}

const CustomContent = ({ content, children }) => {
  return (
    <Box sx={{ gap: 4, display: 'flex', flexDirection: 'row', alignItems: 'stretch', width: '100%' }}>
      <Box sx={{ width: 12, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Divider orientation='vertical' flexItem sx={{ borderLeftWidth: 1.5 }} />
      </Box>
      <Box sx={{ pt: 1, pb: 4, flex: 1, minWidth: 0 }}>
        {children ? (
          children
        ) : (
          <Typography variant='body1' color='text.secondary'>
            {content}
          </Typography>
        )}
      </Box>
    </Box>
  )
}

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
            <Image src={item.productImage} alt={item.productName} width={60} height={60} />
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
      <CustomTitle title='챗봇 대화 요약' />
      <CustomContent content='200만원 이하의 800리터 냉장고 추천 요청' />
      <CustomTitle title='상담 신청 내용' mainColor='success.main' bgColor='success.lightOpacity' />
      <CustomContent content='상품 상담 / 상품 정보, 스펙' />
      <CustomTitle title='상담 신청 품목' mainColor='info.main' bgColor='info.lightOpacity' />
      <CustomContent>
        <ProductInfoCard productList={productList} />
      </CustomContent>
    </Card>
  )
}

export default ChatSummaryBox
