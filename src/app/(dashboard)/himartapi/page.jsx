'use client'

import { useState } from 'react'

import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Alert from '@mui/material/Alert'

import { 
  getCustomerInfo, 
  getProductInfo, 
  getConsultHistory, 
  getSalesProductInfo 
} from '@/api/externalApi'

export default function HimartapiPage() {
  const [externalApiLoading, setExternalApiLoading] = useState({})
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  // 외부 API 호출 핸들러
  const handleExternalApiCall = async (apiName, apiFunction, ...params) => {
    setExternalApiLoading(prev => ({ ...prev, [apiName]: true }))
    setError(null)
    setResult(null)

    try {
      const data = await apiFunction(...params)
      console.log(`=== ${apiName} 성공 ===`)
      console.log('응답 데이터:', data)
      setResult({ apiName, data })
    } catch (err) {
      console.error(`=== ${apiName} 실패 ===`)
      console.error('에러:', err)
      setError({ apiName, message: err.message })
    } finally {
      setExternalApiLoading(prev => ({ ...prev, [apiName]: false }))
    }
  }

  return (
    <div>
      <Typography variant="h4" sx={{ mb: 2 }}>하이마트 외부 API 테스트</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        외부 API 주소: http://tess.himart.co.kr:80/aichatapi/
        <br />
        개발 환경: Next.js rewrites로 프록시 | 프로덕션: 직접 호출
      </Typography>
      
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 3 }}>
        <Button 
          variant='outlined' 
          color='primary'
          onClick={() => handleExternalApiCall('고객조회', getCustomerInfo, '110047167')}
          disabled={externalApiLoading['고객조회']}
        >
          {externalApiLoading['고객조회'] ? '로딩...' : '고객조회'}
        </Button>

        <Button 
          variant='outlined' 
          color='secondary'
          onClick={() => handleExternalApiCall('상품정보', getProductInfo, 'A6123E', '0000138610')}
          disabled={externalApiLoading['상품정보']}
        >
          {externalApiLoading['상품정보'] ? '로딩...' : '오프라인 상품정보'}
        </Button>

        <Button 
          variant='outlined' 
          color='success'
          onClick={() => handleExternalApiCall('상담이력', getConsultHistory, '110047167')}
          disabled={externalApiLoading['상담이력']}
        >
          {externalApiLoading['상담이력'] ? '로딩...' : '상담이력조회'}
        </Button>

        <Button 
          variant='outlined' 
          color='warning'
          onClick={() => handleExternalApiCall('세일즈상품', getSalesProductInfo, '0000138610')}
          disabled={externalApiLoading['세일즈상품']}
        >
          {externalApiLoading['세일즈상품'] ? '로딩...' : '세일즈툴 상품정보'}
        </Button>
      </Box>

      {/* 에러 표시 */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          <strong>{error.apiName} 실패:</strong> {error.message}
        </Alert>
      )}

      {/* 결과 표시 */}
      {result && (
        <Card>
          <CardContent>
            <Typography variant="h6" color="primary" gutterBottom>
              {result.apiName} 결과
            </Typography>
            <Box 
              component="pre" 
              sx={{ 
                backgroundColor: '#f5f5f5', 
                padding: 2, 
                borderRadius: 1,
                overflow: 'auto',
                maxHeight: '400px',
                fontSize: '0.875rem'
              }}
            >
              {JSON.stringify(result.data, null, 2)}
            </Box>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
